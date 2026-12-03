'use server';
import { redirect } from 'next/navigation';
import { requireAdmin, checkPassword, startSession, endSession, adminConfigured } from '@/lib/auth';
import { query, tx } from '@/lib/db';
import { normalizeOem } from '@/lib/oem';
import { refreshSearchText } from '@/lib/search-index';
import { importCsv, type ImportReport } from '@/lib/import';
import { DEFAULTS, getSettings } from '@/lib/settings';

const s = (fd: FormData, k: string) => String(fd.get(k) ?? '').trim();
const n = (fd: FormData, k: string) => { const v = s(fd, k); if (!v) return null; const x = Number(v); return Number.isFinite(x) ? x : null; };

export async function login(_: { error?: string }, fd: FormData) {
  if (!adminConfigured()) return { error: 'ADMIN_PASSWORD ו-SESSION_SECRET (16+ תווים) לא הוגדרו בשרת.' };
  if (!checkPassword(s(fd, 'password'))) { await new Promise(r => setTimeout(r, 700)); return { error: 'סיסמה שגויה' }; }
  await startSession(); redirect('/admin');
}
export async function logout() { await endSession(); redirect('/admin/login'); }

export async function saveProduct(fd: FormData) {
  await requireAdmin();
  const id = Number(s(fd, 'id')) || null;
  const oem = s(fd, 'oem_number'), norm = normalizeOem(oem);
  const mk = n(fd, 'manufacturer_id'), name = s(fd, 'name_he'), price = n(fd, 'price');
  if (!norm || !mk || !name || price == null || price < 0) redirect(`/admin/products/${id ?? 'new'}?err=${encodeURIComponent('חסרים שדות חובה: מק״ט, יצרן, שם בעברית, מחיר')}`);
  const vals = [oem, norm, mk, n(fd, 'category_id'), s(fd, 'condition') === 'aftermarket' ? 'aftermarket' : 'oem', name, s(fd, 'name_en') || null, s(fd, 'name_ar') || null,
    s(fd, 'description_he') || null, s(fd, 'description_en') || null, s(fd, 'description_ar') || null, price, n(fd, 'old_price'), n(fd, 'cost'), n(fd, 'supplier_id'),
    Math.max(0, Math.floor(n(fd, 'stock') ?? 0)), n(fd, 'delivery_days_min') ?? 2, n(fd, 'delivery_days_max') ?? 5, s(fd, 'image_url') || null, fd.has('featured'), fd.has('kit'), fd.has('active')];
  let pid = id;
  try {
    await tx(async q => {
      if (id) {
        await q(`UPDATE products SET oem_number=$1, oem_norm=$2, manufacturer_id=$3, category_id=$4, condition=$5, name_he=$6, name_en=$7, name_ar=$8, description_he=$9, description_en=$10, description_ar=$11,
          price=$12, old_price=$13, cost=$14, supplier_id=$15, stock=$16, delivery_days_min=$17, delivery_days_max=$18, image_url=$19, featured=$20, kit=$21, active=$22, is_demo=false, updated_at=now() WHERE id=$23`, [...vals, id]);
      } else {
        const sku = s(fd, 'sku') || `MS-${norm}-${Date.now().toString(36).toUpperCase()}`;
        const [r] = await q(`INSERT INTO products (oem_number, oem_norm, manufacturer_id, category_id, condition, name_he, name_en, name_ar, description_he, description_en, description_ar,
          price, old_price, cost, supplier_id, stock, delivery_days_min, delivery_days_max, image_url, featured, kit, active, sku) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23) RETURNING id`, [...vals, sku]);
        pid = r.id;
      }
      await q('DELETE FROM fitments WHERE product_id = $1', [pid]);
      for (const [k] of fd.entries()) {
        const m = /^fit_(\d+)$/.exec(k); if (!m) continue;
        await q('INSERT INTO fitments (product_id, model_id, year_from, year_to) VALUES ($1,$2,$3,$4)', [pid, Number(m[1]), n(fd, `fy_${m[1]}`), n(fd, `ty_${m[1]}`)]);
      }
      await refreshSearchText(q, [pid!]);
    });
  } catch (e: any) {
    const msg = String(e?.message || '').includes('unique') ? 'כבר קיים מוצר עם אותו יצרן, מק״ט ומצב (מקורי/תחליפי).' : 'שגיאה בשמירה';
    redirect(`/admin/products/${id ?? 'new'}?err=${encodeURIComponent(msg)}`);
  }
  redirect(`/admin/products/${pid}?ok=1`);
}
export async function runImport(_: ImportReport | null, fd: FormData): Promise<ImportReport> {
  await requireAdmin();
  const f = fd.get('file');
  if (!(f instanceof File) || !f.size) return { created: 0, updated: 0, total: 0, errors: ['לא נבחר קובץ.'] };
  if (f.size > 8 * 1024 * 1024) return { created: 0, updated: 0, total: 0, errors: ['הקובץ גדול מ-8MB. פצלו אותו לכמה קבצים.'] };
  if (/\.xlsx?$/i.test(f.name)) return { created: 0, updated: 0, total: 0, errors: ['קבצי Excel עדיין לא נתמכים. ב-Excel בחרו שמירה בשם > CSV UTF-8 והעלו שוב.'] };
  try { return await importCsv(await f.text()); } catch (e) { console.error(e); return { created: 0, updated: 0, total: 0, errors: ['שגיאה בעיבוד הקובץ. בדקו שהוא CSV בקידוד UTF-8.'] }; }
}
const STATUSES = ['new', 'processing', 'shipped', 'ready', 'delivered', 'cancelled'];
export async function setOrderStatus(fd: FormData) {
  await requireAdmin();
  const id = Number(s(fd, 'id')), status = s(fd, 'status');
  if (!STATUSES.includes(status)) return;
  await tx(async q => {
    const [o] = await q('SELECT status FROM orders WHERE id = $1 FOR UPDATE', [id]); if (!o || o.status === status) return;
    if (status === 'cancelled') await q('UPDATE products p SET stock = p.stock + i.qty FROM order_items i WHERE i.order_id = $1 AND i.product_id = p.id', [id]);
    if (o.status === 'cancelled') await q('UPDATE products p SET stock = GREATEST(p.stock - i.qty, 0) FROM order_items i WHERE i.order_id = $1 AND i.product_id = p.id', [id]);
    await q('UPDATE orders SET status = $2 WHERE id = $1', [id, status]);
  });
  redirect('/admin/orders');
}
const slug = (x: string) => x.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export async function addMaker(fd: FormData) {
  await requireAdmin(); const name = s(fd, 'name'); if (!slug(name)) redirect('/admin/catalog?err=1');
  await query('INSERT INTO manufacturers (slug, name, sort) VALUES ($1,$2,(SELECT COALESCE(max(sort),0)+1 FROM manufacturers)) ON CONFLICT (slug) DO NOTHING', [slug(name), name]);
  redirect('/admin/catalog');
}
export async function addModel(fd: FormData) {
  await requireAdmin(); const name = s(fd, 'name'), mk = n(fd, 'manufacturer_id'); if (!slug(name) || !mk) redirect('/admin/catalog?err=1');
  await query('INSERT INTO models (manufacturer_id, slug, name, segment, year_from, year_to) VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT DO NOTHING', [mk, slug(name), name, s(fd, 'segment') === 'scooter' ? 'scooter' : 'bike', n(fd, 'year_from'), n(fd, 'year_to')]);
  redirect('/admin/catalog');
}
export async function updateModel(fd: FormData) {
  await requireAdmin();
  await query('UPDATE models SET year_from=$2, year_to=$3, active=$4 WHERE id=$1', [Number(s(fd, 'id')), n(fd, 'year_from'), n(fd, 'year_to'), fd.has('active')]);
  redirect('/admin/catalog');
}
export async function addCoupon(fd: FormData) {
  await requireAdmin(); const code = s(fd, 'code').toUpperCase().replace(/[^A-Z0-9_-]/g, ''), v = n(fd, 'value');
  if (!code || !v || v <= 0 || (s(fd, 'kind') === 'percent' && v > 100)) redirect('/admin/coupons?err=1');
  await query(`INSERT INTO coupons (code, kind, value, min_total, max_uses, expires_at) VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT (code) DO UPDATE SET kind=EXCLUDED.kind, value=EXCLUDED.value, min_total=EXCLUDED.min_total, max_uses=EXCLUDED.max_uses, expires_at=EXCLUDED.expires_at, active=true`,
    [code, s(fd, 'kind') === 'fixed' ? 'fixed' : 'percent', v, n(fd, 'min_total') ?? 0, n(fd, 'max_uses'), s(fd, 'expires_at') || null]);
  redirect('/admin/coupons');
}
export async function toggleCoupon(fd: FormData) { await requireAdmin(); await query('UPDATE coupons SET active = NOT active WHERE code = $1', [s(fd, 'code')]); redirect('/admin/coupons'); }
export async function addSupplier(fd: FormData) {
  await requireAdmin(); if (!s(fd, 'name')) redirect('/admin/suppliers');
  await query('INSERT INTO suppliers (name, contact, notes) VALUES ($1,$2,$3)', [s(fd, 'name'), s(fd, 'contact') || null, s(fd, 'notes') || null]); redirect('/admin/suppliers');
}
export async function saveSettings(fd: FormData) {
  await requireAdmin();
  for (const k of Object.keys(DEFAULTS)) {
    if (k === 'demo_banner') { await query(`INSERT INTO settings (key,value) VALUES ($1,$2) ON CONFLICT (key) DO UPDATE SET value=EXCLUDED.value`, [k, fd.has(k) ? '1' : '0']); continue; }
    let v = s(fd, k);
    if (k === 'whatsapp') v = v.replace(/\D/g, '').replace(/^0/, '972');
    if (['vat_rate', 'free_over', 'ship_fee'].includes(k)) { const x = Number(v); if (!Number.isFinite(x) || x < 0) continue; v = String(x); }
    await query(`INSERT INTO settings (key,value) VALUES ($1,$2) ON CONFLICT (key) DO UPDATE SET value=EXCLUDED.value`, [k, v]);
  }
  redirect('/admin/settings?ok=1');
}
/** Pricing rule: price (VAT incl.) = cost * (1 + markup%) * (1 + VAT%), rounded UP to a step. Only touches products that have a cost. */
export async function applyPricing(fd: FormData) {
  await requireAdmin();
  const markup = n(fd, 'markup'), step = n(fd, 'step') ?? 1;
  if (markup == null || markup < 0 || ![1, 5, 10].includes(step)) redirect('/admin/pricing?err=1');
  const vat = Number((await getSettings()).vat_rate);
  const r = await query(
    `UPDATE products SET price = ceil(cost * (1 + $1::numeric / 100) * (1 + $2::numeric / 100) / $3::numeric) * $3::numeric, updated_at = now()
      WHERE cost IS NOT NULL AND active AND ($4::int IS NULL OR manufacturer_id = $4) AND ($5::int IS NULL OR category_id = $5) RETURNING id`,
    [markup, vat, step, n(fd, 'manufacturer_id'), n(fd, 'category_id')]);
  redirect(`/admin/pricing?done=${r.length}`);
}
