import Link from 'next/link';
import { requireAdmin } from '@/lib/auth';
import { query } from '@/lib/db';
import { money } from '@/lib/settings';
import { normalizeOem } from '@/lib/oem';
const PAGE = 50;
export default async function Products({ searchParams }: { searchParams: Promise<{ q?: string; p?: string }> }) {
  await requireAdmin();
  const { q = '', p = '1' } = await searchParams; const page = Math.max(1, Number(p) || 1);
  const like = `%${q.toLowerCase().replace(/[\\%_]/g, m => '\\' + m)}%`;
  const rows = await query(
    `SELECT p.id, p.oem_number, p.name_he, p.price::float8 AS price, p.cost::float8 AS cost, p.stock, p.active, p.is_demo, p.condition, mf.name AS maker
       FROM products p JOIN manufacturers mf ON mf.id = p.manufacturer_id
      WHERE ($1 = '%%' OR p.search_text LIKE $1 OR p.oem_norm LIKE '%' || $2 || '%') ORDER BY p.id DESC LIMIT ${PAGE + 1} OFFSET $3`, [like, normalizeOem(q) || '@@', (page - 1) * PAGE]);
  const more = rows.length > PAGE;
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h1 className="text-3xl">מוצרים</h1><Link href="/admin/products/new" className="btn btn-red">+ מוצר חדש</Link></div>
      <form className="mb-4 flex gap-2"><input name="q" defaultValue={q} placeholder="חיפוש לפי מק״ט או שם" className="field max-w-md" /><button className="btn">חיפוש</button></form>
      <div className="overflow-x-auto rounded border border-line bg-white">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="bg-paper text-start text-mute"><tr>{['מק״ט', 'שם', 'יצרן', 'מחיר', 'עלות', 'רווח', 'מלאי', ''].map(h => <th key={h} className="p-2.5 text-start font-medium">{h}</th>)}</tr></thead>
          <tbody>{rows.slice(0, PAGE).map(r => {
            const margin = r.cost != null && r.price > 0 ? Math.round(((r.price / 1.18 - r.cost) / (r.price / 1.18)) * 100) : null;
            return (
              <tr key={r.id} className={`border-t border-line ${r.active ? '' : 'opacity-50'}`}>
                <td className="p-2.5"><span className="plate">{r.oem_number}</span>{r.is_demo && <span className="ms-2 text-xs font-bold text-race">דוגמה</span>}{r.condition === 'aftermarket' && <span className="ms-2 text-xs font-bold text-warn">תחליפי</span>}</td>
                <td className="p-2.5 font-bold">{r.name_he}</td><td className="p-2.5">{r.maker}</td><td className="p-2.5">{money(r.price)}</td><td className="p-2.5">{r.cost != null ? money(r.cost) : '—'}</td>
                <td className="p-2.5">{margin != null ? `${margin}%` : '—'}</td><td className={`p-2.5 font-bold ${r.stock <= 3 ? 'text-race' : ''}`}>{r.stock}</td>
                <td className="p-2.5"><Link href={`/admin/products/${r.id}`} className="font-bold underline">עריכה</Link></td>
              </tr>);
          })}</tbody>
        </table>
      </div>
      <div className="mt-4 flex gap-3">{page > 1 && <Link className="btn btn-ghost" href={`/admin/products?q=${encodeURIComponent(q)}&p=${page - 1}`}>הקודם</Link>}{more && <Link className="btn btn-ghost" href={`/admin/products?q=${encodeURIComponent(q)}&p=${page + 1}`}>הבא</Link>}</div>
    </div>
  );
}
