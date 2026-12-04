import { notFound } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';
import { getT } from '@/lib/i18n';
import { getNav, getCategories, getColors, listProducts, listKits } from '@/lib/catalog';
import { Grid } from '@/components/ProductCard';
import Filters from '@/components/Filters';
import { CatIcon } from '@/components/icons';
import Viewer3D from '@/components/Viewer3D';
import { get3D } from '@/lib/model3d';
import Pager from '@/components/Pager';
import { listOpts, type SP } from '@/lib/listing';

export const dynamic = 'force-dynamic';
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const slug = (await params).slug; const m = (await getNav()).find(x => x.slug === slug);
  return m ? { title: m.name, description: `${m.name}: ערכות טיפול, ערכות פלסטיק וחלקים` } : {};
}
export default async function Brand({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<SP> }) {
  const { slug } = await params; const sp = await searchParams; const { t, locale } = await getT();
  const maker = (await getNav()).find(m => m.slug === slug);
  if (!maker) notFound();
  const [cats, colors] = await Promise.all([getCategories(locale, slug), getColors(slug)]);
  const filtering = !!(sp.cat || sp.model || sp.color || sp.sort || sp.stock || sp.page);
  const own = cats.filter(c => c.count > 0);
  const rows = filtering ? await listProducts(listOpts(sp, locale, slug)) : [];
  const kits = !filtering ? await listKits({ l: locale, maker: slug, limit: 8 }) : [];
  const featured = !filtering && !own.length ? [] : !filtering ? await listProducts({ l: locale, maker: slug, flag: 'featured', limit: 8 }) : [];
  const activeCat = cats.find(c => c.slug === sp.cat);
  const v3 = sp.model ? await get3D(slug, sp.model, locale) : null;
  return (
    <div>
      <section className="bg-ink text-white"><div className="wrap py-10 md:py-14">
        <p className="mb-2 font-mono text-xs tracking-[0.3em] text-race">{t('nav.brands').toUpperCase()}</p>
        <h1 className="text-5xl md:text-7xl" style={{ direction: 'ltr', textAlign: 'start' }}>{maker.name}</h1>
        <div className="mt-5 flex flex-wrap gap-2">
          <Link href={`/brand/${slug}`} className={`rounded-full border px-3 py-1.5 text-sm ${!sp.model ? 'border-race bg-race' : 'border-white/40 hover:bg-white/10'}`}>{t('brand.all')}</Link>
          {maker.models.map(m => <Link key={m.slug} href={`/brand/${slug}?model=${m.slug}`} className={`rounded-full border px-3 py-1.5 text-sm ${sp.model === m.slug ? 'border-race bg-race' : 'border-white/40 hover:bg-white/10'}`}><span className="ltr">{m.name}</span></Link>)}
        </div>
      </div></section>
      <div className="wrap py-8">
        {v3 && <div className="mb-8"><h2 className="mb-3 text-3xl">{t('v3.title')}: <span className="ltr">{maker.name} {v3.modelName}</span></h2><Viewer3D src={v3.src} title={`${maker.name} ${v3.modelName}`} license={v3.license} maker={slug} model={sp.model!} hotspots={v3.hotspots} colors={v3.colors} labels={{ hint: t('v3.hint'), parts: t('v3.parts'), credit: t('v3.credit'), color: t('v3.color'), loading: t('v3.loading'), reset: t('v3.reset'), none: t('v3.none'), err: t('v3.err'), views: t('v3.views'), front: t('v3.front'), side: t('v3.side'), rear: t('v3.rear'), top: t('v3.top') }} /></div>}
        {!own.length && <p className="rounded border border-dashed border-line bg-white p-8 text-center text-mute">{t('empty.section')}</p>}
        {own.length > 0 && !filtering && (
          <section className="mb-10">
            <h2 className="mb-4 text-3xl">{t('brand.cats')}</h2>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-6">
              {own.map(c => (
                <Link key={c.slug} href={c.slug === 'maintenance-kits' ? `/kits?maker=${slug}` : c.slug === 'plastic-kits' ? `/plastic?maker=${slug}` : `/brand/${slug}?cat=${c.slug}`} className="group flex flex-col items-center gap-3 rounded border border-line bg-white p-4 text-center hover:border-ink">
                  <CatIcon slug={c.slug} className="h-12 w-12 group-hover:text-race" /><span className="text-sm font-bold">{c.name}</span><span className="font-mono text-xs text-mute">{c.count}</span>
                </Link>
              ))}
            </div>
          </section>
        )}
        {own.length > 0 && (
          <>
            <Filters action={`/brand/${slug}`} cats={cats} colors={colors} cur={sp} maker={maker} />
            {filtering
              ? <><h2 className="mb-4 text-2xl">{activeCat?.name || t('brand.products')}</h2><Grid products={rows.slice(0, 24)} empty={t('p.none')} /><Pager sp={sp} base={`/brand/${slug}`} more={rows.length > 24} /></>
              : <><Grid kits={kits} products={featured} empty={t('empty.section')} /></>}
          </>
        )}
      </div>
    </div>
  );
}
