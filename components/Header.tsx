import Link from 'next/link';
import { getT } from '@/lib/i18n';
import { getNav, getCategories, getGarage } from '@/lib/catalog';
import { getSettings } from '@/lib/settings';
import SearchBox from './SearchBox';
import { CartButton, LangSwitch, MobileNav } from './Nav';

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" aria-label="MotoSupply" className={`flex shrink-0 items-center gap-2 font-display text-[1.7rem] font-extrabold leading-none tracking-wide ${light ? 'text-white' : 'text-ink'}`} style={{ direction: 'ltr' }}>
      <svg viewBox="0 0 30 30" className="h-[30px] w-[30px]" aria-hidden="true"><rect width="30" height="30" fill={light ? '#fff' : '#0B0C0E'} /><path d="M6 23V8l9 9 9-9v15" fill="none" stroke={light ? '#0B0C0E' : '#fff'} strokeWidth="2.6" /><path d="M21 0h9v9z" fill="#D6001C" /></svg>
      <span>MOTO<b className="text-race">SUPPLY</b></span>
    </Link>
  );
}
export default async function Header() {
  const { t, locale } = await getT();
  const [s, makers, cats, garage] = await Promise.all([getSettings(), getNav(), getCategories(locale), getGarage()]);
  const ann = s[`ann_${locale}` as 'ann_he'] || t('ann.default');
  const sb = { ph: t('search.ph'), go: t('search.go'), none: t('search.none'), labels: { parts: t('search.parts'), bikes: t('search.bikes') } };
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-[100] focus:bg-white focus:p-3">{t('skip')}</a>
      {s.demo_banner === '1' && <div className="bg-race px-3 py-1.5 text-center text-xs font-bold text-white">{t('demo')}</div>}
      <div className="bg-ink py-2 text-center text-xs text-white/90"><span className="wrap block">{ann}</span></div>
      <header className="sticky top-0 z-40 border-b border-line bg-white">
        <div className="wrap flex items-center gap-2.5 py-3">
          <MobileNav locale={locale} makers={makers} cats={cats} labels={{ menu: t('nav.menu'), close: t('nav.close'), bikes: t('nav.bikes'), cats: t('nav.cats'), shop: t('nav.shop'), track: t('nav.track'), garage: t('nav.garage') }} />
          <Logo />
          <div className="mx-4 hidden max-w-xl flex-1 md:block"><SearchBox id="q-d" {...sb} /></div>
          <div className="flex-1 md:hidden" />
          <div className="hidden md:block"><LangSwitch current={locale} /></div>
          <Link href="/garage" className="hidden h-11 items-center gap-2 rounded border border-line bg-white px-3 text-sm font-bold hover:border-ink lg:flex">
            {garage ? <><i className="h-2 w-2 rounded-full bg-ok" /><span className="ltr">{garage.model.maker} {garage.model.name}</span></> : t('nav.garage')}
          </Link>
          <Link href="/track" aria-label={t('nav.track')} className="hidden h-11 items-center rounded border border-line bg-white px-3 text-sm font-bold hover:border-ink md:flex">{t('nav.track')}</Link>
          <CartButton label={t('nav.cart')} />
        </div>
        <div className="wrap pb-3 md:hidden"><SearchBox id="q-m" {...sb} /></div>
        <nav className="hidden border-t border-line md:block" aria-label="Main">
          <div className="wrap flex items-stretch gap-1">
            <div className="group relative">
              <button className="flex h-12 items-center gap-1.5 border-b-2 border-transparent px-3 font-bold group-hover:border-race group-focus-within:border-race">{t('nav.bikes')}<svg viewBox="0 0 12 12" className="h-3 w-3"><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg></button>
              <div className="invisible absolute start-0 top-full z-50 grid w-[min(860px,92vw)] grid-cols-4 gap-6 border-2 border-ink bg-white p-6 opacity-0 shadow-xl transition-opacity group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                {makers.map(m => (
                  <div key={m.slug}>
                    <Link href={`/shop?maker=${m.slug}`} className="mb-2 block border-b-2 border-ink pb-1.5 font-display text-lg font-extrabold uppercase" style={{ direction: 'ltr' }}>{m.name}</Link>
                    {m.models.map(mo => <Link key={mo.slug} href={`/bike/${m.slug}/${mo.slug}`} className="flex justify-between py-1 text-sm hover:text-race"><span className="ltr">{mo.name}</span><span className="font-mono text-xs text-mute">{mo.count}</span></Link>)}
                  </div>
                ))}
              </div>
            </div>
            {cats.slice(0, 6).map(c => <Link key={c.slug} href={`/category/${c.slug}`} className="flex h-12 items-center border-b-2 border-transparent px-3 text-sm font-medium hover:border-race">{c.name}</Link>)}
            <span className="flex-1" />
            <Link href="/shop" className="flex h-12 items-center border-b-2 border-transparent px-3 text-sm font-bold hover:border-race">{t('nav.shop')}</Link>
          </div>
        </nav>
      </header>
    </>
  );
}
