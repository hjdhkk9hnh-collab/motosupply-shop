'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { yearsFor } from '@/lib/years';
import { Arrow } from './icons';

type M = { id: number; slug: string; name: string; yf: number | null; yt: number | null };
type Mk = { slug: string; name: string; models: M[] };
export default function Finder({ makers, labels, dark = false, initial }: { makers: Mk[]; labels: Record<string, string>; dark?: boolean; initial?: { maker: string; model: string; year: number | null } }) {
  const [mk, setMk] = useState(initial?.maker || '');
  const [mo, setMo] = useState(initial?.model || '');
  const [yr, setYr] = useState(initial?.year ? String(initial.year) : '');
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const maker = makers.find(m => m.slug === mk);
  const model = maker?.models.find(m => m.slug === mo);
  const years = model ? yearsFor(model) : [];
  const sel = 'field disabled:opacity-50';
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!maker || !model) return;
    setBusy(true);
    await fetch('/api/garage', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ modelId: model.id, year: yr ? Number(yr) : null }) });
    router.push(`/bike/${maker.slug}/${model.slug}${yr ? `?year=${yr}` : ''}`);
    router.refresh();
  }
  return (
    <form onSubmit={submit} className={`rounded border-t-4 border-race p-4 md:p-5 ${dark ? 'bg-white text-ink' : 'border border-line bg-white'}`}>
      <h2 className="mb-3 text-xl">{labels.title}</h2>
      <div className="grid gap-3 sm:grid-cols-3">
        <div><label htmlFor="fk" className="mb-1 block text-sm font-bold">{labels.brand}</label>
          <select id="fk" className={sel} value={mk} onChange={e => { setMk(e.target.value); setMo(''); setYr(''); }}>
            <option value="">{labels.pickBrand}</option>{makers.map(m => <option key={m.slug} value={m.slug}>{m.name}</option>)}</select></div>
        <div><label htmlFor="fm" className="mb-1 block text-sm font-bold">{labels.model}</label>
          <select id="fm" className={sel} value={mo} disabled={!maker} onChange={e => { setMo(e.target.value); setYr(''); }}>
            <option value="">{labels.pickModel}</option>{maker?.models.map(m => <option key={m.slug} value={m.slug}>{m.name}</option>)}</select></div>
        <div><label htmlFor="fy" className="mb-1 block text-sm font-bold">{labels.year}</label>
          <select id="fy" className={sel} value={yr} disabled={!model} onChange={e => setYr(e.target.value)}>
            <option value="">{labels.pickYear}</option>{years.map(y => <option key={y} value={y}>{y}</option>)}</select></div>
      </div>
      <button className="btn btn-red mt-4 w-full" disabled={!model || busy} type="submit">{labels.go}<Arrow /></button>
    </form>
  );
}
