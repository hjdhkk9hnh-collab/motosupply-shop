import Link from 'next/link';
import { requireAdmin } from '@/lib/auth';
import { query } from '@/lib/db';
import { getSettings, money } from '@/lib/settings';
export default async function Dashboard() {
  await requireAdmin();
  const vat = Number((await getSettings()).vat_rate);
  const [[a], [pf], daily, low, top, recent] = await Promise.all([
    query(`SELECT COALESCE(sum(total),0)::float8 AS rev, count(*)::int AS n FROM orders WHERE status <> 'cancelled' AND created_at > now() - interval '30 days'`),
    query(`SELECT COALESCE(sum((i.unit_price / (1 + $1::numeric / 100) - i.unit_cost) * i.qty),0)::float8 AS profit, COALESCE(sum(i.qty),0)::int AS units
             FROM order_items i JOIN orders o ON o.id = i.order_id WHERE o.status <> 'cancelled' AND o.created_at > now() - interval '30 days' AND i.unit_cost IS NOT NULL`, [vat]),
    query(`SELECT to_char(d, 'DD/MM') AS day, COALESCE(sum(o.total),0)::float8 AS v FROM generate_series(current_date - 13, current_date, '1 day') d LEFT JOIN orders o ON o.created_at::date = d AND o.status <> 'cancelled' GROUP BY d ORDER BY d`),
    query(`SELECT id, oem_number, name_he, stock FROM products WHERE active AND stock <= 3 ORDER BY stock, id LIMIT 8`),
    query(`SELECT i.name, sum(i.qty)::int AS q FROM order_items i JOIN orders o ON o.id = i.order_id WHERE o.status <> 'cancelled' AND o.created_at > now() - interval '30 days' GROUP BY i.name ORDER BY q DESC LIMIT 5`),
    query(`SELECT id, no, customer_name, total::float8 AS total, status, created_at FROM orders ORDER BY created_at DESC LIMIT 6`)
  ]);
  const max = Math.max(1, ...daily.map(d => d.v));
  const tile = (k: string, v: string) => <div className="rounded border border-line bg-white p-4"><p className="text-sm text-mute">{k}</p><p className="mt-1 text-3xl font-extrabold">{v}</p></div>;
  return (
    <div className="grid gap-6">
      <h1 className="text-3xl">לוח בקרה <span className="text-base font-normal text-mute">(30 ימים אחרונים)</span></h1>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {tile('הכנסות (כולל מע״מ)', money(a.rev))}{tile('הזמנות', String(a.n))}{tile('יחידות שנמכרו', String(pf.units))}{tile('רווח גולמי משוער', money(pf.profit))}
      </div>
      <p className="-mt-3 text-xs text-mute">הרווח מחושב ממחיר ללא מע״מ פחות עלות, רק על פריטים שהוזנה להם עלות, ולפני הנחות קופון.</p>
      <section className="rounded border border-line bg-white p-4">
        <h2 className="mb-3 text-lg">הכנסות יומיות, 14 ימים</h2>
        <div className="flex h-32 items-end gap-1.5" role="img" aria-label="הכנסות יומיות">
          {daily.map(d => <div key={d.day} className="flex flex-1 flex-col items-center gap-1"><div className="w-full bg-race" style={{ height: `${Math.max(2, (d.v / max) * 100)}%` }} title={`${d.day}: ${money(d.v)}`} /><span className="font-mono text-[9px] text-mute">{d.day.slice(0, 2)}</span></div>)}
        </div>
      </section>
      <div className="grid gap-4 md:grid-cols-3">
        <section className="rounded border border-line bg-white p-4"><h2 className="mb-2 text-lg">מלאי נמוך</h2>
          {low.length ? low.map(p => <Link key={p.id} href={`/admin/products/${p.id}`} className="flex justify-between border-b border-line py-1.5 text-sm hover:text-race"><span>{p.name_he}</span><b>{p.stock}</b></Link>) : <p className="text-sm text-mute">אין</p>}</section>
        <section className="rounded border border-line bg-white p-4"><h2 className="mb-2 text-lg">הנמכרים ביותר</h2>
          {top.length ? top.map((p, i) => <p key={i} className="flex justify-between border-b border-line py-1.5 text-sm"><span>{p.name}</span><b>{p.q}</b></p>) : <p className="text-sm text-mute">אין נתונים עדיין</p>}</section>
        <section className="rounded border border-line bg-white p-4"><h2 className="mb-2 text-lg">הזמנות אחרונות</h2>
          {recent.length ? recent.map(o => <Link key={o.id} href="/admin/orders" className="flex justify-between border-b border-line py-1.5 text-sm hover:text-race"><span>{o.customer_name}</span><b>{money(o.total)}</b></Link>) : <p className="text-sm text-mute">אין הזמנות</p>}</section>
      </div>
    </div>
  );
}
