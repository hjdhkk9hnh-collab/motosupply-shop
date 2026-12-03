import type { Metadata } from 'next';
import { getT } from '@/lib/i18n';
import { getGarage, searchProducts, searchModels } from '@/lib/catalog';
import Link from 'next/link';
import ProductCard from '@/components/ProductCard';
import { fitness } from '@/lib/catalog';
export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'חיפוש', robots: { index: false } };
export default async function Search({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = '' } = await searchParams; const { t, locale } = await getT();
  const [products, models, garage] = await Promise.all([searchProducts(q, locale, 48), searchModels(q), getGarage()]);
  return (
    <div className="wrap py-8">
      <h1 className="mb-1 text-3xl md:text-5xl">{t('search.results')} <span className="ltr text-race">{q}</span></h1>
      <p className="mb-6 font-mono text-sm text-mute">{products.length} {t('f.items')}</p>
      {models.length > 0 && <div className="mb-6 flex flex-wrap gap-2">{models.map(m => <Link key={m.href} href={m.href} className="rounded-full border-2 border-ink px-4 py-1.5 text-sm font-bold hover:bg-ink hover:text-white"><span className="ltr">{m.name}</span></Link>)}</div>}
      {products.length ? (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4">{products.map(p => <ProductCard key={p.id} p={p} t={t} fit={fitness(p, garage)} garageName={garage?.model.name} />)}</div>
      ) : <p className="py-16 text-center text-mute">{t('search.none')}</p>}
    </div>
  );
}
