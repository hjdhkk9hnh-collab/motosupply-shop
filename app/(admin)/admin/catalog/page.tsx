import { requireAdmin } from '@/lib/auth';
import { query } from '@/lib/db';
import { addMaker, updateMaker, deleteMaker, addModel, updateModel, deleteModel, addCategory, updateCategory, deleteCategory } from '../actions';
import Flash from '@/components/Flash';
import ConfirmButton from '@/components/ConfirmButton';
const tiny = '!min-h-[38px] text-sm';
export default async function Catalog({ searchParams }: { searchParams: Promise<{ err?: string; ok?: string }> }) {
  await requireAdmin(); const sp = await searchParams;
  const [makers, models, cats] = await Promise.all([query('SELECT * FROM manufacturers ORDER BY sort, name'), query('SELECT * FROM models ORDER BY name'), query('SELECT c.*, (SELECT count(*)::int FROM products p WHERE p.category_id=c.id) AS n FROM categories c ORDER BY sort, id')]);
  return (
    <div className="grid gap-6">
      <h1 className="text-3xl">מותגים, דגמים, שנים וקטגוריות</h1><Flash sp={sp} />
      <section className="grid gap-3 rounded border border-line bg-white p-4"><h2 className="text-xl">מותגים ודגמים</h2>
        {makers.map(m => (
          <div key={m.id} className="rounded border border-line p-3">
            <form action={updateMaker} className="mb-3 flex flex-wrap items-center gap-2"><input type="hidden" name="id" value={m.id} /><input name="name" defaultValue={m.name} className={`field ${tiny} !w-48 font-bold`} style={{ direction: 'ltr' }} aria-label="שם מותג" />
              <label className="flex items-center gap-1 text-sm"><input type="checkbox" name="active" defaultChecked={m.active} />פעיל</label><button className={`btn ${tiny}`}>שמירה</button></form>
            <form action={deleteMaker} className="-mt-2 mb-3"><input type="hidden" name="id" value={m.id} /><ConfirmButton msg="למחוק את המותג?">מחיקת מותג</ConfirmButton></form>
            {models.filter(x => x.manufacturer_id === m.id).map(mo => (
              <div key={mo.id} className="mb-1 flex flex-wrap items-center gap-2 border-t border-line py-2">
                <form action={updateModel} className="flex flex-wrap items-center gap-2"><input type="hidden" name="id" value={mo.id} /><input name="name" defaultValue={mo.name} className={`field ${tiny} !w-40`} style={{ direction: 'ltr' }} aria-label="דגם" />
                  <input name="year_from" type="number" placeholder="משנת" defaultValue={mo.year_from ?? ''} className={`field ${tiny} !w-24`} /><input name="year_to" type="number" placeholder="עד שנת" defaultValue={mo.year_to ?? ''} className={`field ${tiny} !w-24`} />
                  <label className="flex items-center gap-1 text-sm"><input type="checkbox" name="active" defaultChecked={mo.active} />פעיל</label><button className={`btn ${tiny}`}>שמירה</button></form>
                <form action={deleteModel}><input type="hidden" name="id" value={mo.id} /><ConfirmButton msg="למחוק את הדגם? התאמות מוצרים לדגם יימחקו.">מחיקה</ConfirmButton></form>
              </div>))}
            <form action={addModel} className="mt-2 flex flex-wrap items-center gap-2 border-t border-line pt-3"><input type="hidden" name="manufacturer_id" value={m.id} /><input name="name" placeholder="דגם חדש" className={`field ${tiny} !w-40`} style={{ direction: 'ltr' }} required />
              <input name="year_from" type="number" placeholder="משנת" className={`field ${tiny} !w-24`} /><input name="year_to" type="number" placeholder="עד שנת" className={`field ${tiny} !w-24`} /><button className={`btn ${tiny}`}>+ הוספת דגם</button></form>
          </div>))}
        <form action={addMaker} className="flex gap-2"><input name="name" placeholder="מותג חדש (באנגלית)" className="field !w-60" style={{ direction: 'ltr' }} required /><button className="btn">+ הוספת מותג</button></form>
        <p className="text-xs text-mute">טווח השנים של הדגם קובע אילו שנים יוצגו בסינון. הזינו שנים אמיתיות בלבד.</p>
      </section>
      <section className="grid gap-2 rounded border border-line bg-white p-4"><h2 className="text-xl">קטגוריות</h2>
        {cats.map(c => (
          <div key={c.id} className="flex flex-wrap items-center gap-2 border-b border-line py-2">
            <form action={updateCategory} className="flex flex-1 flex-wrap items-center gap-2"><input type="hidden" name="id" value={c.id} />
              <input name="name_he" defaultValue={c.name_he} className={`field ${tiny} !w-44`} aria-label="עברית" /><input name="name_en" defaultValue={c.name_en} className={`field ${tiny} !w-44`} style={{ direction: 'ltr' }} aria-label="English" /><input name="name_ar" defaultValue={c.name_ar} className={`field ${tiny} !w-44`} aria-label="عربي" />
              <span className="text-xs text-mute">{c.n} מוצרים</span><button className={`btn ${tiny}`}>שמירה</button></form>
            {!['maintenance-kits', 'plastic-kits'].includes(c.slug) && <form action={deleteCategory}><input type="hidden" name="id" value={c.id} /><ConfirmButton msg="למחוק את הקטגוריה?">מחיקה</ConfirmButton></form>}
          </div>))}
        <form action={addCategory} className="mt-2 flex flex-wrap gap-2"><input name="name_he" placeholder="שם בעברית" className={`field ${tiny} !w-44`} required /><input name="name_en" placeholder="English" className={`field ${tiny} !w-44`} style={{ direction: 'ltr' }} /><input name="name_ar" placeholder="عربي" className={`field ${tiny} !w-44`} /><button className={`btn ${tiny}`}>+ קטגוריה</button></form>
        <p className="text-xs text-mute">באתר, בדף כל מותג מוצגות רק קטגוריות שיש בהן מוצרים של אותו מותג.</p>
      </section>
    </div>
  );
}
