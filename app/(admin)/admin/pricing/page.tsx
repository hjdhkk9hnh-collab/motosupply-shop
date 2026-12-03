import { requireAdmin } from '@/lib/auth';
import { query } from '@/lib/db';
import { getSettings } from '@/lib/settings';
import { applyPricing } from '../actions';
export default async function Pricing({ searchParams }: { searchParams: Promise<{ done?: string; err?: string }> }) {
  await requireAdmin(); const sp = await searchParams;
  const [makers, cats, s] = await Promise.all([query('SELECT id, name FROM manufacturers ORDER BY sort'), query('SELECT id, name_he FROM categories ORDER BY sort'), getSettings()]);
  return (
    <form action={applyPricing} className="grid max-w-2xl gap-4"><h1 className="text-3xl">כללי תמחור</h1>
      {sp.done && <p role="status" className="rounded border-2 border-ok bg-[#EAF4EE] p-3 font-bold">עודכנו {sp.done} מוצרים.</p>}
      {sp.err && <p role="alert" className="rounded border-2 border-race bg-race-soft p-3 font-bold">ערכים לא תקינים.</p>}
      <p className="text-sm">מחיר ללקוח = עלות × (1 + מרווח) × (1 + מע״מ {s.vat_rate}%), מעוגל כלפי מעלה. הכלל משנה רק מוצרים פעילים שהוזנה להם עלות, ומחליף את המחיר הקיים. אין ביטול, לכן סננו בזהירות.</p>
      <div className="grid gap-4 rounded border border-line bg-white p-4 md:grid-cols-2">
        <div><label htmlFor="markup" className="mb-1 block text-sm font-bold">מרווח (%)</label><input id="markup" name="markup" type="number" step="0.1" min="0" className="field" required /></div>
        <div><label htmlFor="step" className="mb-1 block text-sm font-bold">עיגול כלפי מעלה</label><select id="step" name="step" className="field"><option value="1">₪1</option><option value="5">₪5</option><option value="10">₪10</option></select></div>
        <div><label htmlFor="manufacturer_id" className="mb-1 block text-sm font-bold">יצרן</label><select id="manufacturer_id" name="manufacturer_id" className="field"><option value="">הכל</option>{makers.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}</select></div>
        <div><label htmlFor="category_id" className="mb-1 block text-sm font-bold">קטגוריה</label><select id="category_id" name="category_id" className="field"><option value="">הכל</option>{cats.map(c => <option key={c.id} value={c.id}>{c.name_he}</option>)}</select></div>
      </div><button className="btn btn-red w-full md:w-60">החלה</button></form>
  );
}
