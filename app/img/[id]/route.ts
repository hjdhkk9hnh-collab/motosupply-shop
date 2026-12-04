import { query } from '@/lib/db';
export const dynamic = 'force-dynamic';
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) return new Response('not found', { status: 404 });
  const [r] = await query('SELECT mime, data FROM images WHERE id = $1', [id]);
  if (!r) return new Response('not found', { status: 404 });
  const buf = r.data instanceof Uint8Array ? r.data : Buffer.from(r.data);
  return new Response(buf as any, { headers: { 'content-type': r.mime, 'cache-control': 'public, max-age=31536000, immutable', 'x-content-type-options': 'nosniff' } });
}
