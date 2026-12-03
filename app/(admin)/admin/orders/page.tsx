import { requireAdmin } from '@/lib/auth';
import { query } from '@/lib/db';
import { money } from '@/lib/settings';
import { setOrderStatus } from '../actions';
const ST: [string, string][] = [['new', 'התקבלה'], ['processing', 'בטיפול'], ['shipped', 'נשלחה'], ['ready', 'מוכנה לאיסוף'], ['delivered', 'נמסרה'], ['cancelled', 'בוטלה']];
export default async function Orders() {
  await requireAdmin();
  const orders = await query(`SELECT id, no, status, customer_name, phone, email, delivery, city, street, notes, subtotal::float8 AS subtotal, discount::float8 AS discount, shipping::float8 AS shipping, total::float8 AS total, coupon_code, created_at FROM orders ORDER BY created_at DESC LIMIT 100`);
  const items = orders.length ? await query(`SELECT order_id, name, oem_number, qty, unit_price::float8 AS unit FROM order_items WHERE order_id = ANY($1::int[]) ORDER BY id`, [orders.map(o => o.id)]) : [];
  return (
    <div className="grid gap-3">
      <h1 className="text-3xl">הזמנות</h1>
      {!orders.length && <p className="text-mute">אין הזמנות עדיין.</p>}
      {orders.map(o => (
        <details key={o.id} className="rounded border border-line bg-white">
          <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-3 p-3">
            <span className="font-mono text-sm font-bold">{o.no}</span><span className="font-bold">{o.customer_name}</span>
            <span className="text-sm text-mute">{new Date(o.created_at).toLocaleString('he-IL', { timeZone: 'Asia/Jerusalem' })}</span>
            <span className="rounded-sm bg-ink px-2 py-0.5 text-xs font-bold text-white">{ST.find(s => s[0] === o.status)?.[1]}</span><b>{money(o.total)}</b>
          </summary>
          <div className="grid gap-4 border-t border-line p-3 md:grid-cols-2">
            <div className="text-sm leading-relaxed">
              <p><b>טלפון:</b> <span className="ltr">{o.phone}</span></p>{o.email && <p><b>אימייל:</b> <span className="ltr">{o.email}</span></p>}
              <p><b>קבלה:</b> {o.delivery === 'pickup' ? 'איסוף עצמי' : `משלוח: ${o.city}, ${o.street}`}</p>{o.notes && <p><b>הערות:</b> {o.notes}</p>}
              {o.coupon_code && <p><b>קופון:</b> <span className="ltr">{o.coupon_code}</span> (−{money(o.discount)})</p>}
              <form action={setOrderStatus} className="mt-3 flex gap-2"><input type="hidden" name="id" value={o.id} />
                <select name="status" defaultValue={o.status} aria-label="סטטוס" className="field !min-h-[40px]">{ST.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select><button className="btn !min-h-[40px]">עדכון</button></form>
              <p className="mt-2 text-xs text-mute">ביטול הזמנה מחזיר את הפריטים למלאי.</p>
            </div>
            <ul className="text-sm">{items.filter(i => i.order_id === o.id).map((i, k) => <li key={k} className="flex justify-between gap-3 border-b border-line py-1.5"><span>{i.name} × {i.qty} <span className="plate text-mute">{i.oem_number}</span></span><b>{money(i.unit * i.qty)}</b></li>)}
              <li className="flex justify-between py-1.5"><span>משלוח</span><span>{money(o.shipping)}</span></li></ul>
          </div>
        </details>
      ))}
    </div>
  );
}
