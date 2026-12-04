'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

export type Hotspot = { id: number; label: string; position: string; normal: string; cat: string | null };
export type ColorOpt = { id: number; label: string; hex: string; material: string };
type Part = { id: number; name: string; price: number; stock: number; image: string | null };
type L = { hint: string; parts: string; credit: string; color: string; loading: string; reset: string; none: string; err: string; views: string; front: string; side: string; rear: string; top: string };

const VIEWS: [keyof L, string][] = [['front', '0deg 80deg auto'], ['side', '90deg 80deg auto'], ['rear', '180deg 80deg auto'], ['top', '0deg 15deg auto']];

/** Real interactive 3D (WebGL via Google's <model-viewer>). Rendered only when a licensed .glb exists. */
export default function Viewer3D({ src, title, license, maker, model, hotspots, colors, labels }: {
  src: string; title: string; license: string; maker: string; model: string; hotspots: Hotspot[]; colors: ColorOpt[]; labels: L;
}) {
  const ref = useRef<any>(null);
  const box = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [state, setState] = useState<'idle' | 'loading' | 'ok' | 'err'>('idle');
  const [active, setActive] = useState<Hotspot | null>(null);
  const [parts, setParts] = useState<Part[] | null>(null);

  // load the 3D engine + the model only when the viewer scrolls into view
  useEffect(() => {
    const el = box.current; if (!el) return;
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { setReady(true); io.disconnect(); } }, { rootMargin: '200px' });
    io.observe(el); return () => io.disconnect();
  }, []);
  useEffect(() => { if (ready) { setState('loading'); import('@google/model-viewer').catch(() => setState('err')); } }, [ready]);
  useEffect(() => {
    const mv = ref.current; if (!mv) return;
    const ok = () => setState('ok'), bad = () => setState('err');
    mv.addEventListener('load', ok); mv.addEventListener('error', bad);
    return () => { mv.removeEventListener('load', ok); mv.removeEventListener('error', bad); };
  }, [ready]);
  useEffect(() => {
    if (!active?.cat) { setParts(null); return; }
    let live = true; setParts(null);
    fetch(`/api/parts?maker=${maker}&model=${model}&cat=${active.cat}`).then(r => r.json()).then(d => live && setParts(d.products)).catch(() => live && setParts([]));
    return () => { live = false; };
  }, [active, maker, model]);

  const setView = (orbit: string) => { if (ref.current) ref.current.cameraOrbit = orbit; };
  const paint = (c: ColorOpt) => {
    const mv = ref.current; if (!mv?.model) return;
    const m = mv.model.materials.find((x: any) => x.name === c.material); if (!m) return;
    const h = c.hex.replace('#', ''); const rgb = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
    m.pbrMetallicRoughness.setBaseColorFactor([...rgb, 1]);
  };
  return (
    <section aria-label={title} className="rounded border-2 border-ink bg-white">
      <div ref={box} className="relative aspect-[4/3] max-h-[70vh] w-full bg-[#EDEDEA] md:aspect-[16/9]">
        {ready && (
          <model-viewer ref={ref} src={src} alt={title} camera-controls touch-action="pan-y" auto-rotate auto-rotate-delay="4000" interaction-prompt="auto" shadow-intensity="0.8" exposure="1"
            camera-orbit="30deg 78deg auto" loading="lazy" reveal="auto" style={{ width: '100%', height: '100%', ['--poster-color' as any]: 'transparent' }}>
            {hotspots.map(h => (
              <button key={h.id} slot={`hotspot-${h.id}`} data-position={h.position} data-normal={h.normal} onClick={() => setActive(h)} aria-label={h.label} aria-pressed={active?.id === h.id}
                className={`grid h-7 w-7 place-items-center rounded-full border-2 border-white text-xs font-bold text-white shadow ${active?.id === h.id ? 'bg-race' : 'bg-ink'}`}>+</button>
            ))}
          </model-viewer>
        )}
        {state !== 'ok' && <div className="pointer-events-none absolute inset-0 grid place-items-center text-sm font-bold text-mute" aria-live="polite">{state === 'err' ? labels.err : labels.loading}</div>}
      </div>
      <div className="grid gap-4 p-4">
        <p className="text-sm text-mute">{labels.hint}</p>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label={labels.views}>
          {VIEWS.map(([k, o]) => <button key={k} type="button" onClick={() => setView(o)} className="rounded border border-ink px-3 py-1.5 text-sm font-bold hover:bg-ink hover:text-white">{labels[k]}</button>)}
          <button type="button" onClick={() => { setView('30deg 78deg auto'); setActive(null); if (ref.current) ref.current.fieldOfView = 'auto'; }} className="rounded border border-line px-3 py-1.5 text-sm">{labels.reset}</button>
        </div>
        {colors.length > 0 && (
          <div className="flex flex-wrap items-center gap-2"><span className="text-sm font-bold">{labels.color}:</span>
            {colors.map(c => <button key={c.id} type="button" onClick={() => paint(c)} aria-label={c.label} title={c.label} className="h-9 w-9 rounded-full border-2 border-line ring-offset-2 hover:border-ink focus-visible:ring-2" style={{ background: c.hex }} />)}</div>
        )}
        {hotspots.length > 0 && (
          <div className="flex flex-wrap gap-2">{hotspots.map(h => <button key={h.id} type="button" onClick={() => { setActive(h); if (ref.current) ref.current.cameraTarget = h.position.split(' ').map(v => parseFloat(v) + 'm').join(' '); }} aria-pressed={active?.id === h.id}
            className={`rounded-full border-2 px-3 py-1 text-sm font-bold ${active?.id === h.id ? 'border-race bg-race text-white' : 'border-ink'}`}>{h.label}</button>)}</div>
        )}
        {active && (
          <div className="rounded border border-line bg-paper p-3" aria-live="polite">
            <h3 className="mb-2 text-lg">{labels.parts}: {active.label}</h3>
            {parts === null && <p className="text-sm text-mute">…</p>}
            {parts && !parts.length && <p className="text-sm text-mute">{labels.none}</p>}
            {parts && parts.length > 0 && <ul className="grid gap-2 sm:grid-cols-2">{parts.map(p => (
              <li key={p.id}><Link href={`/product/${p.id}`} className="flex items-center gap-3 rounded border border-line bg-white p-2 hover:border-ink">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {p.image ? <img src={p.image} alt="" className="h-12 w-12 object-contain" /> : <span className="h-12 w-12 bg-[#EDEDEA]" />}
                <span className="min-w-0 flex-1 truncate text-sm font-bold">{p.name}</span><b className="text-sm">₪{p.price}</b></Link></li>))}</ul>}
          </div>
        )}
        <p className="text-xs text-mute">{labels.credit}: {license}</p>
      </div>
    </section>
  );
}
