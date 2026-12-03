import { requireAdmin } from '@/lib/auth';
import { query } from '@/lib/db';
import { addSupplier } from '../actions';
export default async function Suppliers() {
  await requireAdmin();
  const rows = await query(`SELECT s.id, s.name, s.contact, s.notes, (SELECT count(*)::int FROM products p WHERE p.supplier_id = s.id) AS n FROM suppliers s ORDER BY s.name`);
  return (
    <div className="grid max-w-3xl gap-5"><h1 className="text-3xl">ספקים</h1>
      <form action={addSupplier} className="grid gap-3 rounded border border-line bg-white p-4 md:grid-cols-3">
        <input name="name" aria-label="שם ספק" placeholder="שם ספק" className="field" required /><input name="contact" aria-label="איש קשר" placeholder="איש קשר / טלפון" className="field" /><input name="notes" aria-label="הערות" placeholder="הערות" className="field" /><button className="btn md:col-span-3">הוספת ספק</button></form>
      <ul className="divide-y divide-line rounded border border-line bg-white">{rows.map(r => <li key={r.id} className="flex justify-between gap-3 p-3 text-sm"><span><b>{r.name}</b> {r.contact && <span className="text-mute">· {r.contact}</span>}</span><span className="text-mute">{r.n} מוצרים</span></li>)}</ul>
    </div>
  );
}
