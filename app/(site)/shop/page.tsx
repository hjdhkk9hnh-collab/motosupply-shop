import type { Metadata } from 'next';
import { getT } from '@/lib/i18n';
import { getCategories, getGarage, listProducts, getNav } from '@/lib/catalog';
import Listing from '@/components/Listing';
export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'כל החלקים' };
type SP = Promise<Record<string, string | undefined>>;
export default async function Shop({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams; const { t, locale } = await getT();
  const [cats, garage, makers] = await Promise.all([getCategories(locale), getGarage(), getNav()]);
  const maker = makers.find(m => m.slug === sp.maker);
  const products = await listProducts({ l: locale, maker: maker?.slug, cat: sp.cat || undefined, sort: sp.sort as any, inStock: sp.stock === '1', limit: 60 });
  return <Listing title={maker ? maker.name : t('nav.shop')} products={products} garage={garage} t={t} cats={cats} sp={sp} action="/shop" hidden={maker ? { maker: maker.slug } : {}} />;
}
