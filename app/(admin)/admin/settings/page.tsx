import { requireAdmin } from '@/lib/auth';
import { getSettings } from '@/lib/settings';
import { saveSettings } from '../actions';
export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ ok?: string }> }) {
  await requireAdmin(); const s = await getSettings(); const sp = await searchParams;
  const F = ({ k, label, type = 'text', ltr = false, hint }: { k: keyof typeof s; label: string; type?: string; ltr?: boolean; hint?: string }) => (
    <div><label htmlFor={k} className="mb-1 block text-sm font-bold">{label}</label><input id={k} name={k} type={type} step="0.01" defaultValue={s[k]} className="field" style={ltr ? { direction: 'ltr' } : undefined} />{hint && <p className="mt-1 text-xs text-mute">{hint}</p>}</div>
  );
  return (
    <form action={saveSettings} className="grid max-w-3xl gap-5"><h1 className="text-3xl">הגדרות</h1>
      {sp.ok && <p role="status" className="rounded border-2 border-ok bg-[#EAF4EE] p-3 text-sm font-bold">נשמר.</p>}
      <section className="grid gap-4 rounded border border-line bg-white p-4 md:grid-cols-3"><h2 className="text-lg md:col-span-3">מע״מ ומשלוחים</h2>
        <F k="vat_rate" label="מע״מ (%)" type="number" /><F k="free_over" label="משלוח חינם מעל (₪)" type="number" /><F k="ship_fee" label="עלות משלוח (₪)" type="number" /></section>
      <section className="grid gap-4 rounded border border-line bg-white p-4 md:grid-cols-2"><h2 className="text-lg md:col-span-2">יצירת קשר</h2>
        <F k="whatsapp" label="וואטסאפ" ltr hint="מספר ישראלי, למשל 0501234567. הכפתורים יופיעו באתר רק אחרי מילוי." /><F k="phone" label="טלפון" ltr /><F k="email" label="אימייל" ltr /><F k="address" label="כתובת החנות" /></section>
      <section className="grid gap-4 rounded border border-line bg-white p-4"><h2 className="text-lg">פס הודעה עליון (ריק = ברירת מחדל)</h2>
        <F k="ann_he" label="עברית" /><F k="ann_en" label="English" ltr /><F k="ann_ar" label="العربية" /></section>
      <label className="flex items-center gap-3 rounded border border-line bg-white p-4 font-bold"><input type="checkbox" name="demo_banner" defaultChecked={s.demo_banner === '1'} className="h-5 w-5 accent-[#D6001C]" />הצגת פס "נתוני הדגמה" באתר (לכבות רק אחרי החלפת כל נתוני ההדגמה)</label>
      <button className="btn btn-red w-full md:w-60">שמירה</button></form>
  );
}
