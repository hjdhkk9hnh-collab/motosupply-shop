import type { Metadata } from 'next';
import Link from 'next/link';
import { getT } from '@/lib/i18n';
import { searchProducts, searchModels } from '@/lib/catalog';
import { Grid } from '@/components/ProductCard';
export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'חיפוש', robots: { index: false } };
export default async function Search({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = '' } = await searchParams; const { t, locale } = await getT();
  const [products, models] = await Promise.all([searchProducts(q, locale, 48), searchModels(q)]);
  return (
    <div className="wrap py-8">
      <h1 className="mb-1 text-3xl md:text-5xl">{t('search.results')} <span className="ltr text-race">{q}</span></h1>
      <p className="mb-6 font-mono text-sm text-mute">{products.length} {t('f.items')}</p>
      {models.length > 0 && <div className="mb-6 flex flex-wrap gap-2">{models.map(m => <Link key={m.href} href={m.href} className="rounded-full border-2 border-ink px-4 py-1.5 text-sm font-bold hover:bg-ink hover:text-white"><span className="ltr">{m.name}</span></Link>)}</div>}
      <Grid products={products} empty={t('search.none')} />
    </div>
  );
}
