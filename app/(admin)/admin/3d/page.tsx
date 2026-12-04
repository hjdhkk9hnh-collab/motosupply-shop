import Link from 'next/link';
import { requireAdmin } from '@/lib/auth';
import { query } from '@/lib/db';
export default async function ThreeD() {
  await requireAdmin();
  const rows = await query(`SELECT mo.id, mo.name, mf.name AS mk, d.id AS d, d.active, d.license FROM models mo JOIN manufacturers mf ON mf.id=mo.manufacturer_id LEFT JOIN models3d d ON d.model_id=mo.id ORDER BY mf.sort, mo.name`);
  return (
    <div className="grid gap-4"><h1 className="text-3xl">מודלים תלת־ממדיים</h1>
      <p className="rounded border border-line bg-white p-4 text-sm leading-relaxed">האתר <b>לא כולל</b> מודלים. כדי להציג מציג תלת־ממד לדגם, צריך קובץ <b>GLB</b> שיש לכם רישיון להשתמש בו, התואם לדור האמיתי של האופנוע. עד שיועלה קובץ, המציג לא מופיע באתר. אין שימוש בתמונות כתחליף.</p>
      <ul className="divide-y divide-line rounded border border-line bg-white">{rows.map(r => (
        <li key={r.id}><Link href={`/admin/3d/${r.id}`} className="flex items-center justify-between p-3 hover:bg-paper"><b className="ltr">{r.mk} {r.name}</b>
          <span className={`text-sm font-bold ${r.d && r.active ? 'text-ok' : 'text-mute'}`}>{r.d ? (r.active ? 'פעיל באתר' : 'מושבת') : 'אין מודל'}</span></Link></li>))}</ul></div>
  );
}
