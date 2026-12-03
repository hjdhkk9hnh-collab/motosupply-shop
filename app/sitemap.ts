import type { MetadataRoute } from 'next';
import { query } from '@/lib/db';
export const dynamic = 'force-dynamic';
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const [prods, cats, models] = await Promise.all([
    query(`SELECT id, updated_at FROM products WHERE active AND NOT is_demo ORDER BY id LIMIT 45000`),
    query(`SELECT slug FROM categories`),
    query(`SELECT mo.slug, mf.slug AS mk FROM models mo JOIN manufacturers mf ON mf.id = mo.manufacturer_id WHERE mo.active`)
  ]);
  return [
    { url: base }, { url: `${base}/shop` },
    ...cats.map(c => ({ url: `${base}/category/${c.slug}` })),
    ...models.map(m => ({ url: `${base}/bike/${m.mk}/${m.slug}` })),
    ...prods.map(p => ({ url: `${base}/product/${p.id}`, lastModified: p.updated_at }))
  ];
}
