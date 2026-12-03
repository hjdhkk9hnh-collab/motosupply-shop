import Link from 'next/link';
import type { P, Fitness } from '@/lib/catalog';
import { money } from '@/lib/settings';
import PartThumb from './PartThumb';
import AddToCart from './AddToCart';

export default function ProductCard({ p, fit, t, garageName }: { p: P; fit: Fitness | null; t: (k: string, v?: Record<string, string | number>) => string; garageName?: string }) {
  const sale = p.oldPrice && p.oldPrice > p.price;
  return (
    <article className="group flex flex-col rounded border border-line bg-white transition-colors hover:border-ink">
      <Link href={`/product/${p.id}`} className="relative block" aria-label={p.name}>
        <PartThumb slug={p.catSlug} image={p.image} alt={p.name} oem={p.oem} />
        <span className="absolute start-2 top-2 flex flex-col items-start gap-1">
          {fit === 'fits' && <span className="rounded-sm bg-ok px-2 py-0.5 text-[11px] font-bold text-white">{t('fit.badge', { m: garageName || '' })}</span>}
          {fit === 'nofit' && <span className="rounded-sm bg-race px-2 py-0.5 text-[11px] font-bold text-white">≠ {garageName}</span>}
          {sale && <span className="rounded-sm bg-race px-2 py-0.5 text-[11px] font-bold text-white">{t('p.sale')}</span>}
          {p.condition === 'aftermarket' && <span className="rounded-sm bg-warn px-2 py-0.5 text-[11px] font-bold text-white">{t('p.afterBadge')}</span>}
          {p.demo && <span className="rounded-sm bg-ink/80 px-2 py-0.5 text-[11px] font-bold text-white">{t('p.demoBadge')}</span>}
        </span>
      </Link>
      <div className="flex flex-1 flex-col gap-1.5 p-3">
        <div className="flex items-center justify-between gap-2 text-mute">
          <span className="text-xs font-bold uppercase tracking-wide">{p.maker}</span>
          <span className="plate">{p.oem}</span>
        </div>
        <h3 className="text-[15px] font-bold leading-snug"><Link href={`/product/${p.id}`} className="hover:text-race">{p.name}</Link></h3>
        <div className="mt-auto flex items-baseline gap-2 pt-1">
          <span className="text-lg font-extrabold">{money(p.price)}</span>
          {sale && <span className="text-sm text-mute line-through">{money(p.oldPrice!)}</span>}
        </div>
        <p className={`text-xs font-bold ${p.stock <= 0 ? 'text-race' : p.stock <= 3 ? 'text-warn' : 'text-ok'}`}>
          {p.stock <= 0 ? t('p.out') : p.stock <= 3 ? t('p.low', { n: p.stock }) : t('p.in')}
        </p>
        <div className="pt-1"><AddToCart id={p.id} stock={p.stock} label={t('p.add')} soldOut={t('p.out')} qtyLabel={t('p.qty')} addedLabel={t('p.added')} compact /></div>
      </div>
    </article>
  );
}
