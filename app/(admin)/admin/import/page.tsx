import { requireAdmin } from '@/lib/auth';
import { query } from '@/lib/db';
import { IMPORT_COLUMNS } from '@/lib/import';
import ImportForm from '@/components/ImportForm';
export default async function ImportPage() {
  await requireAdmin();
  const cats = await query('SELECT slug FROM categories ORDER BY sort');
  return (
    <div className="grid max-w-3xl gap-5">
      <h1 className="text-3xl">ייבוא מוצרים מ-CSV</h1>
      <ImportForm />
      <section className="rounded border border-line bg-white p-4 text-sm leading-relaxed">
        <h2 className="mb-2 text-lg">מבנה הקובץ</h2>
        <p className="mb-2">שורה ראשונה: שמות העמודות. חובה: <code className="ltr">oem_number, brand, name_he, price</code>. מוצר קיים (אותו יצרן, מק״ט ומצב) יעודכן, אחרת ייווצר חדש.</p>
        <pre className="ltr mb-2 overflow-x-auto rounded bg-paper p-2 font-mono text-xs" style={{ direction: 'ltr' }}>{IMPORT_COLUMNS.join(',')}</pre>
        <ul className="list-disc ps-5">
          <li><b>brand</b>: שם יצרן שקיים באתר (Yamaha, Honda...).</li>
          <li><b>category</b>: אחד מ: <span className="ltr">{cats.map(c => c.slug).join(', ')}</span></li>
          <li><b>price</b>: מחיר ללקוח כולל מע״מ. <b>cost</b>: עלות ללא מע״מ.</li>
          <li><b>condition</b>: <span className="ltr">oem</span> או <span className="ltr">aftermarket</span> (ברירת מחדל oem).</li>
          <li><b>models</b>: דגמים מופרדים ב-<span className="ltr">;</span> עם טווח שנים אופציונלי, למשל <span className="ltr">Yamaha XMAX:2017-2022; Honda PCX</span>. דגם לא מוכר יגרום לשורה להידחות.</li>
          <li><b>featured</b>, <b>kit</b>: <span className="ltr">1</span> או ריק.</li>
          <li>קבצי Excel: שמרו כ-CSV UTF-8. תמיכה ישירה ב-xlsx תתווסף בהמשך.</li>
        </ul>
      </section>
    </div>
  );
}
