'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

type R = { products: { id: number; name: string; oem: string; price: number; maker: string; demo: boolean }[]; models: { name: string; href: string }[] };
export default function SearchBox({ id, ph, go, none, labels, initial = '' }: { id: string; ph: string; go: string; none: string; labels: { parts: string; bikes: string }; initial?: string }) {
  const [q, setQ] = useState(initial);
  const [res, setRes] = useState<R | null>(null);
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLFormElement>(null);
  const router = useRouter();
  useEffect(() => {
    if (q.trim().length < 2) { setRes(null); return; }
    const ctl = new AbortController();
    const h = setTimeout(async () => {
      try { const r = await fetch(`/api/search?q=${encodeURIComponent(q)}`, { signal: ctl.signal }); setRes(await r.json()); setOpen(true); } catch {}
    }, 160);
    return () => { clearTimeout(h); ctl.abort(); };
  }, [q]);
  useEffect(() => {
    const away = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', away); return () => document.removeEventListener('mousedown', away);
  }, []);
  const empty = res && !res.products.length && !res.models.length;
  return (
    <form ref={box} role="search" className="relative w-full" onSubmit={e => { e.preventDefault(); setOpen(false); if (q.trim()) router.push(`/search?q=${encodeURIComponent(q.trim())}`); }}
      onKeyDown={e => { if (e.key === 'Escape') setOpen(false); }}>
      <label htmlFor={id} className="sr-only">{ph}</label>
      <input id={id} type="search" value={q} onChange={e => setQ(e.target.value)} onFocus={() => res && setOpen(true)} placeholder={ph} autoComplete="off" enterKeyHint="search"
        className="field !border-ink pe-12" role="combobox" aria-expanded={open} aria-controls={`${id}-list`} />
      <button type="submit" aria-label={go} className="absolute inset-y-0 end-0 grid w-12 place-items-center">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="6.5" /><path d="M16 16l5 5" /></svg>
      </button>
      {open && res && (
        <div id={`${id}-list`} className="absolute inset-x-0 top-full z-50 mt-1 max-h-[70vh] overflow-auto rounded border-2 border-ink bg-white shadow-xl">
          {empty && <p className="p-4 text-sm text-mute">{none}</p>}
          {res.models.length > 0 && <p className="border-b border-line bg-paper px-3 py-1.5 text-xs font-bold text-mute">{labels.bikes}</p>}
          {res.models.map(m => <Link key={m.href} href={m.href} onClick={() => setOpen(false)} className="block border-b border-line px-3 py-2.5 font-bold hover:bg-paper"><span className="ltr">{m.name}</span></Link>)}
          {res.products.length > 0 && <p className="border-b border-line bg-paper px-3 py-1.5 text-xs font-bold text-mute">{labels.parts}</p>}
          {res.products.map(p => (
            <Link key={p.id} href={`/product/${p.id}`} onClick={() => setOpen(false)} className="flex items-center justify-between gap-3 border-b border-line px-3 py-2.5 last:border-0 hover:bg-paper">
              <span className="min-w-0"><span className="block truncate text-sm font-bold">{p.name}</span><span className="plate text-mute">{p.oem}</span></span>
              <span className="whitespace-nowrap text-sm font-extrabold">₪{p.price}</span>
            </Link>
          ))}
        </div>
      )}
    </form>
  );
}
