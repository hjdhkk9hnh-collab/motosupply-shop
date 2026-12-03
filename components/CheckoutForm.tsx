'use client';
import { useActionState, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useCart } from './CartProvider';
import { Summary, usePricing, useCoupon } from './CartView';
import { submitOrder, type OrderState } from '@/app/(site)/checkout/actions';

export default function CheckoutForm({ t }: { t: Record<string, string> }) {
  const { lines, clear, ready } = useCart();
  const [coupon] = useCoupon();
  const [delivery, setDelivery] = useState<'courier' | 'pickup'>('courier');
  const { priced } = usePricing(coupon, delivery);
  const [state, action, pending] = useActionState<OrderState, FormData>(submitOrder, {});
  const router = useRouter();
  useEffect(() => { if (state.no) { clear(); try { localStorage.removeItem('ms_coupon'); } catch {} router.push(`/order/${state.no}`); } }, [state.no]); // eslint-disable-line
  const err = (k: string) => state.errors?.[k] ? (state.errors[k] === 'phone' ? t.badPhone : t.required) : null;
  const F = ({ id, label, type = 'text', auto, full }: { id: string; label: string; type?: string; auto?: string; full?: boolean }) => (
    <div className={full ? 'sm:col-span-2' : ''}>
      <label htmlFor={id} className="mb-1 block text-sm font-bold">{label}</label>
      <input id={id} name={id} type={type} autoComplete={auto} className={`field ${err(id) ? '!border-race' : ''}`} aria-invalid={!!err(id)} aria-describedby={err(id) ? `${id}-e` : undefined} />
      {err(id) && <p id={`${id}-e`} className="mt-1 text-sm font-bold text-race">{err(id)}</p>}
    </div>
  );
  if (ready && !lines.length && !state.no) return <div className="wrap py-20 text-center"><p className="mb-4 text-xl">{t.empty}</p><Link href="/shop" className="btn btn-red">{t.continue}</Link></div>;
  return (
    <form action={action} className="wrap grid gap-8 py-8 md:grid-cols-[1fr_380px]">
      <input type="hidden" name="items" value={JSON.stringify(lines)} />
      <input type="hidden" name="coupon" value={coupon} />
      <div className="grid gap-6">
        <h1 className="text-3xl md:text-5xl">{t.orderTitle}</h1>
        <p className="-mt-3 text-sm text-mute">{t.guest}</p>
        <section className="grid gap-4 rounded border border-line bg-white p-4 sm:grid-cols-2">
          <F id="name" label={t.name} auto="name" full /><F id="phone" label={t.phone} type="tel" auto="tel" /><F id="email" label={t.email} type="email" auto="email" />
        </section>
        <fieldset className="rounded border border-line bg-white p-4">
          <legend className="px-1 font-extrabold">{t.delivery}</legend>
          {(['courier', 'pickup'] as const).map(d => (
            <label key={d} className="mb-2 flex cursor-pointer items-center gap-3 rounded border-2 border-line p-3 has-[:checked]:border-ink">
              <input type="radio" name="delivery" value={d} checked={delivery === d} onChange={() => setDelivery(d)} className="h-5 w-5 accent-[#D6001C]" /><b>{d === 'courier' ? t.courier : t.pickup}</b>
            </label>
          ))}
          {delivery === 'courier' && <div className="mt-3 grid gap-4 sm:grid-cols-2"><F id="city" label={t.city} auto="address-level2" /><F id="street" label={t.street} auto="street-address" /></div>}
          <div className="mt-4"><label htmlFor="notes" className="mb-1 block text-sm font-bold">{t.notes}</label><textarea id="notes" name="notes" rows={3} className="field" /></div>
        </fieldset>
        <fieldset className="rounded border border-line bg-white p-4">
          <legend className="px-1 font-extrabold">{t.payment}</legend>
          <label className="mb-2 flex items-center gap-3 rounded border-2 border-ink p-3"><input type="radio" name="pay" checked readOnly className="h-5 w-5 accent-[#D6001C]" /><b>{t.cod}</b></label>
          <label className="flex items-center gap-3 rounded border-2 border-line p-3 opacity-50"><input type="radio" disabled className="h-5 w-5" /><b>{t.card}</b></label>
        </fieldset>
      </div>
      <aside className="h-fit rounded border border-line bg-white p-4 md:sticky md:top-28">
        <h2 className="mb-3 text-xl">{t.summary}</h2>
        {priced && priced.lines.length > 0 && (
          <ul className="mb-3 divide-y divide-line text-sm">{priced.lines.map(l => <li key={l.id} className="flex justify-between gap-3 py-2"><span>{l.name} × {l.qty}</span><b>₪{(l.unit * l.qty).toLocaleString('en-US')}</b></li>)}</ul>
        )}
        {priced && <Summary priced={priced} t={t} />}
        {state.error === 'stock' && <p role="alert" className="mt-3 text-sm font-bold text-race">{t.unavail}</p>}
        {state.error === 'server' && <p role="alert" className="mt-3 text-sm font-bold text-race">Error</p>}
        <button className="btn btn-red mt-4 w-full" disabled={pending || !priced || priced.unavailable || !priced.lines.length}>{t.place}</button>
      </aside>
    </form>
  );
}
