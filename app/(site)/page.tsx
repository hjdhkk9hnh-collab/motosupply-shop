import Link from 'next/link';
import { getT } from '@/lib/i18n';
import { getNav, getCategories, getGarage, listProducts, fitness } from '@/lib/catalog';
import { getSettings, money } from '@/lib/settings';
import Finder from '@/components/Finder';
import ProductCard from '@/components/ProductCard';
import HeroArt from '@/components/HeroArt';
import { CatIcon, Arrow } from '@/components/icons';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const { t, locale } = await getT();
  const [makers, cats, garage, s] = await Promise.all([getNav(), getCategories(locale), getGarage(), getSettings()]);
  const [best, offers, kits] = await Promise.all([
    listProducts({ l: locale, flag: 'featured', limit: 8 }), listProducts({ l: locale, flag: 'offers', limit: 4 }), listProducts({ l: locale, flag: 'kits', limit: 4 })
  ]);
  const grid = (ps: typeof best) => (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
      {ps.map(p => <ProductCard key={p.id} p={p} t={t} fit={fitness(p, garage)} garageName={garage?.model.name} />)}
    </div>
  );
  const head = (title: string, href?: string) => (
    <div className="mb-5 flex items-end justify-between gap-4">
      <h2 className="text-3xl md:text-4xl">{title}</h2>
      {href && <Link href={href} className="inline-flex items-center gap-2 border-b-2 border-race pb-0.5 text-sm font-bold">{t('all')}<Arrow /></Link>}
    </div>
  );
  const fl = { title: t('finder.title'), brand: t('finder.brand'), model: t('finder.model'), year: t('finder.year'), pickBrand: t('finder.pickBrand'), pickModel: t('finder.pickModel'), pickYear: t('finder.pickYear'), go: t('finder.go') };
  return (
    <>
      <section className="blueprint relative overflow-hidden bg-ink text-white">
        <div className="wrap grid items-center gap-8 py-10 md:grid-cols-[1.1fr_.9fr] md:gap-12 md:py-16">
          <div>
            <p className="mb-4 flex items-center gap-3 font-mono text-xs tracking-widest text-[#FF5A70]" style={{ direction: 'ltr' }}><span className="h-0.5 w-7 bg-[#FF5A70]" />{t('hero.kicker')}</p>
            <h1 className="text-[2.6rem] leading-[1.05] md:text-6xl">{t('hero.t1')}<br /><span className="text-[#FF2A44]">{t('hero.t2')}</span></h1>
            <p className="my-5 max-w-[46ch] text-lg text-white/75">{t('hero.sub')}</p>
            <div className="max-w-xl"><Finder makers={makers} labels={fl} dark initial={garage ? { maker: garage.model.makerSlug, model: garage.model.slug, year: garage.year } : undefined} /></div>
          </div>
          <div className="hidden md:block"><HeroArt label={t('hero.art')} /></div>
        </div>
      </section>

      <section className="border-b border-line bg-white">
        <form action="/search" className="wrap flex flex-col gap-3 py-5 md:flex-row md:items-center md:gap-6">
          <div className="md:w-56"><h2 className="text-xl">{t('oemq.title')}</h2><p className="text-xs text-mute">{t('oemq.hint')}</p></div>
          <label htmlFor="oemq" className="sr-only">{t('oemq.title')}</label>
          <input id="oemq" name="q" className="field flex-1 !border-ink font-mono" placeholder={t('oemq.ph')} style={{ direction: 'ltr' }} />
          <button className="btn md:w-40">{t('search.go')}</button>
        </form>
      </section>

      <section className="wrap py-12">
        {head(t('brands.title'))}
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          {makers.map(m => (
            <Link key={m.slug} href={`/shop?maker=${m.slug}`} className="group relative flex min-h-[170px] flex-col justify-between overflow-hidden rounded bg-ink p-4 text-white transition-transform hover:-translate-y-0.5 md:min-h-[210px] md:p-5">
              <span className="absolute -end-6 -top-6 h-28 w-28 rotate-45 bg-race transition-transform group-hover:scale-110" aria-hidden="true" />
              <span className="relative font-display text-[1.65rem] font-extrabold uppercase leading-none sm:text-4xl md:text-5xl" style={{ direction: 'ltr' }}>{m.name}</span>
              <span className="relative flex items-center justify-between text-sm text-white/70"><span>{m.models.length} {t('brands.models')}</span><Arrow className="text-[#FF2A44]" /></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="wrap pb-12">
        {head(t('cats.title'))}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {cats.map(c => (
            <Link key={c.slug} href={`/category/${c.slug}`} className="flex flex-col gap-3 rounded border border-line bg-white p-4 transition-colors hover:border-ink">
              <CatIcon slug={c.slug} className="h-11 w-11" />
              <span className="text-[15px] font-bold leading-tight">{c.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {best.length > 0 && <section className="wrap pb-12">{head(t('best.title'), '/shop')}{grid(best)}</section>}

      {offers.length > 0 && (
        <section className="bg-ink py-12 text-white">
          <div className="wrap">
            <div className="mb-5 flex items-center gap-3"><span className="rounded-sm bg-race px-2 py-1 font-mono text-xs font-bold">SALE</span><h2 className="text-3xl md:text-4xl">{t('offers.title')}</h2></div>
            <div className="grid grid-cols-2 gap-3 text-ink md:grid-cols-4 md:gap-4">
              {offers.map(p => <ProductCard key={p.id} p={p} t={t} fit={fitness(p, garage)} garageName={garage?.model.name} />)}
            </div>
          </div>
        </section>
      )}

      {kits.length > 0 && <section className="wrap py-12">{head(t('kits.title'), '/category/kits')}{grid(kits)}</section>}

      <section className="wrap pb-12">
        <div className="grid overflow-hidden rounded bg-white md:grid-cols-2">
          <div className="tilegrid grid place-items-center bg-[#E9EBE7] p-10"><CatIcon slug="engine" className="h-40 w-40" /></div>
          <div className="p-6 md:p-10">
            <h2 className="mb-3 text-3xl md:text-4xl">{t('oem.title')}</h2>
            <p className="mb-5 text-mute">{t('oem.body')}</p>
            <ul className="grid gap-3">
              {['oem.p1', 'oem.p2', 'oem.p3'].map(k => <li key={k} className="flex items-center gap-3 font-bold"><span className="h-0.5 w-5 bg-race" />{t(k)}</li>)}
            </ul>
          </div>
        </div>
      </section>

      {s.whatsapp && (
        <section className="wrap pb-12">
          <div className="flex flex-col items-start justify-between gap-4 rounded bg-race p-6 text-white md:flex-row md:items-center md:p-8">
            <div><h2 className="text-2xl md:text-3xl">{t('wa.title')}</h2><p className="mt-1 text-white/85">{t('wa.body')}</p></div>
            <a href={`https://wa.me/${s.whatsapp}`} className="btn !border-white !bg-white !text-ink hover:!bg-paper">{t('wa.btn')}</a>
          </div>
        </section>
      )}

      <section className="wrap pb-4">
        <div className="flex flex-col gap-1 border-y-2 border-ink py-5 md:flex-row md:items-center md:justify-between">
          <h2 className="text-2xl">{t('ship.title')}</h2>
          <p className="text-mute">{t('ship.body', { n: money(Number(s.free_over)) })}</p>
        </div>
      </section>
    </>
  );
}
