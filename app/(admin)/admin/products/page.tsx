import Link from 'next/link';
import { requireAdmin } from '@/lib/auth';
import { query } from '@/lib/db';
import { money } from '@/lib/settings';
import Flash from '@/components/Flash';
export default async function Products({ searchParams }: { searchParams: Promise<{ q?: string; err?: string; ok?: string }> }) {
  await requireAdmin(); const sp = await searchParams; const q = (sp.q || '').trim().toLowerCase();
  const rows = await query(`SELECT p.id, p.sku, p.oem_number, p.name_he, p.price::float8 AS price, p.stock, p.active, mf.name AS maker, c.name_he AS cat,
      (SELECT count(*)::int FROM images i WHERE i.owner='product' AND i.owner_id=p.id) AS imgs
    FROM products p JOIN manufacturers mf ON mf.id = p.manufacturer_id LEFT JOIN categories c ON c.id = p.category_id
    WHERE ($1 = '' OR p.search_text LIKE '%' || $1 || '%') ORDER BY p.id DESC LIMIT 200`, [q]);
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-3xl">מוצרים ({rows.length})</h1><Link href="/admin/products/new" className="btn btn-red">+ מוצר חדש</Link></div>
      <Flash sp={sp} />
      <form className="flex gap-2"><input name="q" defaultValue={sp.q} placeholder="חיפוש לפי שם, מק״ט, מותג" className="field" /><button className="btn">חיפוש</button></form>
      {!rows.length && <p className="rounded border border-dashed border-line bg-white p-6 text-center text-mute">אין מוצרים עדיין. לחצו על "מוצר חדש".</p>}
      <ul className="divide-y divide-line rounded border border-line bg-white">
        {rows.map(p => (
          <li key={p.id}><Link href={`/admin/products/${p.id}`} className="flex flex-wrap items-center justify-between gap-2 p-3 hover:bg-paper">
            <span className="min-w-0"><b>{p.name_he}</b>{!p.active && <span className="ms-2 rounded bg-line px-1.5 text-xs">מושבת</span>}<br /><span className="text-xs text-mute"><span className="ltr">{p.maker}</span> · {p.cat} · {p.sku}{p.imgs === 0 && ' · ללא תמונה'}</span></span>
            <span className="text-sm"><b>{money(p.price)}</b> · מלאי {p.stock}</span></Link></li>
        ))}
      </ul>
    </div>
  );
}
