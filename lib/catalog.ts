import { cache } from 'react';
import { query } from './db';
import { normalizeOem } from './oem';
import type { Locale } from './i18n';

export type Fit = { model_id: number; model: string; mk: string; yf: number | null; yt: number | null };
export type P = {
  id: number; sku: string; oem: string; condition: 'oem' | 'aftermarket'; name: string; price: number; oldPrice: number | null;
  stock: number; dmin: number; dmax: number; images: string[]; kit: boolean; featured: boolean; color: string | null;
  maker: string; makerSlug: string; cat: string; catSlug: string; fits: Fit[]; description: string; isNew: boolean;
};
export type Model = { id: number; slug: string; name: string; segment: string; yf: number | null; yt: number | null; count: number };
export type Maker = { id: number; slug: string; name: string; models: Model[] };
export type Cat = { id: number; slug: string; name: string; count: number };
export type KitItem = { product: P; qty: number };
export type K = {
  id: number; type: 'maintenance' | 'plastic'; name: string; description: string; price: number; oldPrice: number | null;
  maker: string; makerSlug: string; modelName: string | null; modelSlug: string | null; yf: number | null; yt: number | null; color: string | null;
  featured: boolean; images: string[]; stock: number; itemCount: number; items: KitItem[]; separate: number;
};

const SELECT = `
SELECT p.id, p.sku, p.oem_number, p.condition, p.name_he, p.name_en, p.name_ar, p.description_he, p.description_en, p.description_ar,
  p.price::float8 AS price, p.old_price::float8 AS old_price, p.stock, p.delivery_days_min AS dmin, p.delivery_days_max AS dmax,
  p.image_url, p.kit, p.featured, p.color, (p.created_at > now() - interval '30 days') AS is_new, mf.name AS maker, mf.slug AS maker_slug,
  c.slug AS cat_slug, c.name_he AS c_he, c.name_en AS c_en, c.name_ar AS c_ar,
  COALESCE((SELECT json_agg(i.id ORDER BY i.pos, i.id) FROM images i WHERE i.owner = 'product' AND i.owner_id = p.id), '[]'::json) AS imgs,
  COALESCE((SELECT json_agg(json_build_object('model_id', f.model_id, 'model', mo.name, 'mk', mm.name, 'yf', f.year_from, 'yt', f.year_to) ORDER BY mm.name, mo.name)
            FROM fitments f JOIN models mo ON mo.id = f.model_id JOIN manufacturers mm ON mm.id = mo.manufacturer_id WHERE f.product_id = p.id), '[]'::json) AS fits
FROM products p JOIN manufacturers mf ON mf.id = p.manufacturer_id LEFT JOIN categories c ON c.id = p.category_id`;

const pick = (r: any, base: string, l: Locale) => r[`${base}_${l}`] || r[`${base}_he`] || '';
const json = (v: any) => (typeof v === 'string' ? JSON.parse(v) : v);
const imgUrls = (ids: number[], ext: string | null) => (ids.length ? ids.map(i => `/img/${i}`) : ext ? [ext] : []);

export function mapProduct(r: any, l: Locale): P {
  return {
    id: r.id, sku: r.sku, oem: r.oem_number, condition: r.condition, name: pick(r, 'name', l) || r.name_en || '',
    price: Number(r.price), oldPrice: r.old_price == null ? null : Number(r.old_price), stock: r.stock, dmin: r.dmin, dmax: r.dmax,
    images: imgUrls(json(r.imgs), r.image_url), kit: r.kit, featured: r.featured, color: r.color, isNew: !!r.is_new,
    maker: r.maker, makerSlug: r.maker_slug, cat: r.cat_slug ? (l === 'he' ? r.c_he : l === 'ar' ? r.c_ar : r.c_en) : '', catSlug: r.cat_slug || '',
    fits: json(r.fits), description: pick(r, 'description', l)
  };
}

export type ListOpts = {
  l: Locale; maker?: string; model?: string; year?: number; cat?: string; color?: string; flag?: 'featured' | 'offers' | 'new' | 'best';
  sort?: 'new' | 'low' | 'high'; inStock?: boolean; limit?: number; offset?: number; ids?: number[]; exclude?: number;
};
export async function listProducts(o: ListOpts): Promise<P[]> {
  const where: string[] = ['p.active'], args: any[] = [];
  const add = (v: any) => (args.push(v), `$${args.length}`);
  if (o.maker) where.push(`mf.slug = ${add(o.maker)}`);
  if (o.cat) where.push(`c.slug = ${add(o.cat)}`);
  if (o.color) where.push(`lower(p.color) = lower(${add(o.color)})`);
  if (o.ids) where.push(`p.id = ANY(${add(o.ids)}::int[])`);
  if (o.exclude) where.push(`p.id <> ${add(o.exclude)}`);
  if (o.inStock) where.push('p.stock > 0');
  if (o.flag === 'featured') where.push('p.featured');
  if (o.flag === 'offers') where.push('p.old_price IS NOT NULL AND p.old_price > p.price');
  if (o.flag === 'best') where.push(`EXISTS (SELECT 1 FROM order_items oi WHERE oi.product_id = p.id)`);
  if (o.model) {
    const m = add(o.model);
    let cond = `mo.slug = ${m}` + (o.maker ? ` AND mm.slug = ${add(o.maker)}` : '');
    if (o.year) { const y = add(o.year); cond += ` AND (f.year_from IS NULL OR f.year_from <= ${y}) AND (f.year_to IS NULL OR f.year_to >= ${y})`; }
    where.push(`EXISTS (SELECT 1 FROM fitments f JOIN models mo ON mo.id = f.model_id JOIN manufacturers mm ON mm.id = mo.manufacturer_id WHERE f.product_id = p.id AND ${cond})`);
  }
  const order = o.flag === 'best' ? `(SELECT COALESCE(sum(oi.qty),0) FROM order_items oi WHERE oi.product_id = p.id) DESC, p.id`
    : o.sort === 'low' ? 'p.price ASC' : o.sort === 'high' ? 'p.price DESC' : o.sort === 'new' || o.flag === 'new' ? 'p.created_at DESC, p.id DESC' : 'p.featured DESC, p.stock > 0 DESC, p.id DESC';
  const sql = `${SELECT} WHERE ${where.join(' AND ')} ORDER BY ${order} LIMIT ${add(o.limit ?? 48)} OFFSET ${add(o.offset ?? 0)}`;
  return (await query(sql, args)).map(r => mapProduct(r, o.l));
}
export async function getProduct(id: number, l: Locale): Promise<P | null> {
  if (!Number.isInteger(id)) return null;
  const rows = await query(`${SELECT} WHERE p.id = $1 AND p.active`, [id]);
  return rows[0] ? mapProduct(rows[0], l) : null;
}

export const getNav = cache(async (): Promise<Maker[]> => {
  const rows = await query(`
    SELECT mf.id AS mid, mf.slug AS mslug, mf.name AS mname, mo.id, mo.slug, mo.name, mo.segment, mo.year_from, mo.year_to,
      (SELECT count(DISTINCT f.product_id)::int FROM fitments f JOIN products p ON p.id = f.product_id AND p.active WHERE f.model_id = mo.id) AS count
    FROM manufacturers mf LEFT JOIN models mo ON mo.manufacturer_id = mf.id AND mo.active
    WHERE mf.active ORDER BY mf.sort, mf.name, mo.name`);
  const out: Maker[] = [];
  for (const r of rows) {
    let m = out.find(x => x.id === r.mid);
    if (!m) out.push((m = { id: r.mid, slug: r.mslug, name: r.mname, models: [] }));
    if (r.id) m.models.push({ id: r.id, slug: r.slug, name: r.name, segment: r.segment, yf: r.year_from, yt: r.year_to, count: r.count });
  }
  return out;
});
/** Categories with product counts. With a brand, only counts that brand's products (kits count toward their category). */
export const getCategories = cache(async (l: Locale, brand?: string): Promise<Cat[]> => {
  const rows = await query(
    `SELECT c.id, c.slug, c.name_he, c.name_en, c.name_ar,
       (SELECT count(*)::int FROM products p JOIN manufacturers m ON m.id = p.manufacturer_id WHERE p.category_id = c.id AND p.active AND ($1::text IS NULL OR m.slug = $1))
       + (SELECT count(*)::int FROM kits k JOIN manufacturers m ON m.id = k.manufacturer_id
           WHERE k.active AND ((k.type = 'maintenance' AND c.slug = 'maintenance-kits') OR (k.type = 'plastic' AND c.slug = 'plastic-kits')) AND ($1::text IS NULL OR m.slug = $1)) AS count
     FROM categories c ORDER BY c.sort, c.id`, [brand ?? null]);
  return rows.map(r => ({ id: r.id, slug: r.slug, name: r[`name_${l}`] || r.name_he, count: r.count }));
});

/* ---- Kits ---- */
const KSELECT = `
SELECT k.id, k.type, k.name_he, k.name_en, k.name_ar, k.description_he, k.description_en, k.description_ar, k.price::float8 AS price, k.old_price::float8 AS old_price,
  k.year_from, k.year_to, k.color, k.featured, mf.name AS maker, mf.slug AS maker_slug, mo.name AS model_name, mo.slug AS model_slug,
  COALESCE((SELECT json_agg(i.id ORDER BY i.pos, i.id) FROM images i WHERE i.owner = 'kit' AND i.owner_id = k.id), '[]'::json) AS imgs
FROM kits k JOIN manufacturers mf ON mf.id = k.manufacturer_id LEFT JOIN models mo ON mo.id = k.model_id`;
export type KitOpts = { l: Locale; type?: 'maintenance' | 'plastic'; maker?: string; model?: string; color?: string; featured?: boolean; ids?: number[]; limit?: number; withItems?: boolean };
export async function listKits(o: KitOpts): Promise<K[]> {
  const where = ['k.active'], args: any[] = [];
  const add = (v: any) => (args.push(v), `$${args.length}`);
  if (o.type) where.push(`k.type = ${add(o.type)}`);
  if (o.maker) where.push(`mf.slug = ${add(o.maker)}`);
  if (o.model) where.push(`mo.slug = ${add(o.model)}`);
  if (o.color) where.push(`lower(k.color) = lower(${add(o.color)})`);
  if (o.featured) where.push('k.featured');
  if (o.ids) where.push(`k.id = ANY(${add(o.ids)}::int[])`);
  const rows = await query(`${KSELECT} WHERE ${where.join(' AND ')} ORDER BY k.featured DESC, k.id DESC LIMIT ${add(o.limit ?? 48)}`, args);
  if (!rows.length) return [];
  const items = await query(`SELECT ki.kit_id, ki.qty, ki.product_id FROM kit_items ki WHERE ki.kit_id = ANY($1::int[]) ORDER BY ki.product_id`, [rows.map(r => r.id)]);
  const prods = items.length ? await listProducts({ l: o.l, ids: [...new Set(items.map(i => i.product_id))] as number[], limit: 500 }) : [];
  return rows.map(r => {
    const its: KitItem[] = items.filter(i => i.kit_id === r.id).flatMap(i => { const p = prods.find(x => x.id === i.product_id); return p ? [{ product: p, qty: i.qty }] : []; });
    const stock = its.length ? Math.min(...its.map(i => Math.floor(i.product.stock / i.qty))) : 0;
    return {
      id: r.id, type: r.type, name: pick(r, 'name', o.l), description: pick(r, 'description', o.l), price: r.price, oldPrice: r.old_price,
      maker: r.maker, makerSlug: r.maker_slug, modelName: r.model_name, modelSlug: r.model_slug, yf: r.year_from, yt: r.year_to, color: r.color,
      featured: r.featured, images: imgUrls(json(r.imgs), null), stock, itemCount: its.length, items: o.withItems ? its : [],
      separate: Math.round(its.reduce((a, i) => a + i.product.price * i.qty, 0) * 100) / 100
    };
  });
}
export async function getKit(id: number, l: Locale): Promise<K | null> {
  if (!Number.isInteger(id)) return null;
  return (await listKits({ l, ids: [id], withItems: true, limit: 1 }))[0] ?? null;
}

export { yearsFor } from './years';

/* ---- Search: name / part number / model, multi-word, typo tolerance via pg_trgm (never fuzzy on digits) ---- */
export async function searchProducts(raw: string, l: Locale, limit = 24): Promise<P[]> {
  const q = raw.trim().toLowerCase().slice(0, 80);
  if (!q) return [];
  const tokens = q.split(/\s+/).filter(Boolean).slice(0, 6);
  const norm = normalizeOem(q);
  const run = async (fuzzy: boolean) => {
    const args: any[] = [norm];
    const parts = tokens.map(tk => {
      args.push(`%${tk.replace(/[\\%_]/g, m => '\\' + m)}%`);
      const like = `p.search_text LIKE $${args.length}`;
      if (!fuzzy || tk.length < 4 || /\d/.test(tk)) return `(${like})`;
      args.push(tk);
      return `(${like} OR word_similarity($${args.length}, p.search_text) >= ${tk.length >= 5 ? 0.5 : 0.65})`;
    });
    const oemHit = norm.length >= 3 ? `OR p.oem_norm LIKE '%' || $1 || '%'` : '';
    args.push(limit);
    const sql = `${SELECT} WHERE p.active AND ((${parts.join(' AND ')}) ${oemHit})
      ORDER BY (p.oem_norm = $1) DESC, (p.oem_norm LIKE $1 || '%') DESC, p.stock > 0 DESC, p.featured DESC, p.id LIMIT $${args.length}`;
    return (await query(sql, args)).map(r => mapProduct(r, l));
  };
  const exact = await run(false);
  if (exact.length >= 3 || /\d/.test(q) || !tokens.some(t => t.length >= 4)) return exact;
  const fuzzy = await run(true);
  const seen = new Set(exact.map(p => p.id));
  return [...exact, ...fuzzy.filter(p => !seen.has(p.id))].slice(0, limit);
}
export async function searchModels(raw: string) {
  const q = raw.trim().toLowerCase();
  if (!q) return [];
  const rows = await query(
    `SELECT mo.name, mo.slug, mf.name AS maker, mf.slug AS maker_slug FROM models mo JOIN manufacturers mf ON mf.id = mo.manufacturer_id
      WHERE mo.active AND (lower(mo.name) LIKE $1 OR lower(mf.name || ' ' || mo.name) LIKE $1 OR word_similarity($2, lower(mo.name)) >= 0.6) LIMIT 5`,
    [`%${q.replace(/[\\%_]/g, m => '\\' + m)}%`, q]);
  return rows.map(r => ({ name: `${r.maker} ${r.name}`, href: `/brand/${r.maker_slug}?model=${r.slug}` }));
}

export async function getColors(maker?: string): Promise<string[]> {
  const rows = await query(
    `SELECT DISTINCT c FROM (
       SELECT p.color AS c FROM products p JOIN manufacturers m ON m.id = p.manufacturer_id WHERE p.active AND p.color IS NOT NULL AND ($1::text IS NULL OR m.slug = $1)
       UNION SELECT k.color FROM kits k JOIN manufacturers m ON m.id = k.manufacturer_id WHERE k.active AND k.color IS NOT NULL AND ($1::text IS NULL OR m.slug = $1)) x ORDER BY c`, [maker ?? null]);
  return rows.map(r => r.c);
}
export const countProducts = async () => (await query(`SELECT (SELECT count(*)::int FROM products WHERE active) + (SELECT count(*)::int FROM kits WHERE active) AS n`))[0].n as number;
