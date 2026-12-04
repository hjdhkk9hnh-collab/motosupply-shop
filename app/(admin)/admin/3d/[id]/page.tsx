import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/auth';
import { query } from '@/lib/db';
import { save3D, delete3D, addHotspot, delHotspot, addColor, delColor } from '../../actions';
import HotspotPicker from '@/components/HotspotPicker';
import Flash from '@/components/Flash';
import ConfirmButton from '@/components/ConfirmButton';
export default async function Edit3D({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ err?: string; ok?: string }> }) {
  await requireAdmin(); const mid = Number((await params).id); const sp = await searchParams;
  const [m] = await query('SELECT mo.id, mo.name, mf.name AS mk FROM models mo JOIN manufacturers mf ON mf.id=mo.manufacturer_id WHERE mo.id=$1', [mid]);
  if (!m) notFound();
  const [d] = await query('SELECT id, glb_url, (glb_data IS NOT NULL) AS has_data, license, generation, active FROM models3d WHERE model_id=$1', [mid]);
  const [hs, cs, cats] = d ? await Promise.all([query('SELECT * FROM model3d_hotspots WHERE model3d_id=$1 ORDER BY id', [d.id]), query('SELECT * FROM model3d_colors WHERE model3d_id=$1 ORDER BY id', [d.id]), query('SELECT slug, name_he FROM categories ORDER BY sort')]) : [[], [], []];
  const src = d ? (d.glb_url || `/glb/${d.id}`) : null;
  return (
    <div className="grid gap-5"><h1 className="text-3xl ltr">{m.mk} {m.name}</h1><Flash sp={sp} />
      <form action={save3D} encType="multipart/form-data" className="grid gap-4 rounded border border-line bg-white p-4 md:grid-cols-2"><input type="hidden" name="model_id" value={mid} />
        <h2 className="text-lg md:col-span-2">קובץ המודל</h2>
        <div className="md:col-span-2"><label htmlFor="glb_url" className="mb-1 block text-sm font-bold">כתובת קובץ GLB (https) — מומלץ לקבצים גדולים</label><input id="glb_url" name="glb_url" defaultValue={d?.glb_url || ''} className="field" style={{ direction: 'ltr' }} placeholder="https://..." /></div>
        <div><label htmlFor="glb" className="mb-1 block text-sm font-bold">או העלאת GLB (עד 4MB){d?.has_data && ' · קובץ מועלה קיים'}</label><input id="glb" name="glb" type="file" accept=".glb,model/gltf-binary" className="field !py-2" /></div>
        <div><label htmlFor="generation" className="mb-1 block text-sm font-bold">שנות הדור שהמודל מייצג</label><input id="generation" name="generation" defaultValue={d?.generation || ''} className="field" placeholder="למשל 2017–2019" /></div>
        <div className="md:col-span-2"><label htmlFor="license" className="mb-1 block text-sm font-bold">יוצר המודל ורישיון * (יוצג באתר כקרדיט)</label><input id="license" name="license" defaultValue={d?.license || ''} required className="field" placeholder="למשל: שם היוצר, CC-BY 4.0, קישור לרישיון" /></div>
        <label className="flex items-center gap-2 font-bold"><input type="checkbox" name="active" defaultChecked={d ? d.active : true} className="h-5 w-5 accent-[#D6001C]" />פעיל באתר</label>
        <button className="btn btn-red md:w-60">שמירה</button>
      </form>
      {d && <form action={delete3D}><input type="hidden" name="model_id" value={mid} /><ConfirmButton msg="להסיר את המודל ואת כל הנקודות והצבעים שלו?">הסרת המודל</ConfirmButton></form>}
      {d && src && (
        <>
          <section className="rounded border border-line bg-white p-4"><h2 className="mb-3 text-lg">אזורי חלקים (נקודות על המודל)</h2>
            <form action={addHotspot} className="grid gap-3"><input type="hidden" name="model_id" value={mid} /><input type="hidden" name="model3d_id" value={d.id} />
              <HotspotPicker src={src} existing={hs.map(h => ({ id: h.id, position: h.position, normal: h.normal, label: h.label_he }))} />
              <div className="grid gap-3 md:grid-cols-4">
                <input name="label_he" placeholder="תווית (עברית) *" className="field" required /><input name="label_en" placeholder="Label (English)" className="field" style={{ direction: 'ltr' }} /><input name="label_ar" placeholder="التسمية (عربي)" className="field" />
                <select name="category_slug" className="field"><option value="">קטגוריה להצגה…</option>{cats.map(c => <option key={c.slug} value={c.slug}>{c.name_he}</option>)}</select></div>
              <p className="text-xs text-mute">דוגמאות לאזורים: פיירינג קדמי, פלסטיקים צדדיים, פלסטיקים אחוריים, שמשה, מראות, גלגלים. הנקודה מציגה באתר את המוצרים של הקטגוריה שנבחרה, לדגם הזה.</p>
              <button className="btn w-full md:w-60">+ הוספת נקודה</button></form>
            <ul className="mt-4 divide-y divide-line">{hs.map(h => (<li key={h.id} className="flex items-center justify-between py-2 text-sm"><span><b>{h.label_he}</b> · {cats.find(c => c.slug === h.category_slug)?.name_he || 'ללא קטגוריה'}</span>
              <form action={delHotspot}><input type="hidden" name="id" value={h.id} /><input type="hidden" name="model_id" value={mid} /><button className="font-bold text-race underline">מחיקה</button></form></li>))}</ul></section>
          <section className="rounded border border-line bg-white p-4"><h2 className="mb-3 text-lg">צבעים</h2>
            <p className="mb-3 text-sm text-mute">שם החומר חייב להתאים לשם חומר בתוך קובץ ה-GLB (מופיע מתחת למציג למעלה).</p>
            <form action={addColor} className="grid gap-3 md:grid-cols-6 md:items-end"><input type="hidden" name="model_id" value={mid} /><input type="hidden" name="model3d_id" value={d.id} />
              <input name="label_he" placeholder="שם צבע *" className="field" required /><input name="label_en" placeholder="Name" className="field" style={{ direction: 'ltr' }} /><input name="label_ar" placeholder="الاسم" className="field" />
              <input name="hex" type="color" defaultValue="#1f3a93" className="field !p-1" aria-label="צבע" /><input name="material" placeholder="שם חומר בקובץ *" className="field" style={{ direction: 'ltr' }} required /><button className="btn">+ צבע</button></form>
            <ul className="mt-4 divide-y divide-line">{cs.map(c => (<li key={c.id} className="flex items-center justify-between py-2 text-sm"><span className="flex items-center gap-2"><i className="h-5 w-5 rounded-full border border-line" style={{ background: c.hex }} /><b>{c.label_he}</b> <span className="ltr font-mono text-xs text-mute">{c.material}</span></span>
              <form action={delColor}><input type="hidden" name="id" value={c.id} /><input type="hidden" name="model_id" value={mid} /><button className="font-bold text-race underline">מחיקה</button></form></li>))}</ul></section>
        </>
      )}
    </div>
  );
}
