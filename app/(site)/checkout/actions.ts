'use server';
import { createOrder } from '@/lib/orders';

export type OrderState = { no?: string; errors?: Record<string, string>; error?: 'stock' | 'empty' | 'server' };
export async function submitOrder(_prev: OrderState, fd: FormData): Promise<OrderState> {
  const g = (k: string) => String(fd.get(k) ?? '').trim().slice(0, 300);
  const delivery = g('delivery') === 'pickup' ? 'pickup' : 'courier';
  const errors: Record<string, string> = {};
  const phone = g('phone').replace(/[\s\-()]/g, '');
  if (g('name').length < 2) errors.name = 'required';
  if (!/^(\+?972|0)[0-9]{8,9}$/.test(phone)) errors.phone = 'phone';
  if (g('email') && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(g('email'))) errors.email = 'phone';
  if (delivery === 'courier') { if (!g('city')) errors.city = 'required'; if (!g('street')) errors.street = 'required'; }
  if (Object.keys(errors).length) return { errors };
  let items: { id: number; qty: number }[] = [];
  try { items = JSON.parse(g('items') || '[]').map((i: any) => ({ id: Number(i.id), qty: Number(i.qty) })); } catch {}
  try {
    const r = await createOrder({ name: g('name'), phone, email: g('email'), delivery, city: g('city'), street: g('street'), notes: g('notes'), coupon: g('coupon'), items });
    return 'no' in r ? { no: r.no } : { error: r.error === 'stock' ? 'stock' : 'empty' };
  } catch (e) { console.error('order failed', e); return { error: 'server' }; }
}
