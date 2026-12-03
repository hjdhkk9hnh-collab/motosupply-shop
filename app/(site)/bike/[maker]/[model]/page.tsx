import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getT } from '@/lib/i18n';
import { getCategories, getGarage, getNav, listProducts } from '@/lib/catalog';
import Listing from '@/components/Listing';
export const dynamic = 'force-dynamic';
type Props = { params: Promise<{ maker: string; model: string }>; searchParams: Promise<Record<string, string | undefined>> };
async function find(maker: string, model: string) {
  const mk = (await getNav()).find(m => m.slug === maker);
  const mo = mk?.models.find(m => m.slug === model);
  return mk && mo ? { mk, mo } : null;
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { maker, model } = await params; const f = await find(maker, model);
  return { title: f ? `חלקי חילוף ל-${f.mk.name} ${f.mo.name}` : undefined };
}
export default async function Bike({ params, searchParams }: Props) {
  const { maker, model } = await params; const sp = await searchParams; const { t, locale } = await getT();
  const f = await find(maker, model); if (!f) notFound();
  const year = /^\d{4}$/.test(sp.year || '') ? Number(sp.year) : undefined;
  const [cats, garage, products] = await Promise.all([getCategories(locale), getGarage(), listProducts({ l: locale, maker, model, year, cat: sp.cat || undefined, sort: sp.sort as any, inStock: sp.stock === '1', limit: 80 })]);
  return <Listing title={`${f.mk.name} ${f.mo.name}${year ? ` ${year}` : ''}`} products={products} garage={garage} t={t} cats={cats} sp={sp} action={`/bike/${maker}/${model}`} hidden={year ? { year: String(year) } : {}} />;
}
