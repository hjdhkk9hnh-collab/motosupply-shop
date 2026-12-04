import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/auth';
import { query } from '@/lib/db';
import { saveProduct, deleteProduct } from '../../actions';
import ImageInput from '@/components/ImageInput';
import Flash from '@/components/Flash';
import ConfirmButton from '@/components/ConfirmButton';

export default async function Edit({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ err?: string; ok?: string }> }) {
  await requireAdmin(); const { id } = await params; const sp = await searchParams;
  const isNew = id === 'new';
  const [p]: any[] = isNew ? [null] : await query('SELECT * FROM products WHERE id = $1', [Number(id) || 0]);
  if (!isNew && !p) notFound();
  const [makers, cats, models, fits, imgs] = await Promise.all([
    query('SELECT id, name FROM manufacturers ORDER BY sort, name'), query('SELECT id, name_he FROM categories ORDER BY sort, id'),
    query('SELECT mo.id, mo.name, mf.name AS mk FROM models mo JOIN manufacturers mf ON mf.id = mo.manufacturer_id ORDER BY mf.sort, mo.name'),
    isNew ? [] : query('SELECT model_id, year_from, year_to FROM fitments WHERE product_id = $1', [p.id]),
    isNew ? [] : query(`SELECT id FROM images WHERE owner='product' AND owner_id=$1 ORDER BY pos, id`, [p.id])
  ]);
  const v = (k: string) => p?.[k] ?? '';
  const F = ({ k, label, type = 'text', req = false, ltr = false, step }: { k: string; label: string; type?: string; req?: boolean; ltr?: boolean; step?: string }) => (
    <div><label htmlFor={k} className="mb-1 block text-sm font-bold">{label}{req && ' *'}</label><input id={k} name={k} type={type} step={step} defaultValue={v(k)} required={req} className="field" style={ltr ? { direction: 'ltr' } : undefined} /></div>
  );
  return (
    <div className="grid gap-5">
      <h1 className="text-3xl">{isNew ? 'מוצר חדש' : v('name_he')}</h1>
      <Flash sp={sp} />
      <form action={saveProduct} className="grid gap-5">
        {!isNew && <input type="hidden" name="id" value={p.id} />}
        <section className="grid gap-4 rounded border border-line bg-white p-4 md:grid-cols-3"><h2 className="text-lg md:col-span-3">פרטים</h2>
          <div><label htmlFor="manufacturer_id" className="mb-1 block text-sm font-bold">מותג *</label><select id="manufacturer_id" name="manufacturer_id" defaultValue={v('manufacturer_id')} required className="field"><option value="">בחירה</option>{makers.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}</select></div>
          <div><label htmlFor="category_id" className="mb-1 block text-sm font-bold">קטגוריה *</label><select id="category_id" name="category_id" defaultValue={v('category_id')} required className="field"><option value="">בחירה</option>{cats.map(c => <option key={c.id} value={c.id}>{c.name_he}</option>)}</select></div>
          <F k="color" label="צבע (אם רלוונטי)" />
          <div className="md:col-span-3"><F k="name_he" label="שם בעברית" req /></div>
          <F k="name_en" label="Name (English)" ltr /><F k="name_ar" label="الاسم (عربي)" />
          <F k="oem_number" label="מק״ט יצרן (OEM) לעיון בלבד" ltr /><F k="sku" label="מק״ט פנימי (ריק = אוטומטי)" ltr />
          <div className="md:col-span-3"><label htmlFor="description_he" className="mb-1 block text-sm font-bold">תיאור (עברית)</label><textarea id="description_he" name="description_he" rows={3} defaultValue={v('description_he')} className="field" /></div>
          <div><label htmlFor="description_en" className="mb-1 block text-sm font-bold">Description (English)</label><textarea id="description_en" name="description_en" rows={3} defaultValue={v('description_en')} className="field" style={{ direction: 'ltr' }} /></div>
          <div className="md:col-span-2"><label htmlFor="description_ar" className="mb-1 block text-sm font-bold">الوصف (عربي)</label><textarea id="description_ar" name="description_ar" rows={3} defaultValue={v('description_ar')} className="field" /></div>
        </section>
        <section className="grid gap-4 rounded border border-line bg-white p-4 md:grid-cols-4"><h2 className="text-lg md:col-span-4">מחיר ומלאי (₪)</h2>
          <F k="price" label="מחיר כולל מע״מ" type="number" step="0.01" req /><F k="old_price" label="מחיר לפני מבצע (אופציונלי)" type="number" step="0.01" /><F k="cost" label="עלות רכישה (פנימי)" type="number" step="0.01" /><F k="stock" label="מלאי" type="number" />
          <F k="delivery_days_min" label="ימי אספקה מ-" type="number" /><F k="delivery_days_max" label="עד" type="number" />
          <label className="flex items-center gap-2 font-bold"><input type="checkbox" name="featured" defaultChecked={!!p?.featured} className="h-5 w-5 accent-[#D6001C]" />מוצר מומלץ</label>
          <label className="flex items-center gap-2 font-bold"><input type="checkbox" name="active" defaultChecked={p ? p.active : true} className="h-5 w-5 accent-[#D6001C]" />פעיל באתר</label>
        </section>
        <section className="grid gap-3 rounded border border-line bg-white p-4"><h2 className="text-lg">תמונות</h2>
          {imgs.length > 0 && <ul className="flex flex-wrap gap-3">{imgs.map(i => (
            <li key={i.id} className="w-24 text-center text-xs">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={`/img/${i.id}`} alt="" className="h-24 w-24 rounded border border-line object-cover" />
              <label className="mt-1 flex items-center justify-center gap-1"><input type="checkbox" name={`delimg_${i.id}`} />מחיקה</label></li>))}</ul>}
          <ImageInput name="images" label="הוספת תמונות (אפשר כמה יחד; הראשונה היא הראשית)" />
        </section>
        <section className="rounded border border-line bg-white p-4"><h2 className="mb-1 text-lg">דגמים תואמים ושנים</h2>
          <p className="mb-3 text-sm text-mute">סמנו רק דגמים שהתאימות שלהם ודאית. ריק = לא מוצגת תאימות. טווח שנים ריק = כל השנים.</p>
          <div className="grid gap-2 md:grid-cols-2">{models.map(m => { const f = fits.find(x => x.model_id === m.id); return (
            <div key={m.id} className="flex flex-wrap items-center gap-2 rounded border border-line p-2">
              <label className="flex flex-1 items-center gap-2 font-bold"><input type="checkbox" name={`fit_${m.id}`} defaultChecked={!!f} className="h-5 w-5 accent-[#D6001C]" /><span className="ltr">{m.mk} {m.name}</span></label>
              <input name={`fy_${m.id}`} type="number" placeholder="משנת" defaultValue={f?.year_from ?? ''} className="field !min-h-[38px] !w-24" /><input name={`ty_${m.id}`} type="number" placeholder="עד שנת" defaultValue={f?.year_to ?? ''} className="field !min-h-[38px] !w-24" />
            </div>); })}</div>
        </section>
        <div className="flex flex-wrap gap-3"><button className="btn btn-red w-full md:w-60">שמירה</button></div>
      </form>
      {!isNew && <form action={deleteProduct}><input type="hidden" name="id" value={p.id} /><ConfirmButton msg="למחוק את המוצר לצמיתות?">מחיקת המוצר</ConfirmButton></form>}
    </div>
  );
}
