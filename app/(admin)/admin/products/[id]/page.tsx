import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/auth';
import { query } from '@/lib/db';
import { saveProduct } from '../../actions';
export default async function EditProduct({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; err?: string }> }) {
  await requireAdmin();
  const { id } = await params; const sp = await searchParams; const isNew = id === 'new';
  const [[p], makers, cats, sups, models, fits] = await Promise.all([
    isNew ? [[]] as any : query(`SELECT *, price::float8 AS price, old_price::float8 AS old_price, cost::float8 AS cost FROM products WHERE id = $1`, [Number(id) || 0]).then(r => [r[0]]),
    query('SELECT id, name FROM manufacturers ORDER BY sort, name'), query('SELECT id, name_he FROM categories ORDER BY sort'), query('SELECT id, name FROM suppliers ORDER BY name'),
    query('SELECT mo.id, mo.name, mf.name AS maker FROM models mo JOIN manufacturers mf ON mf.id = mo.manufacturer_id ORDER BY mf.sort, mf.name, mo.name'),
    isNew ? [] : query('SELECT model_id, year_from, year_to FROM fitments WHERE product_id = $1', [Number(id)])
  ]);
  if (!isNew && !p) notFound();
  const v = p || {};
  const F = ({ name, label, type = 'text', req = false, ltr = false, step }: { name: string; label: string; type?: string; req?: boolean; ltr?: boolean; step?: string }) => (
    <div><label htmlFor={name} className="mb-1 block text-sm font-bold">{label}{req && ' *'}</label>
      <input id={name} name={name} type={type} step={step} defaultValue={v[name] ?? ''} required={req} className="field" style={ltr ? { direction: 'ltr' } : undefined} /></div>
  );
  const Sel = ({ name, label, opts }: { name: string; label: string; opts: any[] }) => (
    <div><label htmlFor={name} className="mb-1 block text-sm font-bold">{label}</label>
      <select id={name} name={name} defaultValue={v[name] ?? ''} className="field"><option value="">—</option>{opts.map(o => <option key={o.id} value={o.id}>{o.name ?? o.name_he}</option>)}</select></div>
  );
  const fit = (mid: number) => fits.find((f: any) => f.model_id === mid);
  return (
    <form action={saveProduct} className="grid gap-5">
      <input type="hidden" name="id" value={isNew ? '' : id} />
      <h1 className="text-3xl">{isNew ? 'מוצר חדש' : 'עריכת מוצר'}</h1>
      {v.is_demo && <p className="rounded border-2 border-race bg-race-soft p-3 text-sm font-bold">זהו מוצר הדגמה. שמירה תסיר את סימון ההדגמה, לכן ודאו שהמק״ט, המחיר, המלאי והתאימות אמיתיים.</p>}
      {sp.ok && <p role="status" className="rounded border-2 border-ok bg-[#EAF4EE] p-3 text-sm font-bold">נשמר.</p>}
      {sp.err && <p role="alert" className="rounded border-2 border-race bg-race-soft p-3 text-sm font-bold">{sp.err}</p>}
      <section className="grid gap-4 rounded border border-line bg-white p-4 md:grid-cols-3">
        <F name="oem_number" label="מק״ט יצרן (OEM)" req ltr /><Sel name="manufacturer_id" label="יצרן *" opts={makers} /><Sel name="category_id" label="קטגוריה" opts={cats} />
        <div><label htmlFor="condition" className="mb-1 block text-sm font-bold">מצב</label><select id="condition" name="condition" defaultValue={v.condition || 'oem'} className="field"><option value="oem">מקורי (OEM)</option><option value="aftermarket">תחליפי</option></select></div>
        <F name="name_he" label="שם בעברית" req /><F name="name_en" label="שם באנגלית" ltr /><F name="name_ar" label="שם בערבית" />
        {isNew && <F name="sku" label="מק״ט פנימי (אופציונלי)" ltr />}
        <div className="md:col-span-3"><label htmlFor="description_he" className="mb-1 block text-sm font-bold">תיאור בעברית</label><textarea id="description_he" name="description_he" rows={3} defaultValue={v.description_he ?? ''} className="field" /></div>
        <F name="image_url" label="כתובת תמונה (URL)" ltr />
        <p className="self-end text-xs text-mute md:col-span-2">העלאת קבצי תמונה ישירות דורשת חיבור לאחסון (Vercel Blob / Supabase Storage). עד אז הדביקו כתובת תמונה.</p>
      </section>
      <section className="grid gap-4 rounded border border-line bg-white p-4 md:grid-cols-4">
        <F name="price" label="מחיר ללקוח (כולל מע״מ)" type="number" step="0.01" req /><F name="old_price" label="מחיר קודם (למבצע)" type="number" step="0.01" /><F name="cost" label="עלות רכישה (ללא מע״מ)" type="number" step="0.01" /><Sel name="supplier_id" label="ספק" opts={sups} />
        <F name="stock" label="מלאי" type="number" /><F name="delivery_days_min" label="אספקה: מינימום ימים" type="number" /><F name="delivery_days_max" label="אספקה: מקסימום ימים" type="number" />
        <div className="flex flex-wrap items-end gap-5 pb-2 text-sm font-bold">
          {[['featured', 'מוביל'], ['kit', 'ערכת טיפול'], ['active', 'פעיל']].map(([k, l]) => <label key={k} className="flex items-center gap-2"><input type="checkbox" name={k} defaultChecked={isNew ? k === 'active' : v[k]} className="h-5 w-5 accent-[#D6001C]" />{l}</label>)}
        </div>
      </section>
      <section className="rounded border border-line bg-white p-4">
        <h2 className="mb-1 text-lg">התאמה לאופנועים</h2><p className="mb-3 text-sm text-mute">סמנו רק דגמים שאומתו מול קטלוג היצרן. שנים ריקות = כל השנים של הדגם.</p>
        <div className="grid gap-2 md:grid-cols-2">
          {models.map((m: any) => { const f = fit(m.id); return (
            <div key={m.id} className="flex items-center gap-3 rounded border border-line p-2 text-sm">
              <label className="flex flex-1 items-center gap-2 font-bold"><input type="checkbox" name={`fit_${m.id}`} defaultChecked={!!f} className="h-5 w-5 accent-[#D6001C]" /><span className="ltr">{m.maker} {m.name}</span></label>
              <input name={`fy_${m.id}`} type="number" placeholder="משנת" aria-label={`${m.name} משנת`} defaultValue={f?.year_from ?? ''} className="field !min-h-[36px] w-20" />
              <input name={`ty_${m.id}`} type="number" placeholder="עד שנת" aria-label={`${m.name} עד שנת`} defaultValue={f?.year_to ?? ''} className="field !min-h-[36px] w-20" />
            </div>); })}
        </div>
      </section>
      <button className="btn btn-red w-full md:w-60">שמירה</button>
    </form>
  );
}
