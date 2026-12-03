import { cache } from 'react';
import { query, type Q } from './db';

export const DEFAULTS = {
  vat_rate: '18', free_over: '500', ship_fee: '39',
  whatsapp: '', phone: '', email: '', address: '',
  ann_he: '', ann_en: '', ann_ar: '', demo_banner: '1'
} as const;
export type Settings = Record<keyof typeof DEFAULTS, string>;

/** Pass the transaction's `q` when inside a transaction (an embedded single-connection DB would otherwise wait on itself). */
export async function loadSettings(q: Q = query): Promise<Settings> {
  const rows = await q('SELECT key, value FROM settings');
  const out: Settings = { ...DEFAULTS };
  for (const r of rows) if (r.key in DEFAULTS) (out as any)[r.key] = r.value;
  return out;
}
export const getSettings = cache(() => loadSettings());
export const money = (n: number) => '₪' + Number(n).toLocaleString('en-US', { maximumFractionDigits: 2 });
