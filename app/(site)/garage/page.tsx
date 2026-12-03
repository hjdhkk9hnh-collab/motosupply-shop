import type { Metadata } from 'next';
import Link from 'next/link';
import { getT } from '@/lib/i18n';
import { getGarage, getNav } from '@/lib/catalog';
import Finder from '@/components/Finder';
import ClearGarage from '@/components/ClearGarage';
export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'המוסך שלי', robots: { index: false } };
export default async function Garage() {
  const { t } = await getT(); const [g, makers] = await Promise.all([getGarage(), getNav()]);
  const fl = { title: t('finder.title'), brand: t('finder.brand'), model: t('finder.model'), year: t('finder.year'), pickBrand: t('finder.pickBrand'), pickModel: t('finder.pickModel'), pickYear: t('finder.pickYear'), go: t('finder.go') };
  return (
    <div className="wrap max-w-3xl py-10">
      <h1 className="mb-2 text-4xl">{t('g.title')}</h1><p className="mb-6 text-mute">{t('g.lead')}</p>
      <div className="mb-6 rounded border border-line bg-white p-4">
        <p className="text-sm font-bold text-mute">{t('g.current')}</p>
        {g ? (<div className="mt-1 flex flex-wrap items-center justify-between gap-3"><Link href={`/bike/${g.model.makerSlug}/${g.model.slug}${g.year ? `?year=${g.year}` : ''}`} className="text-2xl font-extrabold"><span className="ltr">{g.model.maker} {g.model.name}{g.year ? ` · ${g.year}` : ''}</span></Link><ClearGarage label={t('g.clear')} /></div>) : <p className="mt-1">{t('g.none')}</p>}
      </div>
      <Finder makers={makers} labels={fl} initial={g ? { maker: g.model.makerSlug, model: g.model.slug, year: g.year } : undefined} />
    </div>
  );
}
