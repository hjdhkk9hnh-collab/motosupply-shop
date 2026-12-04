import { query } from '@/lib/db';
export const dynamic = 'force-dynamic';
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) return new Response('not found', { status: 404 });
  const [r] = await query('SELECT glb_data FROM models3d WHERE id = $1 AND active AND glb_data IS NOT NULL', [id]);
  if (!r) return new Response('not found', { status: 404 });
  const buf = r.glb_data instanceof Uint8Array ? r.glb_data : Buffer.from(r.glb_data);
  return new Response(buf as any, { headers: { 'content-type': 'model/gltf-binary', 'cache-control': 'public, max-age=3600' } });
}
