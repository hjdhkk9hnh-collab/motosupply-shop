import crypto from 'node:crypto';
import { query, tx, type Q } from './db';
import { loadSettings } from './settings';

export type CartLine = { id: number; qty: number };
export type PricedLine = { id: number; sku: string; oem: string; name: string; qty: number; unit: number; cost: number | null; stock: number; ok: boolean };
export type Priced = { lines: PricedLine[]; subtotal: number; discount: number; shipping: number; total: number; couponOk: boolean | null; shipLeft: number; unavailable: boolean };

const round = (n: number) => Math.round(n * 100) / 100;
export async function lookupCoupon(q: Q, code: string, subtotal: number) {
  if (!code) return null;
  const [c] = await q(`SELECT code, kind, value::float8 AS value, min_total::float8 AS min_total, max_uses, uses FROM coupons WHERE code = upper($1) AND active AND (expires_at IS NULL OR expires_at >= current_date)`, [code.trim()]);
  if (!c || subtotal < c.min_total || (c.max_uses != null && c.uses >= c.max_uses)) return null;
  return c as { code: string; kind: 'percent' | 'fixed'; value: number };
}
/** Prices a cart from the DATABASE. The browser's prices are never trusted. */
export async function priceCart(items: CartLine[], coupon: string, delivery: 'courier' | 'pickup', q: Q = query, lock = false): Promise<Priced> {
  const merged = new Map<number, number>(); // the same product listed twice must not bypass the stock check
  for (const i of items) if (Number.isInteger(i.id) && Number.isInteger(i.qty) && i.qty > 0 && i.qty <= 20) merged.set(i.id, Math.min(20, (merged.get(i.id) || 0) + i.qty));
  const clean = [...merged].map(([id, qty]) => ({ id, qty })).slice(0, 50);
  const ids = clean.map(i => i.id);
  const rows = ids.length
    ? await q(`SELECT id, sku, oem_number, name_he, price::float8 AS price, cost::float8 AS cost, stock FROM products WHERE id = ANY($1::int[]) AND active ${lock ? 'FOR UPDATE' : ''}`, [ids])
    : [];
  const lines: PricedLine[] = clean.flatMap(i => {
    const r = rows.find(x => x.id === i.id);
    return r ? [{ id: r.id, sku: r.sku, oem: r.oem_number, name: r.name_he, qty: i.qty, unit: r.price, cost: r.cost, stock: r.stock, ok: r.stock >= i.qty }] : [];
  });
  const s = await loadSettings(q);
  const subtotal = round(lines.reduce((a, l) => a + l.unit * l.qty, 0));
  const c = await lookupCoupon(q, coupon, subtotal);
  const discount = c ? round(Math.min(subtotal, c.kind === 'percent' ? subtotal * c.value / 100 : c.value)) : 0;
  const after = subtotal - discount, free = Number(s.free_over), fee = Number(s.ship_fee);
  const shipping = delivery === 'pickup' || subtotal === 0 || after >= free ? 0 : fee;
  return { lines, subtotal, discount, shipping, total: round(after + shipping), couponOk: coupon ? !!c : null, shipLeft: Math.max(0, round(free - after)), unavailable: lines.some(l => !l.ok) };
}

export type OrderInput = { name: string; phone: string; email: string; delivery: 'courier' | 'pickup'; city: string; street: string; notes: string; coupon: string; items: CartLine[] };
export const orderNo = () => 'MS-' + crypto.randomBytes(5).toString('hex').toUpperCase();

export async function createOrder(o: OrderInput): Promise<{ no: string } | { error: string }> {
  return tx(async q => {
    const p = await priceCart(o.items, o.coupon, o.delivery, q, true);
    if (!p.lines.length) return { error: 'empty' };
    if (p.unavailable) return { error: 'stock' };
    const no = orderNo();
    const [ord] = await q(
      `INSERT INTO orders (no, customer_name, phone, email, delivery, city, street, notes, payment_method, subtotal, discount, shipping, total, coupon_code)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'cod',$9,$10,$11,$12,$13) RETURNING id`,
      [no, o.name, o.phone, o.email || null, o.delivery, o.city || null, o.street || null, o.notes || null, p.subtotal, p.discount, p.shipping, p.total, p.couponOk ? o.coupon.trim().toUpperCase() : null]);
    for (const l of p.lines) {
      await q(`INSERT INTO order_items (order_id, product_id, sku, oem_number, name, qty, unit_price, unit_cost) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`, [ord.id, l.id, l.sku, l.oem, l.name, l.qty, l.unit, l.cost]);
      await q(`UPDATE products SET stock = stock - $2, updated_at = now() WHERE id = $1`, [l.id, l.qty]);
    }
    if (p.couponOk) await q(`UPDATE coupons SET uses = uses + 1 WHERE code = upper($1)`, [o.coupon.trim()]);
    return { no };
  });
}
