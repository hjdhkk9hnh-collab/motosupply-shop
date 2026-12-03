import { requireAdmin } from '@/lib/auth';
import { query } from '@/lib/db';
import { addCoupon, toggleCoupon } from '../actions';
export default async function Coupons() {
  await requireAdmin();
  const rows = await query(`SELECT code, kind, value::float8 AS value, min_total::float8 AS min_total, max_uses, uses, expires_at, active FROM coupons ORDER BY code`);
  return (
    <div className="grid gap-5">
      <h1 className="text-3xl">קופונים</h1>
      <form action={addCoupon} className="grid gap-3 rounded border border-line bg-white p-4 md:grid-cols-6 md:items-end">
        <div><label htmlFor="code" className="mb-1 block text-sm font-bold">קוד</label><input id="code" name="code" className="field uppercase" style={{ direction: 'ltr' }} required /></div>
        <div><label htmlFor="kind" className="mb-1 block text-sm font-bold">סוג</label><select id="kind" name="kind" className="field"><option value="percent">אחוז</option><option value="fixed">סכום קבוע ₪</option></select></div>
        <div><label htmlFor="value" className="mb-1 block text-sm font-bold">ערך</label><input id="value" name="value" type="number" step="0.01" className="field" required /></div>
        <div><label htmlFor="min_total" className="mb-1 block text-sm font-bold">מינימום הזמנה</label><input id="min_total" name="min_total" type="number" className="field" /></div>
        <div><label htmlFor="expires_at" className="mb-1 block text-sm font-bold">תוקף עד</label><input id="expires_at" name="expires_at" type="date" className="field" /></div>
        <button className="btn btn-red">שמירה</button>
      </form>
      <div className="overflow-x-auto rounded border border-line bg-white"><table className="w-full min-w-[560px] text-sm"><tbody>
        {rows.map(c => (<tr key={c.code} className={`border-t border-line first:border-0 ${c.active ? '' : 'opacity-50'}`}><td className="p-2.5 font-mono font-bold">{c.code}</td><td className="p-2.5">{c.kind === 'percent' ? `${c.value}%` : `₪${c.value}`}</td>
          <td className="p-2.5">מינ׳ ₪{c.min_total}</td><td className="p-2.5">שימושים: {c.uses}{c.max_uses ? `/${c.max_uses}` : ''}</td><td className="p-2.5">{c.expires_at ? new Date(c.expires_at).toLocaleDateString('he-IL') : 'ללא תוקף'}</td>
          <td className="p-2.5"><form action={toggleCoupon}><input type="hidden" name="code" value={c.code} /><button className="font-bold underline">{c.active ? 'השבתה' : 'הפעלה'}</button></form></td></tr>))}
      </tbody></table></div>
    </div>
  );
}
