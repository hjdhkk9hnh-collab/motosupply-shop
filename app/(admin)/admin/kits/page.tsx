import Link from 'next/link';
import { requireAdmin } from '@/lib/auth';
import { query } from '@/lib/db';
import { money } from '@/lib/settings';
import Flash from '@/components/Flash';
export default async function Kits({ searchParams }: { searchParams: Promise<{ err?: string; ok?: string }> }) {
  await requireAdmin(); const sp = await searchParams;
  const rows = await query(`SELECT k.id, k.type, k.name_he, k.price::float8 AS price, k.active, mf.name AS maker, mo.name AS model, k.year_from, k.year_to,
    (SELECT count(*)::int FROM kit_items WHERE kit_id=k.id) AS n FROM kits k JOIN manufacturers mf ON mf.id=k.manufacturer_id LEFT JOIN models mo ON mo.id=k.model_id ORDER BY k.id DESC`);
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-3xl">ערכות טיפול וערכות פלסטיק</h1><Link href="/admin/kits/new" className="btn btn-red">+ ערכה חדשה</Link></div>
      <Flash sp={sp} />
      {!rows.length && <p className="rounded border border-dashed border-line bg-white p-6 text-center text-mute">אין ערכות. קודם מוסיפים את החלקים כמוצרים, ואז יוצרים ערכה שמאגדת אותם.</p>}
      <ul className="divide-y divide-line rounded border border-line bg-white">{rows.map(k => (
        <li key={k.id}><Link href={`/admin/kits/${k.id}`} className="flex flex-wrap items-center justify-between gap-2 p-3 hover:bg-paper">
          <span><b>{k.name_he}</b> <span className="rounded bg-ink px-1.5 text-xs text-white">{k.type === 'plastic' ? 'פלסטיק' : 'טיפול'}</span>{!k.active && <span className="ms-2 rounded bg-line px-1.5 text-xs">מושבת</span>}<br />
            <span className="text-xs text-mute"><span className="ltr">{k.maker} {k.model}</span> {k.year_from && `${k.year_from}${k.year_to ? '–' + k.year_to : ''}`} · {k.n} חלקים</span></span><b>{money(k.price)}</b></Link></li>))}</ul>
    </div>
  );
}
