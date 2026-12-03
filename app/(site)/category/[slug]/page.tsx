import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getT } from '@/lib/i18n';
import { getCategories, getGarage, listProducts } from '@/lib/catalog';
import Listing from '@/components/Listing';
export const dynamic = 'force-dynamic';
type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | undefined>> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params; const { locale } = await getT();
  const c = (await getCategories(locale)).find(x => x.slug === slug);
  return { title: c?.name };
}
export default async function Category({ params, searchParams }: Props) {
  const { slug } = await params; const sp = await searchParams; const { t, locale } = await getT();
  const cat = (await getCategories(locale)).find(c => c.slug === slug);
  if (!cat) notFound();
  const [garage, products] = await Promise.all([getGarage(), listProducts({ l: locale, cat: slug, sort: sp.sort as any, inStock: sp.stock === '1', limit: 60 })]);
  return <Listing title={cat.name} products={products} garage={garage} t={t} sp={sp} action={`/category/${slug}`} />;
}
