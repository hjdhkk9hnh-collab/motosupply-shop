'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCart } from './CartProvider';

export function CartButton({ label }: { label: string }) {
  const { count } = useCart();
  return (
    <Link href="/cart" aria-label={`${label} (${count})`} className="relative grid h-11 w-11 shrink-0 place-items-center rounded border border-line bg-white hover:border-ink">
      <svg viewBox="0 0 24 24" className="h-[22px] w-[22px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 4h2.5l2 11h10l2-8H7" /><circle cx="9" cy="19.5" r="1.3" /><circle cx="17" cy="19.5" r="1.3" /></svg>
      {count > 0 && <span className="absolute -end-1.5 -top-1.5 min-w-5 rounded-full bg-race px-1 text-center font-mono text-[11px] leading-5 text-white">{count}</span>}
    </Link>
  );
}
export function LangSwitch({ current }: { current: string }) {
  const router = useRouter();
  const set = async (lang: string) => { await fetch('/api/lang', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ lang }) }); router.refresh(); };
  return (
    <div className="flex h-11 items-center rounded border border-line bg-white text-sm font-bold" role="group" aria-label="Language">
      {[['he', 'עב'], ['en', 'EN'], ['ar', 'عر']].map(([k, v]) => (
        <button key={k} onClick={() => set(k)} aria-pressed={current === k} className={`h-full px-2.5 ${current === k ? 'bg-ink text-white' : 'hover:bg-paper'}`}>{v}</button>
      ))}
    </div>
  );
}
type Mk = { slug: string; name: string; models: { slug: string; name: string }[] };
export function MobileNav({ locale, makers, cats, labels }: { locale: string; makers: Mk[]; cats: { slug: string; name: string; count: number }[]; labels: Record<string, string> }) {
  const [open, setOpen] = useState(false);
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : ''; return () => { document.body.style.overflow = ''; }; }, [open]);
  const close = () => setOpen(false);
  const L = ({ href, children }: { href: string; children: React.ReactNode }) => <Link href={href} onClick={close} className="block border-b border-line py-3 font-bold">{children}</Link>;
  return (
    <div className="md:hidden">
      <button onClick={() => setOpen(true)} aria-label={labels.menu} aria-expanded={open} className="grid h-11 w-11 place-items-center rounded border border-line bg-white">
        <svg viewBox="0 0 24 24" className="h-[22px] w-[22px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
      </button>
      {open && (
        <div className="fixed inset-0 z-[70] flex" role="dialog" aria-modal="true" aria-label={labels.menu}>
          <div className="h-full w-[88%] max-w-sm overflow-auto bg-white p-5 shadow-2xl">
            <div className="mb-3 flex items-center justify-between"><strong className="text-xl">{labels.menu}</strong><button onClick={close} aria-label={labels.close} className="h-10 w-10 text-2xl">✕</button></div>
            <div className="mb-2"><LangSwitch current={locale} /></div>
            <L href="/shop">{labels.shop}</L><L href="/kits">{labels.kits}</L><L href="/plastic">{labels.plastic}</L><L href="/shop?flag=offers">{labels.offers}</L><L href="/track">{labels.track}</L>
            <h3 className="mb-1 mt-5 text-sm text-mute">{labels.brands}</h3>
            {makers.map(m => (
              <details key={m.slug} className="border-b border-line">
                <summary className="cursor-pointer py-3 font-bold"><span className="ltr">{m.name}</span></summary>
                <div className="pb-3">
                  <Link href={`/brand/${m.slug}`} onClick={close} className="block py-1.5 text-[15px] font-bold text-race">{labels.all} {m.name}</Link>
                  <div className="grid grid-cols-2 gap-x-3">{m.models.map(mo => <Link key={mo.slug} href={`/brand/${m.slug}?model=${mo.slug}`} onClick={close} className="py-1.5 text-[15px]"><span className="ltr">{mo.name}</span></Link>)}</div>
                </div>
              </details>
            ))}
            <h3 className="mb-1 mt-5 text-sm text-mute">{labels.cats}</h3>
            {cats.filter(c => c.count > 0).map(c => <Link key={c.slug} href={`/shop?cat=${c.slug}`} onClick={close} className="block border-b border-line py-2.5">{c.name}</Link>)}
          </div>
          <button className="h-full flex-1 bg-ink/60" onClick={close} aria-label={labels.close} />
        </div>
      )}
    </div>
  );
}
