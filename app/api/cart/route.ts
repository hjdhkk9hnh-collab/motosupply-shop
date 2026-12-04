import { NextRequest, NextResponse } from 'next/server';
import { priceCart } from '@/lib/orders';
import { listProducts, listKits } from '@/lib/catalog';
import { getLocale } from '@/lib/i18n';
export const dynamic = 'force-dynamic';
export async function POST(req: NextRequest) {
  const b = await req.json().catch(() => ({}));
  const items = Array.isArray(b.items) ? b.items.map((i: any) => ({ id: Number(i.id), qty: Number(i.qty) })) : [];
  const delivery = b.delivery === 'pickup' ? 'pickup' : 'courier';
  const priced = await priceCart(items, String(b.coupon || ''), delivery);
  const l = await getLocale();
  const pids = priced.lines.filter(x => x.kind === 'product').map(x => x.ref), kids = priced.lines.filter(x => x.kind === 'kit').map(x => x.ref);
  const [ps, ks] = await Promise.all([pids.length ? listProducts({ l, ids: pids, limit: 50 }) : [], kids.length ? listKits({ l, ids: kids, limit: 50 }) : []]);
  return NextResponse.json({
    ...priced,
    lines: priced.lines.map(x => {
      const p = x.kind === 'product' ? ps.find(i => i.id === x.ref) : null, k = x.kind === 'kit' ? ks.find(i => i.id === x.ref) : null;
      return { ...x, name: p?.name || k?.name || x.name, maker: p?.maker || k?.maker || '', image: (p?.images[0] || k?.images[0]) ?? null, href: x.kind === 'kit' ? `/kit/${x.ref}` : `/product/${x.ref}` };
    })
  });
}
