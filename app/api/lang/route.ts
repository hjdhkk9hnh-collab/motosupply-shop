import { NextRequest, NextResponse } from 'next/server';
export async function POST(req: NextRequest) {
  const { lang } = await req.json().catch(() => ({}));
  if (!['he', 'en', 'ar'].includes(lang)) return NextResponse.json({ error: 'bad' }, { status: 400 });
  const res = NextResponse.json({ ok: true });
  res.cookies.set('lang', lang, { path: '/', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' });
  return res;
}
