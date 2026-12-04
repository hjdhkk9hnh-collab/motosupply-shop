import type { MetadataRoute } from 'next';
import { query } from '@/lib/db';
export const dynamic = 'force-dynamic';
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const [prods, kits, makers] = await Promise.all([
    query(`SELECT id, updated_at FROM products WHERE active ORDER BY id LIMIT 45000`),
    query(`SELECT id, updated_at FROM kits WHERE active ORDER BY id LIMIT 5000`),
    query(`SELECT slug FROM manufacturers WHERE active`)
  ]);
  return [
    { url: base }, { url: `${base}/shop` }, { url: `${base}/kits` }, { url: `${base}/plastic` },
    ...makers.map(m => ({ url: `${base}/brand/${m.slug}` })),
    ...kits.map(k => ({ url: `${base}/kit/${k.id}`, lastModified: k.updated_at })),
    ...prods.map(p => ({ url: `${base}/product/${p.id}`, lastModified: p.updated_at }))
  ];
}
