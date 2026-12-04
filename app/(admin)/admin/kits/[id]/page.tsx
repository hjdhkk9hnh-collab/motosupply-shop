import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/auth';
import { query } from '@/lib/db';
import { money } from '@/lib/settings';
import { saveKit, deleteKit } from '../../actions';
import ImageInput from '@/components/ImageInput';
import Flash from '@/components/Flash';
import ConfirmButton from '@/components/ConfirmButton';

export default async function EditKit({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ err?: string; ok?: string }> }) {
  await requireAdmin(); const { id } = await params; const sp = await searchParams;
  const isNew = id === 'new';
  const [k]: any[] = isNew ? [null] : await query('SELECT * FROM kits WHERE id=$1', [Number(id) || 0]);
  if (!isNew && !k) notFound();
  const [makers, models, products, items, imgs] = await Promise.all([
    query('SELECT id, name FROM manufacturers ORDER BY sort, name'), query('SELECT mo.id, mo.name, mf.name AS mk FROM models mo JOIN manufacturers mf ON mf.id=mo.manufacturer_id ORDER BY mf.sort, mo.name'),
    query(`SELECT p.id, p.name_he, p.price::float8 AS price, p.stock, mf.name AS mk FROM products p JOIN manufacturers mf ON mf.id=p.manufacturer_id WHERE p.active ORDER BY mf.name, p.name_he LIMIT 1000`),
    isNew ? [] : query('SELECT product_id, qty FROM kit_items WHERE kit_id=$1', [k.id]),
    isNew ? [] : query(`SELECT id FROM images WHERE owner='kit' AND owner_id=$1 ORDER BY pos, id`, [k.id])
  ]);
  const v = (x: string) => k?.[x] ?? '';
  const F = ({ x, label, type = 'text', req = false, ltr = false, step }: { x: string; label: string; type?: string; req?: boolean; ltr?: boolean; step?: string }) => (
    <div><label htmlFor={x} className="mb-1 block text-sm font-bold">{label}{req && ' *'}</label><input id={x} name={x} type={type} step={step} defaultValue={v(x)} required={req} className="field" style={ltr ? { direction: 'ltr' } : undefined} /></div>
  );
  const sum = items.reduce((a, i) => a + (products.find(p => p.id === i.product_id)?.price || 0) * i.qty, 0);
  return (
    <div className="grid gap-5">
      <h1 className="text-3xl">{isNew ? 'ערכה חדשה' : v('name_he')}</h1>
      <Flash sp={sp} />
      <form action={saveKit} className="grid gap-5">
        {!isNew && <input type="hidden" name="id" value={k.id} />}
        <section className="grid gap-4 rounded border border-line bg-white p-4 md:grid-cols-3"><h2 className="text-lg md:col-span-3">פרטי הערכה</h2>
          <div><label htmlFor="type" className="mb-1 block text-sm font-bold">סוג</label><select id="type" name="type" defaultValue={v('type') || 'maintenance'} className="field"><option value="maintenance">ערכת טיפול</option><option value="plastic">ערכת פלסטיק</option></select></div>
          <div><label htmlFor="manufacturer_id" className="mb-1 block text-sm font-bold">מותג *</label><select id="manufacturer_id" name="manufacturer_id" defaultValue={v('manufacturer_id')} required className="field"><option value="">בחירה</option>{makers.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}</select></div>
          <div><label htmlFor="model_id" className="mb-1 block text-sm font-bold">דגם</label><select id="model_id" name="model_id" defaultValue={v('model_id')} className="field"><option value="">ללא</option>{models.map(m => <option key={m.id} value={m.id}>{m.mk} {m.name}</option>)}</select></div>
          <F x="year_from" label="משנת" type="number" /><F x="year_to" label="עד שנת" type="number" /><F x="color" label="צבע (לערכות פלסטיק)" />
          <div className="md:col-span-3"><F x="name_he" label="שם בעברית" req /></div><F x="name_en" label="Name (English)" ltr /><F x="name_ar" label="الاسم (عربي)" />
          <div className="md:col-span-3"><label htmlFor="description_he" className="mb-1 block text-sm font-bold">תיאור (עברית)</label><textarea id="description_he" name="description_he" rows={3} defaultValue={v('description_he')} className="field" /></div>
          <div><label htmlFor="description_en" className="mb-1 block text-sm font-bold">Description (English)</label><textarea id="description_en" name="description_en" rows={2} defaultValue={v('description_en')} className="field" style={{ direction: 'ltr' }} /></div>
          <div className="md:col-span-2"><label htmlFor="description_ar" className="mb-1 block text-sm font-bold">الوصف (عربي)</label><textarea id="description_ar" name="description_ar" rows={2} defaultValue={v('description_ar')} className="field" /></div>
        </section>
        <section className="grid gap-4 rounded border border-line bg-white p-4 md:grid-cols-4"><h2 className="text-lg md:col-span-4">מחיר (₪)</h2>
          <F x="price" label="מחיר הערכה השלמה (כולל מע״מ)" type="number" step="0.01" req /><F x="old_price" label="מחיר לפני מבצע" type="number" step="0.01" />
          {!isNew && <p className="self-end text-sm text-mute">סכום החלקים בנפרד: <b>{money(sum)}</b></p>}
          <label className="flex items-center gap-2 font-bold"><input type="checkbox" name="featured" defaultChecked={!!k?.featured} className="h-5 w-5 accent-[#D6001C]" />מומלצת בדף הבית</label>
          <label className="flex items-center gap-2 font-bold"><input type="checkbox" name="active" defaultChecked={k ? k.active : true} className="h-5 w-5 accent-[#D6001C]" />פעילה באתר</label>
        </section>
        <section className="rounded border border-line bg-white p-4"><h2 className="mb-1 text-lg">חלקים בערכה וכמויות</h2>
          <p className="mb-3 text-sm text-mute">מלאי הערכה נגזר ממלאי החלקים. כמות 0 או ריק = החלק לא בערכה. {!products.length && 'קודם הוסיפו מוצרים.'}</p>
          <div className="grid max-h-[28rem] gap-2 overflow-auto md:grid-cols-2">{products.map(p => (
            <label key={p.id} className="flex items-center gap-2 rounded border border-line p-2 text-sm"><input name={`item_${p.id}`} type="number" min="0" max="99" defaultValue={items.find(i => i.product_id === p.id)?.qty ?? ''} className="field !min-h-[38px] !w-16" aria-label="כמות" />
              <span className="min-w-0 flex-1"><b>{p.name_he}</b><br /><span className="text-xs text-mute"><span className="ltr">{p.mk}</span> · {money(p.price)} · מלאי {p.stock}</span></span></label>))}</div>
        </section>
        <section className="grid gap-3 rounded border border-line bg-white p-4"><h2 className="text-lg">תמונות</h2>
          {imgs.length > 0 && <ul className="flex flex-wrap gap-3">{imgs.map(i => (<li key={i.id} className="w-24 text-center text-xs">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={`/img/${i.id}`} alt="" className="h-24 w-24 rounded border border-line object-cover" /><label className="mt-1 flex items-center justify-center gap-1"><input type="checkbox" name={`delimg_${i.id}`} />מחיקה</label></li>))}</ul>}
          <ImageInput name="images" label="הוספת תמונות" />
        </section>
        <button className="btn btn-red w-full md:w-60">שמירה</button>
      </form>
      {!isNew && <form action={deleteKit}><input type="hidden" name="id" value={k.id} /><ConfirmButton msg="למחוק את הערכה? (החלקים עצמם לא יימחקו)">מחיקת הערכה</ConfirmButton></form>}
    </div>
  );
}
