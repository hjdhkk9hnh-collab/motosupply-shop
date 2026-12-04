'use server';
import { redirect } from 'next/navigation';
import { requireAdmin, checkPassword, startSession, endSession, adminConfigured } from '@/lib/auth';
import { query, tx, type Q } from '@/lib/db';
import { normalizeOem } from '@/lib/oem';
import { refreshSearchText } from '@/lib/search-index';
import { DEFAULTS } from '@/lib/settings';
import { saveImages, isGlb, MAX_GLB } from '@/lib/uploads';

const s = (fd: FormData, k: string) => String(fd.get(k) ?? '').trim();
const n = (fd: FormData, k: string) => { const v = s(fd, k); if (!v) return null; const x = Number(v); return Number.isFinite(x) ? x : null; };
const go = (path: string, key: 'err' | 'ok', msg: string): never => redirect(`${path}${path.includes('?') ? '&' : '?'}${key}=${encodeURIComponent(msg)}`);
const slug = (x: string) => x.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export async function login(_: { error?: string }, fd: FormData) {
  if (!adminConfigured()) return { error: 'ADMIN_PASSWORD ו-SESSION_SECRET (16+ תווים) לא הוגדרו בשרת.' };
  if (!checkPassword(s(fd, 'password'))) { await new Promise(r => setTimeout(r, 700)); return { error: 'סיסמה שגויה' }; }
  await startSession(); redirect('/admin');
}
export async function logout() { await endSession(); redirect('/admin/login'); }

/* ---------- products ---------- */
export async function saveProduct(fd: FormData) {
  await requireAdmin();
  const id = Number(s(fd, 'id')) || null, back = `/admin/products/${id ?? 'new'}`;
  const mk = n(fd, 'manufacturer_id'), name = s(fd, 'name_he'), price = n(fd, 'price'), cat = n(fd, 'category_id');
  if (!mk || !name || price == null || price < 0 || !cat) go(back, 'err', 'חסרים שדות חובה: מותג, קטגוריה, שם בעברית ומחיר');
  const oem = s(fd, 'oem_number');
  const stock = Math.max(0, Math.floor(n(fd, 'stock') ?? 0));
  let pid = id, imgErr: string | null = null;
  try {
    await tx(async q => {
      const sku = s(fd, 'sku') || `MS-${Date.now().toString(36).toUpperCase()}${Math.floor(Math.random() * 100)}`;
      const vals = [oem, mk, cat, name, s(fd, 'name_en') || null, s(fd, 'name_ar') || null, s(fd, 'description_he') || null, s(fd, 'description_en') || null, s(fd, 'description_ar') || null,
        price, n(fd, 'old_price'), n(fd, 'cost'), stock, n(fd, 'delivery_days_min') ?? 2, n(fd, 'delivery_days_max') ?? 5, s(fd, 'color') || null, fd.has('featured'), fd.has('active')];
      if (id) {
        await q(`UPDATE products SET oem_number=$1, oem_norm=COALESCE(NULLIF($19,''), 'REF'||id), manufacturer_id=$2, category_id=$3, name_he=$4, name_en=$5, name_ar=$6, description_he=$7, description_en=$8, description_ar=$9,
          price=$10, old_price=$11, cost=$12, stock=$13, delivery_days_min=$14, delivery_days_max=$15, color=$16, featured=$17, active=$18, is_demo=false, updated_at=now() WHERE id=$20`, [...vals, normalizeOem(oem), id]);
      } else {
        const [r] = await q(`INSERT INTO products (oem_number, oem_norm, manufacturer_id, category_id, name_he, name_en, name_ar, description_he, description_en, description_ar,
          price, old_price, cost, stock, delivery_days_min, delivery_days_max, color, featured, active, sku)
          VALUES ($1,'TMP'||$19,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19) RETURNING id`, [...vals, sku]);
        pid = r.id; await q(`UPDATE products SET oem_norm = COALESCE(NULLIF($2,''), 'REF'||id) WHERE id=$1`, [pid, normalizeOem(oem)]);
      }
      await q('DELETE FROM fitments WHERE product_id = $1', [pid]);
      for (const [k] of fd.entries()) {
        const m = /^fit_(\d+)$/.exec(k); if (!m) continue;
        await q('INSERT INTO fitments (product_id, model_id, year_from, year_to) VALUES ($1,$2,$3,$4)', [pid, Number(m[1]), n(fd, `fy_${m[1]}`), n(fd, `ty_${m[1]}`)]);
      }
      for (const [k] of fd.entries()) { const m = /^delimg_(\d+)$/.exec(k); if (m) await q(`DELETE FROM images WHERE id=$1 AND owner='product' AND owner_id=$2`, [Number(m[1]), pid]); }
      imgErr = await saveImages(q, 'product', pid!, fd.getAll('images'));
      await refreshSearchText(q, [pid!]);
    });
  } catch (e: any) {
    console.error(e);
    go(back, 'err', String(e?.message || '').includes('unique') ? 'כבר קיים מוצר עם אותו מותג ומק״ט יצרן.' : 'שגיאה בשמירה');
  }
  if (imgErr) go(`/admin/products/${pid}`, 'err', imgErr);
  go(`/admin/products/${pid}`, 'ok', 'נשמר');
}
export async function deleteProduct(fd: FormData) {
  await requireAdmin(); const id = Number(s(fd, 'id'));
  const [k] = await query('SELECT count(*)::int AS c FROM kit_items WHERE product_id = $1', [id]);
  if (k.c) go(`/admin/products/${id}`, 'err', 'המוצר כלול בערכה. הסירו אותו מהערכות לפני המחיקה (או השביתו אותו).');
  await tx(async q => { await q(`DELETE FROM images WHERE owner='product' AND owner_id=$1`, [id]); await q('DELETE FROM products WHERE id=$1', [id]); });
  go('/admin/products', 'ok', 'המוצר נמחק');
}

/* ---------- kits ---------- */
export async function saveKit(fd: FormData) {
  await requireAdmin();
  const id = Number(s(fd, 'id')) || null, back = `/admin/kits/${id ?? 'new'}`;
  const mk = n(fd, 'manufacturer_id'), name = s(fd, 'name_he'), price = n(fd, 'price'), type = s(fd, 'type') === 'plastic' ? 'plastic' : 'maintenance';
  if (!mk || !name || price == null || price < 0) go(back, 'err', 'חסרים שדות חובה: מותג, שם בעברית ומחיר');
  const items = new Map<number, number>();
  for (const [k] of fd.entries()) { const m = /^item_(\d+)$/.exec(k); if (m) { const q = Math.floor(Number(s(fd, k))); if (q > 0) items.set(Number(m[1]), q); } }
  let kid = id, imgErr: string | null = null;
  await tx(async q => {
    const vals = [type, mk, n(fd, 'model_id'), n(fd, 'year_from'), n(fd, 'year_to'), s(fd, 'color') || null, name, s(fd, 'name_en') || null, s(fd, 'name_ar') || null,
      s(fd, 'description_he') || null, s(fd, 'description_en') || null, s(fd, 'description_ar') || null, price, n(fd, 'old_price'), fd.has('featured'), fd.has('active')];
    if (id) await q(`UPDATE kits SET type=$1, manufacturer_id=$2, model_id=$3, year_from=$4, year_to=$5, color=$6, name_he=$7, name_en=$8, name_ar=$9, description_he=$10, description_en=$11, description_ar=$12, price=$13, old_price=$14, featured=$15, active=$16, updated_at=now() WHERE id=$17`, [...vals, id]);
    else kid = (await q(`INSERT INTO kits (type, manufacturer_id, model_id, year_from, year_to, color, name_he, name_en, name_ar, description_he, description_en, description_ar, price, old_price, featured, active) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16) RETURNING id`, vals))[0].id;
    await q('DELETE FROM kit_items WHERE kit_id=$1', [kid]);
    for (const [pid, qty] of items) await q('INSERT INTO kit_items (kit_id, product_id, qty) VALUES ($1,$2,$3) ON CONFLICT DO NOTHING', [kid, pid, qty]);
    for (const [k] of fd.entries()) { const m = /^delimg_(\d+)$/.exec(k); if (m) await q(`DELETE FROM images WHERE id=$1 AND owner='kit' AND owner_id=$2`, [Number(m[1]), kid]); }
    imgErr = await saveImages(q, 'kit', kid!, fd.getAll('images'));
  });
  if (imgErr) go(`/admin/kits/${kid}`, 'err', imgErr);
  go(`/admin/kits/${kid}`, 'ok', 'נשמר');
}
export async function deleteKit(fd: FormData) {
  await requireAdmin(); const id = Number(s(fd, 'id'));
  await tx(async q => { await q(`DELETE FROM images WHERE owner='kit' AND owner_id=$1`, [id]); await q('DELETE FROM kits WHERE id=$1', [id]); });
  go('/admin/kits', 'ok', 'הערכה נמחקה');
}

/* ---------- brands, models, categories ---------- */
export async function addMaker(fd: FormData) {
  await requireAdmin(); const name = s(fd, 'name'); if (!slug(name)) go('/admin/catalog', 'err', 'שם לא תקין (אותיות לטיניות)');
  await query('INSERT INTO manufacturers (slug, name, sort) VALUES ($1,$2,(SELECT COALESCE(max(sort),0)+1 FROM manufacturers)) ON CONFLICT (slug) DO NOTHING', [slug(name), name]);
  go('/admin/catalog', 'ok', 'נוסף');
}
export async function updateMaker(fd: FormData) {
  await requireAdmin();
  await query('UPDATE manufacturers SET name=$2, active=$3 WHERE id=$1', [Number(s(fd, 'id')), s(fd, 'name') || 'x', fd.has('active')]); go('/admin/catalog', 'ok', 'נשמר');
}
export async function deleteMaker(fd: FormData) {
  await requireAdmin(); const id = Number(s(fd, 'id'));
  const [c] = await query('SELECT (SELECT count(*) FROM products WHERE manufacturer_id=$1)::int + (SELECT count(*) FROM kits WHERE manufacturer_id=$1)::int AS c', [id]);
  if (c.c) go('/admin/catalog', 'err', 'יש מוצרים או ערכות במותג. אפשר להשבית אותו במקום.');
  await query('DELETE FROM manufacturers WHERE id=$1', [id]); go('/admin/catalog', 'ok', 'נמחק');
}
export async function addModel(fd: FormData) {
  await requireAdmin(); const name = s(fd, 'name'), mk = n(fd, 'manufacturer_id'); if (!slug(name) || !mk) go('/admin/catalog', 'err', 'חסר שם או מותג');
  await query('INSERT INTO models (manufacturer_id, slug, name, segment, year_from, year_to) VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT DO NOTHING', [mk, slug(name), name, s(fd, 'segment') === 'bike' ? 'bike' : 'scooter', n(fd, 'year_from'), n(fd, 'year_to')]);
  go('/admin/catalog', 'ok', 'נוסף');
}
export async function updateModel(fd: FormData) {
  await requireAdmin();
  await query('UPDATE models SET name=$2, year_from=$3, year_to=$4, active=$5 WHERE id=$1', [Number(s(fd, 'id')), s(fd, 'name') || 'x', n(fd, 'year_from'), n(fd, 'year_to'), fd.has('active')]); go('/admin/catalog', 'ok', 'נשמר');
}
export async function deleteModel(fd: FormData) { await requireAdmin(); await query('DELETE FROM models WHERE id=$1', [Number(s(fd, 'id'))]); go('/admin/catalog', 'ok', 'נמחק'); }
export async function addCategory(fd: FormData) {
  await requireAdmin(); const he = s(fd, 'name_he'), sl = slug(s(fd, 'name_en') || he); if (!he || !sl) go('/admin/catalog', 'err', 'חסר שם');
  await query('INSERT INTO categories (slug, name_he, name_en, name_ar, sort) VALUES ($1,$2,$3,$4,(SELECT COALESCE(max(sort),0)+1 FROM categories)) ON CONFLICT DO NOTHING', [sl, he, s(fd, 'name_en') || he, s(fd, 'name_ar') || he]);
  go('/admin/catalog', 'ok', 'נוסף');
}
export async function updateCategory(fd: FormData) {
  await requireAdmin();
  await query('UPDATE categories SET name_he=$2, name_en=$3, name_ar=$4 WHERE id=$1', [Number(s(fd, 'id')), s(fd, 'name_he'), s(fd, 'name_en') || s(fd, 'name_he'), s(fd, 'name_ar') || s(fd, 'name_he')]);
  await refreshSearchText(query); go('/admin/catalog', 'ok', 'נשמר');
}
export async function deleteCategory(fd: FormData) {
  await requireAdmin(); const id = Number(s(fd, 'id'));
  const [c] = await query('SELECT count(*)::int AS c FROM products WHERE category_id=$1', [id]);
  if (c.c) go('/admin/catalog', 'err', 'יש מוצרים בקטגוריה. העבירו אותם לקטגוריה אחרת קודם.');
  await query('DELETE FROM categories WHERE id=$1', [id]); go('/admin/catalog', 'ok', 'נמחק');
}

/* ---------- banner ---------- */
export async function uploadBanner(fd: FormData) {
  await requireAdmin();
  const err = await tx(async q => { const e = await saveImages(q, 'banner', 0, [fd.get('banner')!]); if (!e && fd.get('banner') instanceof File && (fd.get('banner') as File).size) await q(`DELETE FROM images WHERE owner='banner' AND id NOT IN (SELECT max(id) FROM images WHERE owner='banner')`); return e; });
  go('/admin/settings', err ? 'err' : 'ok', err || 'הבאנר עודכן');
}
export async function deleteBanner() { await requireAdmin(); await query(`DELETE FROM images WHERE owner='banner'`); go('/admin/settings', 'ok', 'הבאנר הוסר'); }

/* ---------- orders ---------- */
const STATUSES = ['new', 'processing', 'shipped', 'ready', 'delivered', 'cancelled'];
const restock = async (q: Q, orderId: number, sign: 1 | -1) => {
  await q(`UPDATE products p SET stock = GREATEST(p.stock + $2 * i.qty, 0) FROM order_items i WHERE i.order_id = $1 AND i.product_id = p.id AND i.kit_id IS NULL`, [orderId, sign]);
  await q(`UPDATE products p SET stock = GREATEST(p.stock + $2 * ki.qty * oi.qty, 0) FROM order_items oi JOIN kit_items ki ON ki.kit_id = oi.kit_id WHERE oi.order_id = $1 AND ki.product_id = p.id`, [orderId, sign]);
};
export async function setOrderStatus(fd: FormData) {
  await requireAdmin();
  const id = Number(s(fd, 'id')), status = s(fd, 'status');
  if (!STATUSES.includes(status)) return;
  await tx(async q => {
    const [o] = await q('SELECT status FROM orders WHERE id = $1 FOR UPDATE', [id]); if (!o || o.status === status) return;
    if (status === 'cancelled') await restock(q, id, 1);
    if (o.status === 'cancelled') await restock(q, id, -1);
    await q('UPDATE orders SET status = $2 WHERE id = $1', [id, status]);
  });
  redirect('/admin/orders');
}

/* ---------- coupons & settings ---------- */
export async function addCoupon(fd: FormData) {
  await requireAdmin(); const code = s(fd, 'code').toUpperCase().replace(/[^A-Z0-9_-]/g, ''), v = n(fd, 'value');
  if (!code || !v || v <= 0 || (s(fd, 'kind') === 'percent' && v > 100)) go('/admin/coupons', 'err', 'ערכים לא תקינים');
  await query(`INSERT INTO coupons (code, kind, value, min_total, max_uses, expires_at) VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT (code) DO UPDATE SET kind=EXCLUDED.kind, value=EXCLUDED.value, min_total=EXCLUDED.min_total, max_uses=EXCLUDED.max_uses, expires_at=EXCLUDED.expires_at, active=true`,
    [code, s(fd, 'kind') === 'fixed' ? 'fixed' : 'percent', v, n(fd, 'min_total') ?? 0, n(fd, 'max_uses'), s(fd, 'expires_at') || null]);
  go('/admin/coupons', 'ok', 'נשמר');
}
export async function toggleCoupon(fd: FormData) { await requireAdmin(); await query('UPDATE coupons SET active = NOT active WHERE code = $1', [s(fd, 'code')]); redirect('/admin/coupons'); }
export async function saveSettings(fd: FormData) {
  await requireAdmin();
  for (const k of Object.keys(DEFAULTS)) {
    let v = s(fd, k);
    if (k === 'whatsapp') v = v.replace(/\D/g, '').replace(/^0/, '972');
    if (['vat_rate', 'free_over', 'ship_fee'].includes(k)) { const x = Number(v); if (!Number.isFinite(x) || x < 0) continue; v = String(x); }
    await query(`INSERT INTO settings (key,value) VALUES ($1,$2) ON CONFLICT (key) DO UPDATE SET value=EXCLUDED.value`, [k, v]);
  }
  go('/admin/settings', 'ok', 'נשמר');
}

/* ---------- 3D ---------- */
export async function save3D(fd: FormData) {
  await requireAdmin(); const mid = Number(s(fd, 'model_id')), back = `/admin/3d/${mid}`;
  const url = s(fd, 'glb_url'), license = s(fd, 'license'), f = fd.get('glb');
  if (!license) go(back, 'err', 'חובה למלא מקור ורישיון המודל.');
  if (url && !/^https:\/\//i.test(url)) go(back, 'err', 'כתובת הקובץ חייבת להתחיל ב-https://');
  let data: Buffer | null = null;
  if (f instanceof File && f.size) {
    if (f.size > MAX_GLB) go(back, 'err', 'קובץ GLB גדול מ-4MB. העלו אותו לאחסון חיצוני והדביקו כתובת.');
    data = Buffer.from(await f.arrayBuffer()); if (!isGlb(data)) go(back, 'err', 'הקובץ אינו GLB תקין.');
  }
  const [ex] = await query('SELECT id, glb_url, (glb_data IS NOT NULL) AS d FROM models3d WHERE model_id=$1', [mid]);
  if (!ex && !url && !data) go(back, 'err', 'הדביקו כתובת GLB או העלו קובץ.');
  if (ex) await query(`UPDATE models3d SET glb_url=$2, glb_data=COALESCE($3, glb_data), license=$4, generation=$5, active=$6, updated_at=now() WHERE model_id=$1`, [mid, url || null, data, license, s(fd, 'generation') || null, fd.has('active')]);
  else await query(`INSERT INTO models3d (model_id, glb_url, glb_data, license, generation, active) VALUES ($1,$2,$3,$4,$5,$6)`, [mid, url || null, data, license, s(fd, 'generation') || null, fd.has('active')]);
  go(back, 'ok', 'נשמר');
}
export async function delete3D(fd: FormData) { await requireAdmin(); await query('DELETE FROM models3d WHERE model_id=$1', [Number(s(fd, 'model_id'))]); go(`/admin/3d/${s(fd, 'model_id')}`, 'ok', 'המודל הוסר'); }
export async function addHotspot(fd: FormData) {
  await requireAdmin(); const mid = s(fd, 'model_id'), id = Number(s(fd, 'model3d_id'));
  const pos = s(fd, 'position'), normal = s(fd, 'normal') || '0 1 0';
  if (!s(fd, 'label_he') || !/^-?[\d.e+-]+m? -?[\d.e+-]+m? -?[\d.e+-]+m?$/i.test(pos) || !/^-?[\d.e+-]+m? -?[\d.e+-]+m? -?[\d.e+-]+m?$/i.test(normal)) go(`/admin/3d/${mid}`, 'err', 'חסרה תווית או שלא נבחרה נקודה על המודל.');
  await query(`INSERT INTO model3d_hotspots (model3d_id, label_he, label_en, label_ar, category_slug, position, normal) VALUES ($1,$2,$3,$4,$5,$6,$7)`, [id, s(fd, 'label_he'), s(fd, 'label_en') || null, s(fd, 'label_ar') || null, s(fd, 'category_slug') || null, pos, normal]);
  go(`/admin/3d/${mid}`, 'ok', 'נקודה נוספה');
}
export async function delHotspot(fd: FormData) { await requireAdmin(); await query('DELETE FROM model3d_hotspots WHERE id=$1', [Number(s(fd, 'id'))]); go(`/admin/3d/${s(fd, 'model_id')}`, 'ok', 'נמחק'); }
export async function addColor(fd: FormData) {
  await requireAdmin(); const mid = s(fd, 'model_id');
  if (!s(fd, 'label_he') || !/^#[0-9a-f]{6}$/i.test(s(fd, 'hex')) || !s(fd, 'material')) go(`/admin/3d/${mid}`, 'err', 'חסרים תווית, צבע (#RRGGBB) או שם חומר.');
  await query(`INSERT INTO model3d_colors (model3d_id, label_he, label_en, label_ar, hex, material) VALUES ($1,$2,$3,$4,$5,$6)`, [Number(s(fd, 'model3d_id')), s(fd, 'label_he'), s(fd, 'label_en') || null, s(fd, 'label_ar') || null, s(fd, 'hex'), s(fd, 'material')]);
  go(`/admin/3d/${mid}`, 'ok', 'צבע נוסף');
}
export async function delColor(fd: FormData) { await requireAdmin(); await query('DELETE FROM model3d_colors WHERE id=$1', [Number(s(fd, 'id'))]); go(`/admin/3d/${s(fd, 'model_id')}`, 'ok', 'נמחק'); }
