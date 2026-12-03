import { requireAdmin } from '@/lib/auth';
import { query } from '@/lib/db';
import { addMaker, addModel, updateModel } from '../actions';
export default async function Catalog() {
  await requireAdmin();
  const [makers, models] = await Promise.all([query('SELECT id, name FROM manufacturers ORDER BY sort, name'), query(`SELECT mo.id, mo.name, mo.segment, mo.year_from, mo.year_to, mo.active, mf.name AS maker FROM models mo JOIN manufacturers mf ON mf.id = mo.manufacturer_id ORDER BY mf.sort, mf.name, mo.name`)]);
  return (
    <div className="grid gap-6">
      <h1 className="text-3xl">יצרנים ודגמים</h1>
      <div className="grid gap-4 md:grid-cols-2">
        <form action={addMaker} className="grid gap-3 rounded border border-line bg-white p-4"><h2 className="text-lg">יצרן חדש</h2>
          <label htmlFor="mk-name" className="sr-only">שם יצרן</label><input id="mk-name" name="name" className="field" placeholder="למשל Kymco" required /><button className="btn">הוספה</button></form>
        <form action={addModel} className="grid gap-3 rounded border border-line bg-white p-4"><h2 className="text-lg">דגם חדש</h2>
          <label htmlFor="mo-mk" className="sr-only">יצרן</label><select id="mo-mk" name="manufacturer_id" className="field" required>{makers.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}</select>
          <label htmlFor="mo-name" className="sr-only">שם דגם</label><input id="mo-name" name="name" className="field" placeholder="שם הדגם, למשל DTX 360" required />
          <div className="grid grid-cols-3 gap-2"><select name="segment" aria-label="סוג" className="field"><option value="bike">אופנוע</option><option value="scooter">קטנוע</option></select>
            <input name="year_from" type="number" placeholder="משנת" aria-label="משנת" className="field" /><input name="year_to" type="number" placeholder="עד שנת" aria-label="עד שנת" className="field" /></div>
          <button className="btn">הוספה</button></form>
      </div>
      <p className="text-sm text-mute">טווח השנים קובע אילו שנתונים יוצעו ללקוח במחפש האופנוע. ריק = טווח זמני של 16 שנים אחרונות. מלאו את הטווח האמיתי של כל דגם.</p>
      <div className="overflow-x-auto rounded border border-line bg-white"><table className="w-full min-w-[560px] text-sm"><tbody>
        {models.map(m => (
          <tr key={m.id} className="border-t border-line first:border-0"><td className="p-2.5 font-bold"><span className="ltr">{m.maker} {m.name}</span></td><td className="p-2.5">{m.segment === 'scooter' ? 'קטנוע' : 'אופנוע'}</td>
            <td className="p-2.5"><form action={updateModel} className="flex items-center gap-2"><input type="hidden" name="id" value={m.id} />
              <input name="year_from" type="number" defaultValue={m.year_from ?? ''} placeholder="משנת" aria-label="משנת" className="field !min-h-[36px] w-24" /><input name="year_to" type="number" defaultValue={m.year_to ?? ''} placeholder="עד שנת" aria-label="עד שנת" className="field !min-h-[36px] w-24" />
              <label className="flex items-center gap-1"><input type="checkbox" name="active" defaultChecked={m.active} className="h-5 w-5 accent-[#D6001C]" />פעיל</label><button className="btn !min-h-[36px] px-3">שמירה</button></form></td></tr>))}
      </tbody></table></div>
    </div>
  );
}
