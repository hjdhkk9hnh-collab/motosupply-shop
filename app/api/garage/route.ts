import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
export const dynamic = 'force-dynamic';
const opts = { path: '/', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' as const };
export async function POST(req: NextRequest) {
  const b = await req.json().catch(() => ({}));
  const id = Number(b.modelId), year = b.year ? Number(b.year) : null;
  const ok = Number.isInteger(id) && (await query('SELECT 1 FROM models WHERE id = $1', [id])).length > 0;
  if (!ok || (year !== null && !(year >= 1950 && year <= 2100))) return NextResponse.json({ error: 'bad' }, { status: 400 });
  const res = NextResponse.json({ ok: true });
  res.cookies.set('ms_garage', year ? `${id}:${year}` : String(id), opts);
  return res;
}
export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set('ms_garage', '', { ...opts, maxAge: 0 });
  return res;
}
