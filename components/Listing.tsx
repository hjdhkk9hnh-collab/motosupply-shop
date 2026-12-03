import Link from 'next/link';
import type { P, Garage, Cat } from '@/lib/catalog';
import { fitness } from '@/lib/catalog';
import ProductCard from './ProductCard';

type T = (k: string, v?: Record<string, string | number>) => string;
/** Server-rendered list with a plain GET filter form (works without JS, good for SEO). */
export default function Listing({ title, products, garage, t, cats, sp, action, hidden = {} }: {
  title: string; products: P[]; garage: Garage | null; t: T; cats?: Cat[]; sp: Record<string, string | undefined>; action: string; hidden?: Record<string, string>;
}) {
  return (
    <div className="wrap py-8">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-3xl md:text-5xl">{title}</h1>
        <span className="font-mono text-sm text-mute">{products.length} {t('f.items')}</span>
      </div>
      <form action={action} className="mb-6 grid gap-3 rounded border border-line bg-white p-3 sm:grid-cols-[1fr_1fr_auto_auto] sm:items-end">
        {Object.entries(hidden).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
        {cats ? (
          <div><label htmlFor="cat" className="mb-1 block text-xs font-bold">{t('f.cat')}</label>
            <select id="cat" name="cat" defaultValue={sp.cat || ''} className="field !min-h-[42px]"><option value="">{t('f.allCats')}</option>{cats.map(c => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select></div>
        ) : <span />}
        <div><label htmlFor="sort" className="mb-1 block text-xs font-bold">{t('f.sort')}</label>
          <select id="sort" name="sort" defaultValue={sp.sort || 'pop'} className="field !min-h-[42px]"><option value="pop">{t('f.sortPop')}</option><option value="low">{t('f.low')}</option><option value="high">{t('f.high')}</option></select></div>
        <label className="flex min-h-[42px] items-center gap-2 text-sm font-bold"><input type="checkbox" name="stock" value="1" defaultChecked={sp.stock === '1'} className="h-5 w-5 accent-[#D6001C]" />{t('f.stock')}</label>
        <button className="btn !min-h-[42px]">{t('f.apply')}</button>
      </form>
      {products.length ? (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4">
          {products.map(p => <ProductCard key={p.id} p={p} t={t} fit={fitness(p, garage)} garageName={garage?.model.name} />)}
        </div>
      ) : <p className="py-16 text-center text-mute">{t('p.none')}</p>}
      {sp.garageHint === '1' && <Link href="/garage">{t('fit.pick')}</Link>}
    </div>
  );
}
