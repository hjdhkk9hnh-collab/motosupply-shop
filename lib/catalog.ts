import { cache } from 'react';
import { cookies } from 'next/headers';
import { query } from './db';
import { normalizeOem } from './oem';
import type { Locale } from './i18n';

export type Fit = { model_id: number; model: string; mk: string; yf: number | null; yt: number | null };
export type P = {
  id: number; sku: string; oem: string; condition: 'oem' | 'aftermarket'; name: string; price: number; oldPrice: number | null;
  stock: number; dmin: number; dmax: number; image: string | null; kit: boolean; featured: boolean; demo: boolean;
  maker: string; makerSlug: string; cat: string; catSlug: string; fits: Fit[]; description: string;
};
export type Model = { id: number; slug: string; name: string; segment: string; yf: number | null; yt: number | null; count: number };
export type Maker = { id: number; slug: string; name: string; models: Model[] };
export type Cat = { id: number; slug: string; name: string; count: number };

const SELECT = `
SELECT p.id, p.sku, p.oem_number, p.condition, p.name_he, p.name_en, p.name_ar, p.description_he, p.description_en, p.description_ar,
  p.price::float8 AS price, p.old_price::float8 AS old_price, p.stock, p.delivery_days_min AS dmin, p.delivery_days_max AS dmax,
  p.image_url, p.kit, p.featured, p.is_demo, mf.name AS maker, mf.slug AS maker_slug,
  c.slug AS cat_slug, c.name_he AS c_he, c.name_en AS c_en, c.name_ar AS c_ar,
  COALESCE((SELECT json_agg(json_build_object('model_id', f.model_id, 'model', mo.name, 'mk', mm.name, 'yf', f.year_from, 'yt', f.year_to) ORDER BY mm.name, mo.name)
            FROM fitments f JOIN models mo ON mo.id = f.model_id JOIN manufacturers mm ON mm.id = mo.manufacturer_id WHERE f.product_id = p.id), '[]'::json) AS fits
FROM products p JOIN manufacturers mf ON mf.id = p.manufacturer_id LEFT JOIN categories c ON c.id = p.category_id`;

const pick = (r: any, base: string, l: Locale) => r[`${base}_${l}`] || r[`${base}_he`] || '';
export function mapProduct(r: any, l: Locale): P {
  const fits = typeof r.fits === 'string' ? JSON.parse(r.fits) : r.fits;
  return {
    id: r.id, sku: r.sku, oem: r.oem_number, condition: r.condition, name: pick(r, 'name', l) || r.name_en || '',
    price: Number(r.price), oldPrice: r.old_price == null ? null : Number(r.old_price), stock: r.stock, dmin: r.dmin, dmax: r.dmax,
    image: r.image_url, kit: r.kit, featured: r.featured, demo: r.is_demo, maker: r.maker, makerSlug: r.maker_slug,
    cat: r.cat_slug ? (l === 'he' ? r.c_he : l === 'ar' ? r.c_ar : r.c_en) : '', catSlug: r.cat_slug || '', fits,
    description: pick(r, 'description', l)
  };
}

export type ListOpts = {
  l: Locale; maker?: string; model?: string; year?: number; cat?: string; flag?: 'featured' | 'offers' | 'kits';
  sort?: 'pop' | 'low' | 'high'; inStock?: boolean; limit?: number; offset?: number; ids?: number[]; exclude?: number;
};
export async function listProducts(o: ListOpts): Promise<P[]> {
  const where: string[] = ['p.active'], args: any[] = [];
  const add = (v: any) => (args.push(v), `$${args.length}`);
  if (o.maker && !o.model) where.push(`mf.slug = ${add(o.maker)}`);
  if (o.cat) where.push(`c.slug = ${add(o.cat)}`);
  if (o.ids) where.push(`p.id = ANY(${add(o.ids)}::int[])`);
  if (o.exclude) where.push(`p.id <> ${add(o.exclude)}`);
  if (o.inStock) where.push('p.stock > 0');
  if (o.flag === 'featured') where.push('p.featured');
  if (o.flag === 'offers') where.push('p.old_price IS NOT NULL AND p.old_price > p.price');
  if (o.flag === 'kits') where.push('p.kit');
  if (o.model) {
    const m = add(o.model), mk = o.maker ? add(o.maker) : null;
    let cond = `mo.slug = ${m}` + (mk ? ` AND mm.slug = ${mk}` : '');
    if (o.year) { const y = add(o.year); cond += ` AND (f.year_from IS NULL OR f.year_from <= ${y}) AND (f.year_to IS NULL OR f.year_to >= ${y})`; }
    where.push(`EXISTS (SELECT 1 FROM fitments f JOIN models mo ON mo.id = f.model_id JOIN manufacturers mm ON mm.id = mo.manufacturer_id WHERE f.product_id = p.id AND ${cond})`);
  }
  const order = o.sort === 'low' ? 'p.price ASC' : o.sort === 'high' ? 'p.price DESC' : 'p.featured DESC, p.stock > 0 DESC, p.id ASC';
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
export const getCategories = cache(async (l: Locale): Promise<Cat[]> => {
  const rows = await query(`SELECT c.id, c.slug, c.name_he, c.name_en, c.name_ar, (SELECT count(*)::int FROM products p WHERE p.category_id = c.id AND p.active) AS count FROM categories c ORDER BY c.sort`);
  return rows.map(r => ({ id: r.id, slug: r.slug, name: r[`name_${l}`] || r.name_he, count: r.count }));
});

/* ---- My Garage (cookie based; accounts come with the auth phase) ---- */
export type Garage = { model: { id: number; name: string; slug: string; maker: string; makerSlug: string }; year: number | null };
export async function getGarage(): Promise<Garage | null> {
  const v = (await cookies()).get('ms_garage')?.value;
  const m = v && /^(\d+)(?::(\d{4}))?$/.exec(v);
  if (!m) return null;
  const rows = await query(`SELECT mo.id, mo.name, mo.slug, mf.name AS maker, mf.slug AS maker_slug FROM models mo JOIN manufacturers mf ON mf.id = mo.manufacturer_id WHERE mo.id = $1`, [Number(m[1])]);
  if (!rows[0]) return null;
  const r = rows[0];
  return { model: { id: r.id, name: r.name, slug: r.slug, maker: r.maker, makerSlug: r.maker_slug }, year: m[2] ? Number(m[2]) : null };
}
export type Fitness = 'fits' | 'nofit' | 'unknown';
export function fitness(p: P, g: Garage | null): Fitness | null {
  if (!g) return null;
  if (!p.fits.length) return 'unknown';
  const hit = p.fits.some(f => f.model_id === g.model.id && (g.year == null || ((f.yf == null || g.year >= f.yf) && (f.yt == null || g.year <= f.yt))));
  return hit ? 'fits' : 'nofit';
}
export { yearsFor } from './years';

/* ---- Search: part-number normalization, multi-word, typo tolerance via pg_trgm ---- */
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
      if (!fuzzy || tk.length < 4 || /\d/.test(tk)) return `(${like})`; // never fuzzy-match part numbers: a near miss is a different part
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
  return rows.map(r => ({ name: `${r.maker} ${r.name}`, href: `/bike/${r.maker_slug}/${r.slug}` }));
}
