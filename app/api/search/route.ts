import { NextRequest, NextResponse } from 'next/server';
import { getLocale } from '@/lib/i18n';
import { searchProducts, searchModels } from '@/lib/catalog';
export const dynamic = 'force-dynamic';
export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get('q') || '';
  if (q.trim().length < 2) return NextResponse.json({ products: [], models: [] });
  const l = await getLocale();
  const [products, models] = await Promise.all([searchProducts(q, l, 6), searchModels(q)]);
  return NextResponse.json({
    products: products.map(p => ({ id: p.id, name: p.name, oem: p.oem, price: p.price, maker: p.maker, demo: p.demo })),
    models
  });
}
