import { notFound } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';
import { getT } from '@/lib/i18n';
import { query } from '@/lib/db';
import { money } from '@/lib/settings';
export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'ההזמנה התקבלה', robots: { index: false } };
export default async function Done({ params }: { params: Promise<{ no: string }> }) {
  const { no } = await params; const { t } = await getT();
  const [o] = await query(`SELECT id, no, subtotal::float8 AS subtotal, discount::float8 AS discount, shipping::float8 AS shipping, total::float8 AS total FROM orders WHERE no = $1`, [no.toUpperCase()]);
  if (!o) notFound();
  const items = await query(`SELECT name, qty, unit_price::float8 AS unit, oem_number FROM order_items WHERE order_id = $1 ORDER BY id`, [o.id]);
  return (
    <div className="wrap max-w-2xl py-12">
      <p className="mb-2 font-mono text-sm font-bold text-ok">✓</p>
      <h1 className="mb-2 text-4xl">{t('d.title')}</h1>
      <p className="text-lg">{t('d.no')}: <span className="ltr font-mono font-bold text-race">{o.no}</span></p>
      <p className="mb-6 text-mute">{t('d.body')}</p>
      <ul className="divide-y divide-line rounded border border-line bg-white">
        {items.map((i, k) => <li key={k} className="flex justify-between gap-3 p-3 text-sm"><span>{i.name} × {i.qty} <span className="plate text-mute">{i.oem_number}</span></span><b>{money(i.unit * i.qty)}</b></li>)}
        <li className="flex justify-between p-3 text-lg font-extrabold"><span>{t('c.total')}</span><span>{money(o.total)}</span></li>
      </ul>
      <div className="mt-6 flex gap-3"><Link className="btn btn-red" href={`/track?no=${o.no}`}>{t('d.track')}</Link><Link className="btn btn-ghost" href="/shop">{t('c.continue')}</Link></div>
    </div>
  );
}
