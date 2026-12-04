'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useCart } from './CartProvider';
import Thumb from './Thumb';
import { Arrow } from './icons';

export type Priced = { lines: { id: number; kind: 'product' | 'kit'; sku: string; oem: string; name: string; qty: number; unit: number; stock: number; ok: boolean; maker: string; image: string | null; href: string }[]; subtotal: number; discount: number; shipping: number; total: number; couponOk: boolean | null; shipLeft: number; unavailable: boolean };
export const fmt = (n: number) => '₪' + n.toLocaleString('en-US', { maximumFractionDigits: 2 });

export function usePricing(coupon: string, delivery: 'courier' | 'pickup') {
  const { lines, ready } = useCart();
  const [priced, setPriced] = useState<Priced | null>(null);
  const key = JSON.stringify(lines);
  useEffect(() => {
    if (!ready) return;
    const ctl = new AbortController();
    fetch('/api/cart', { method: 'POST', headers: { 'content-type': 'application/json' }, signal: ctl.signal, body: JSON.stringify({ items: lines, coupon, delivery }) })
      .then(r => r.json()).then(setPriced).catch(() => {});
    return () => ctl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, coupon, delivery, ready]);
  return { priced, ready };
}
export const useCoupon = () => {
  const [c, setC] = useState('');
  useEffect(() => { try { setC(localStorage.getItem('ms_coupon') || ''); } catch {} }, []);
  const save = (v: string) => { setC(v); try { localStorage.setItem('ms_coupon', v); } catch {} };
  return [c, save] as const;
};

export function Summary({ priced, t }: { priced: Priced; t: Record<string, string> }) {
  const row = (k: string, v: string, cls = '') => <div className={`flex justify-between py-1.5 ${cls}`}><span>{k}</span><span>{v}</span></div>;
  return (
    <div className="text-sm">
      {row(t.sub, fmt(priced.subtotal))}
      {priced.discount > 0 && row(t.disc, `−${fmt(priced.discount)}`, 'text-ok font-bold')}
      {row(t.ship, priced.shipping ? fmt(priced.shipping) : t.free)}
      {row(t.total, fmt(priced.total), 'mt-2 border-t-2 border-ink pt-3 text-xl font-extrabold')}
    </div>
  );
}

export default function CartView({ t }: { t: Record<string, string> }) {
  const { set, remove } = useCart();
  const [coupon, setCoupon] = useCoupon();
  const [input, setInput] = useState('');
  useEffect(() => setInput(coupon), [coupon]);
  const { priced, ready } = usePricing(coupon, 'courier');
  if (!ready || !priced) return <div className="wrap py-16 text-center text-mute">…</div>;
  if (!priced.lines.length) return (
    <div className="wrap py-20 text-center"><h1 className="mb-4 text-3xl">{t.empty}</h1><Link href="/shop" className="btn btn-red">{t.continue}</Link></div>
  );
  return (
    <div className="wrap py-8">
      <h1 className="mb-6 text-3xl md:text-5xl">{t.title}</h1>
      <div className="grid gap-8 md:grid-cols-[1fr_380px]">
        <div>
          <div className="mb-4 rounded border border-line bg-white p-3 text-sm font-bold" role="status">
            {priced.shipLeft > 0 ? t.shipLeft.replace('{n}', fmt(priced.shipLeft)) : t.shipOk}
          </div>
          <ul className="divide-y divide-line rounded border border-line bg-white">
            {priced.lines.map(l => (
              <li key={l.id} className="grid grid-cols-[84px_1fr_auto] gap-3 p-3">
                <Link href={l.href} className="block overflow-hidden rounded border border-line"><Thumb src={l.image} alt={l.name} ratio="aspect-square" noImg="–" /></Link>
                <div className="min-w-0">
                  <Link href={l.href} className="font-bold leading-snug hover:text-race">{l.name}</Link>
                  <p className="text-xs text-mute">{l.kind === 'kit' ? `${t.kit} · ` : ''}<span className="ltr">{l.maker}</span>{l.oem && <> · <span className="ltr font-mono">{l.oem}</span></>}</p>
                  {!l.ok && <p className="text-sm font-bold text-race">{t.unavail}</p>}
                  <div className="mt-2 flex items-center gap-3">
                    <div className="flex h-9 items-center rounded border-2 border-ink">
                      <button className="h-full w-9" aria-label="-" onClick={() => set(l.id, l.qty - 1)}>−</button>
                      <span className="w-8 text-center font-mono" aria-live="polite">{l.qty}</span>
                      <button className="h-full w-9" aria-label="+" onClick={() => set(l.id, l.qty + 1)}>+</button>
                    </div>
                    <button className="text-xs text-mute underline" onClick={() => remove(l.id)}>{t.rm}</button>
                  </div>
                </div>
                <b className="whitespace-nowrap">{fmt(l.unit * l.qty)}</b>
              </li>
            ))}
          </ul>
        </div>
        <aside className="h-fit rounded border border-line bg-white p-4 md:sticky md:top-28">
          <form className="mb-4 flex gap-2" onSubmit={e => { e.preventDefault(); setCoupon(input.trim()); }}>
            <label htmlFor="cp" className="sr-only">{t.coupon}</label>
            <input id="cp" className="field !min-h-[42px] font-mono uppercase" style={{ direction: 'ltr' }} placeholder={t.coupon} value={input} onChange={e => setInput(e.target.value)} />
            <button className="btn !min-h-[42px] px-4">{t.apply}</button>
          </form>
          {priced.couponOk === false && <p className="mb-3 text-sm font-bold text-race">{t.couponBad}</p>}
          {priced.couponOk === true && <p className="mb-3 text-sm font-bold text-ok">{t.couponOk}</p>}
          <Summary priced={priced} t={t} />
          <Link href="/checkout" aria-disabled={priced.unavailable} className={`btn btn-red mt-4 w-full ${priced.unavailable ? 'pointer-events-none opacity-40' : ''}`}>{t.checkout}<Arrow /></Link>
        </aside>
      </div>
    </div>
  );
}
