import Link from 'next/link';
import { getT } from '@/lib/i18n';
import { money } from '@/lib/settings';
import type { P, K } from '@/lib/catalog';
import AddToCart from './AddToCart';
import Thumb from './Thumb';

export default async function ProductCard({ p, kit, priority = false }: { p?: P; kit?: K; priority?: boolean }) {
  const { t } = await getT();
  const x = p ? { id: p.id, href: `/product/${p.id}`, name: p.name, img: p.images[0], price: p.price, old: p.oldPrice, stock: p.stock, sub: `${p.maker}${p.cat ? ' · ' + p.cat : ''}`, isNew: p.isNew }
    : { id: -kit!.id, href: `/kit/${kit!.id}`, name: kit!.name, img: kit!.images[0], price: kit!.price, old: kit!.oldPrice, stock: kit!.stock, sub: `${kit!.maker}${kit!.modelName ? ' ' + kit!.modelName : ''}${kit!.yf ? ' · ' + kit!.yf + (kit!.yt && kit!.yt !== kit!.yf ? '–' + kit!.yt : '') : ''}`, isNew: false };
  const off = x.old && x.old > x.price ? Math.round((1 - x.price / x.old) * 100) : 0;
  return (
    <article className="group flex flex-col overflow-hidden rounded border border-line bg-white transition-shadow hover:shadow-lg">
      <Link href={x.href} className="relative block" aria-label={x.name}>
        <Thumb src={x.img} alt={x.name} noImg={t('p.noImg')} eager={priority} className="transition-transform duration-500 group-hover:scale-[1.03]" />
        <span className="absolute start-2 top-2 flex flex-col items-start gap-1">
          {off > 0 && <b className="rounded-sm bg-race px-1.5 py-0.5 text-xs text-white">−{off}%</b>}
          {x.isNew && <b className="rounded-sm bg-ink px-1.5 py-0.5 text-xs text-white">{t('p.new')}</b>}
          {kit && <b className="rounded-sm bg-white px-1.5 py-0.5 text-xs ring-1 ring-ink">{kit.type === 'plastic' ? t('k.plastic') : t('k.maint')}</b>}
        </span>
      </Link>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <p className="text-xs text-mute"><span className="ltr">{x.sub}</span></p>
        <Link href={x.href} className="line-clamp-2 min-h-[2.6em] font-bold leading-snug hover:text-race">{x.name}</Link>
        <div className="mt-auto flex items-baseline gap-2 pt-2">
          <b className="text-lg">{money(x.price)}</b>
          {off > 0 && <s className="text-sm text-mute">{money(x.old!)}</s>}
        </div>
        <p className={`text-xs font-bold ${x.stock > 0 ? 'text-ok' : 'text-race'}`}>{x.stock > 0 ? (x.stock <= 3 ? t('p.low', { n: x.stock }) : t('p.in')) : t('p.out')}</p>
        <div className="pt-2"><AddToCart id={x.id} stock={x.stock} label={t('p.add')} soldOut={t('p.out')} qtyLabel={t('p.qty')} addedLabel={t('p.added')} compact /></div>
      </div>
    </article>
  );
}
export async function Grid({ products, kits, empty }: { products?: P[]; kits?: K[]; empty?: string }) {
  const n = (products?.length || 0) + (kits?.length || 0);
  if (!n) return <p className="rounded border border-dashed border-line bg-white p-8 text-center text-mute">{empty}</p>;
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4">
      {kits?.map(k => <ProductCard key={'k' + k.id} kit={k} />)}
      {products?.map((p, i) => <ProductCard key={p.id} p={p} priority={i < 4} />)}
    </div>
  );
}
