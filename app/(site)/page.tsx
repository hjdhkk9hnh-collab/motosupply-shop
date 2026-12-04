import Link from 'next/link';
import { getT } from '@/lib/i18n';
import { getNav, getCategories, listProducts, listKits, countProducts } from '@/lib/catalog';
import { getSettings, money } from '@/lib/settings';
import { query } from '@/lib/db';
import { Grid } from '@/components/ProductCard';
import { CatIcon, Arrow } from '@/components/icons';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const { t, locale } = await getT();
  const [makers, cats, s, total, banner] = await Promise.all([getNav(), getCategories(locale), getSettings(), countProducts(), query(`SELECT id FROM images WHERE owner = 'banner' ORDER BY pos, id DESC LIMIT 1`)]);
  const [maint, plastic, best, fresh, offers] = total ? await Promise.all([
    listKits({ l: locale, type: 'maintenance', featured: true, limit: 4 }), listKits({ l: locale, type: 'plastic', featured: true, limit: 4 }),
    listProducts({ l: locale, flag: 'best', limit: 4 }), listProducts({ l: locale, flag: 'new', limit: 4 }), listProducts({ l: locale, flag: 'offers', limit: 4 })
  ]) : [[], [], [], [], []];
  const head = (title: string, href?: string) => (
    <div className="mb-5 flex items-end justify-between gap-4">
      <h2 className="text-3xl md:text-4xl">{title}</h2>
      {href && <Link href={href} className="inline-flex items-center gap-2 border-b-2 border-race pb-0.5 text-sm font-bold">{t('h.all')}<Arrow /></Link>}
    </div>
  );
  const sec = (title: string, href: string, node: React.ReactNode, n: number) => n > 0 && <section className="wrap mt-14">{head(title, href)}{node}</section>;
  const bannerSrc = banner[0] ? `/img/${banner[0].id}` : null;
  return (
    <>
      <section className="relative isolate overflow-hidden bg-ink text-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {bannerSrc && <img src={bannerSrc} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-55" fetchPriority="high" />}
        {!bannerSrc && <div className="blueprint absolute inset-0 -z-10 opacity-60" />}
        <div className="absolute inset-y-0 start-0 -z-10 w-2 bg-race" />
        <div className="wrap py-16 md:py-28">
          <p className="mb-3 font-mono text-sm tracking-[0.3em] text-race">{t('hero.kicker')}</p>
          <h1 className="max-w-3xl text-4xl leading-[1.05] sm:text-5xl md:text-7xl">{t('hero.t1')}<br />{t('hero.t2')}</h1>
          <p className="mt-5 max-w-xl text-lg text-white/80">{t('hero.sub')}</p>
          <div className="mt-8 flex flex-wrap gap-3"><Link href="/shop" className="btn btn-red">{t('hero.cta')}<Arrow /></Link><Link href="/kits" className="btn border-white bg-transparent hover:bg-white hover:text-ink">{t('nav.kits')}</Link></div>
        </div>
      </section>

      <section className="wrap mt-12">
        {head(t('h.brands'))}
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          {makers.map(m => (
            <Link key={m.slug} href={`/brand/${m.slug}`} className="group flex min-h-[150px] flex-col justify-between rounded border-2 border-ink bg-white p-4 transition-colors hover:bg-ink hover:text-white md:min-h-[190px]">
              <span className="font-display text-3xl font-extrabold uppercase md:text-4xl" style={{ direction: 'ltr' }}>{m.name}</span>
              <span className="flex items-end justify-between gap-2 text-xs text-mute group-hover:text-white/70"><span className="ltr">{m.models.map(x => x.name).slice(0, 3).join(' · ')}</span><Arrow className="text-race" /></span>
            </Link>
          ))}
        </div>
      </section>

      {!total && (
        <section className="wrap mt-12"><div className="rounded border-2 border-dashed border-line bg-white p-8 text-center md:p-14">
          <h2 className="text-3xl">{t('empty.title')}</h2><p className="mx-auto mt-3 max-w-lg text-mute">{t('empty.body')}</p>
          {s.whatsapp && <a href={`https://wa.me/${s.whatsapp}`} className="btn btn-red mt-6">WhatsApp</a>}
        </div></section>
      )}

      {cats.some(c => c.count > 0) && (
        <section className="wrap mt-14">
          {head(t('h.cats'), '/shop')}
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-6">
            {cats.filter(c => c.count > 0).map(c => (
              <Link key={c.slug} href={c.slug === 'maintenance-kits' ? '/kits' : c.slug === 'plastic-kits' ? '/plastic' : `/shop?cat=${c.slug}`} className="group flex flex-col items-center gap-3 rounded border border-line bg-white p-4 text-center transition-colors hover:border-ink">
                <CatIcon slug={c.slug} className="h-12 w-12 text-ink group-hover:text-race" /><span className="text-sm font-bold">{c.name}</span><span className="font-mono text-xs text-mute">{c.count}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {sec(t('h.kits'), '/kits', <Grid kits={maint} />, maint.length)}
      {sec(t('h.plastic'), '/plastic', <Grid kits={plastic} />, plastic.length)}
      {sec(t('h.best'), '/shop?sort=best', <Grid products={best} />, best.length)}
      {sec(t('h.new'), '/shop?sort=new', <Grid products={fresh} />, fresh.length)}
      {sec(t('h.offers'), '/shop?flag=offers', <Grid products={offers} />, offers.length)}

      <section className="wrap mt-16 grid gap-4 md:grid-cols-3">
        {[['info.ship', 'info.shipB'], ['info.support', 'info.supportB'], ['info.pay', 'info.payB']].map(([a, b]) => (
          <div key={a} className="rounded border-s-4 border-race bg-white p-5"><h3 className="mb-1 text-xl">{t(a)}</h3><p className="text-sm text-mute">{t(b, { n: money(Number(s.free_over)) })}</p></div>
        ))}
      </section>
    </>
  );
}
