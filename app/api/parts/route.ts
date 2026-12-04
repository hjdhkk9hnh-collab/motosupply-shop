import { NextRequest, NextResponse } from 'next/server';
import { listProducts } from '@/lib/catalog';
import { getLocale } from '@/lib/i18n';
export const dynamic = 'force-dynamic';
/** Products for one model + category, used by the 3D parts explorer. */
export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const model = sp.get('model') || '', cat = sp.get('cat') || '', maker = sp.get('maker') || '';
  if (!model || !cat) return NextResponse.json({ products: [] });
  const ps = await listProducts({ l: await getLocale(), maker, model, cat, limit: 8 });
  return NextResponse.json({ products: ps.map(p => ({ id: p.id, name: p.name, price: p.price, stock: p.stock, image: p.images[0] || null })) });
}
