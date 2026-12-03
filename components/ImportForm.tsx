'use client';
import { useActionState } from 'react';
import { runImport } from '@/app/(admin)/admin/actions';
import type { ImportReport } from '@/lib/import';
export default function ImportForm() {
  const [rep, act, pending] = useActionState<ImportReport | null, FormData>(runImport, null);
  return (
    <form action={act} className="grid gap-3 rounded border border-line bg-white p-4">
      <label htmlFor="file" className="text-sm font-bold">קובץ CSV (UTF-8)</label>
      <input id="file" name="file" type="file" accept=".csv,text/csv" className="field" required />
      <button className="btn btn-red w-full md:w-60" disabled={pending}>{pending ? 'מייבא…' : 'ייבוא'}</button>
      {rep && (
        <div role="status" className="rounded border-2 border-ink p-3 text-sm">
          <p className="font-bold">נוצרו {rep.created}, עודכנו {rep.updated}, מתוך {rep.total} שורות. {rep.errors.length ? `${rep.errors.length} שגיאות:` : ''}</p>
          {rep.errors.length > 0 && <ul className="mt-2 max-h-64 list-disc overflow-auto ps-5 text-race">{rep.errors.slice(0, 200).map((e, i) => <li key={i}>{e}</li>)}</ul>}
        </div>
      )}
    </form>
  );
}
