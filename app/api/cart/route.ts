import { NextRequest, NextResponse } from 'next/server';
import { priceCart } from '@/lib/orders';
import { listProducts } from '@/lib/catalog';
import { getLocale } from '@/lib/i18n';
export const dynamic = 'force-dynamic';
export async function POST(req: NextRequest) {
  const b = await req.json().catch(() => ({}));
  const items = Array.isArray(b.items) ? b.items.map((i: any) => ({ id: Number(i.id), qty: Number(i.qty) })) : [];
  const delivery = b.delivery === 'pickup' ? 'pickup' : 'courier';
  const priced = await priceCart(items, String(b.coupon || ''), delivery);
  const l = await getLocale();
  const info = priced.lines.length ? await listProducts({ l, ids: priced.lines.map(x => x.id), limit: 50 }) : [];
  return NextResponse.json({
    ...priced,
    lines: priced.lines.map(x => { const p = info.find(i => i.id === x.id); return { ...x, name: p?.name || x.name, cat: p?.catSlug || '', maker: p?.maker || '', image: p?.image || null, demo: !!p?.demo }; })
  });
}
