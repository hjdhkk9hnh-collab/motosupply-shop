import { requireAdmin } from '@/lib/auth';
import { getSettings } from '@/lib/settings';
import { query } from '@/lib/db';
import { saveSettings, uploadBanner, deleteBanner } from '../actions';
import ImageInput from '@/components/ImageInput';
import Flash from '@/components/Flash';
export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ ok?: string; err?: string }> }) {
  await requireAdmin(); const s = await getSettings(); const sp = await searchParams;
  const [b] = await query(`SELECT id FROM images WHERE owner='banner' ORDER BY id DESC LIMIT 1`);
  const F = ({ k, label, type = 'text', ltr = false, hint }: { k: keyof typeof s; label: string; type?: string; ltr?: boolean; hint?: string }) => (
    <div><label htmlFor={k} className="mb-1 block text-sm font-bold">{label}</label><input id={k} name={k} type={type} step="0.01" defaultValue={s[k]} className="field" style={ltr ? { direction: 'ltr' } : undefined} />{hint && <p className="mt-1 text-xs text-mute">{hint}</p>}</div>
  );
  return (
    <div className="grid max-w-3xl gap-5"><h1 className="text-3xl">הגדרות</h1><Flash sp={sp} />
      <section className="grid gap-3 rounded border border-line bg-white p-4"><h2 className="text-lg">באנר דף הבית</h2>
        {b ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={`/img/${b.id}`} alt="" className="max-h-48 rounded border border-line object-cover" /> : <p className="text-sm text-mute">אין באנר. מוצגת כרגע כותרת על רקע שחור.</p>}
        <form action={uploadBanner} className="grid gap-3"><ImageInput name="banner" multiple={false} label="העלאת תמונת באנר רחבה (תוצג עם כיסוי כהה)" /><button className="btn w-full md:w-60">עדכון באנר</button></form>
        {b && <form action={deleteBanner}><button className="text-sm font-bold text-race underline">הסרת הבאנר</button></form>}
      </section>
      <form action={saveSettings} className="grid gap-5">
        <section className="grid gap-4 rounded border border-line bg-white p-4 md:grid-cols-3"><h2 className="text-lg md:col-span-3">מע״מ ומשלוחים</h2>
          <F k="vat_rate" label="מע״מ (%)" type="number" /><F k="free_over" label="משלוח חינם מעל (₪)" type="number" /><F k="ship_fee" label="עלות משלוח (₪)" type="number" /></section>
        <section className="grid gap-4 rounded border border-line bg-white p-4 md:grid-cols-2"><h2 className="text-lg md:col-span-2">יצירת קשר</h2>
          <F k="whatsapp" label="וואטסאפ" ltr hint="מספר ישראלי, למשל 0501234567. הכפתורים יופיעו באתר רק אחרי מילוי." /><F k="phone" label="טלפון" ltr /><F k="email" label="אימייל" ltr /><F k="address" label="כתובת החנות" /></section>
        <section className="grid gap-4 rounded border border-line bg-white p-4"><h2 className="text-lg">פס הודעה עליון (ריק = ברירת מחדל)</h2>
          <F k="ann_he" label="עברית" /><F k="ann_en" label="English" ltr /><F k="ann_ar" label="العربية" /></section>
        <button className="btn btn-red w-full md:w-60">שמירה</button></form>
    </div>
  );
}
