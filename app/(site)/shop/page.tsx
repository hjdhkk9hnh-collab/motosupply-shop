import type { Metadata } from 'next';
import { getT } from '@/lib/i18n';
import { getNav, getCategories, getColors, listProducts } from '@/lib/catalog';
import { Grid } from '@/components/ProductCard';
import Filters from '@/components/Filters';
import Pager from '@/components/Pager';
import { listOpts, PER, type SP } from '@/lib/listing';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'כל המוצרים' };
export default async function Shop({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams; const { t, locale } = await getT();
  const [makers, cats, colors] = await Promise.all([getNav(), getCategories(locale, sp.maker), getColors(sp.maker)]);
  const rows = await listProducts(listOpts(sp, locale));
  const more = rows.length > PER;
  return (
    <div className="wrap py-8">
      <h1 className="mb-5 text-4xl md:text-5xl">{sp.flag === 'offers' ? t('nav.offers') : t('nav.shop')}</h1>
      <Filters action="/shop" hidden={sp.flag ? { flag: sp.flag } : {}} cats={cats} colors={colors} cur={sp} showBrand makers={makers} maker={sp.maker ? makers.find(m => m.slug === sp.maker) : undefined} />
      <Grid products={rows.slice(0, PER)} empty={t('p.none')} />
      <Pager sp={sp} base="/shop" more={more} />
    </div>
  );
}
