import type { Metadata } from 'next';
import { getT } from '@/lib/i18n';
import { query } from '@/lib/db';
import { money } from '@/lib/settings';
export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'מעקב הזמנה', robots: { index: false } };
const digits = (s: string) => s.replace(/\D/g, '').replace(/^972/, '0');
export default async function Track({ searchParams }: { searchParams: Promise<{ no?: string; phone?: string }> }) {
  const { no = '', phone = '' } = await searchParams; const { t } = await getT();
  let found: any = null, items: any[] = [], tried = false;
  if (no && phone) {
    tried = true;
    const [o] = await query(`SELECT id, no, status, phone, total::float8 AS total, created_at FROM orders WHERE no = $1`, [no.trim().toUpperCase()]);
    if (o && digits(o.phone) === digits(phone)) { found = o; items = await query(`SELECT name, qty FROM order_items WHERE order_id = $1`, [o.id]); }
  }
  return (
    <div className="wrap max-w-xl py-10">
      <h1 className="mb-6 text-4xl">{t('t.title')}</h1>
      <form className="grid gap-4 rounded border border-line bg-white p-4">
        <div><label htmlFor="no" className="mb-1 block text-sm font-bold">{t('t.no')}</label><input id="no" name="no" defaultValue={no} className="field font-mono uppercase" style={{ direction: 'ltr' }} placeholder="MS-XXXXXXXXXX" /></div>
        <div><label htmlFor="phone" className="mb-1 block text-sm font-bold">{t('t.phone')}</label><input id="phone" name="phone" type="tel" defaultValue={phone} className="field" style={{ direction: 'ltr' }} /></div>
        <button className="btn">{t('t.go')}</button>
      </form>
      {tried && !found && <p role="alert" className="mt-5 font-bold text-race">{t('t.none')}</p>}
      {found && (
        <div className="mt-6 rounded border-2 border-ink bg-white p-4">
          <p className="font-mono text-sm text-mute">{found.no}</p>
          <p className="my-1 text-2xl font-extrabold">{t(`st.${found.status}`)}</p>
          <ul className="mt-3 text-sm">{items.map((i, k) => <li key={k}>{i.name} × {i.qty}</li>)}</ul>
          <p className="mt-3 font-bold">{t('c.total')}: {money(found.total)}</p>
        </div>
      )}
    </div>
  );
}
