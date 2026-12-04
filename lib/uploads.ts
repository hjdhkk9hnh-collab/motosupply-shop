import type { Q } from './db';

const MAX_IMG = 4 * 1024 * 1024;
/** Detect type from the file's own bytes (never trust the browser's mime). SVG is refused on purpose (script risk). */
export function sniffImage(b: Buffer): string | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png';
  if (b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP') return 'image/webp';
  if (b.subarray(0, 4).toString() === 'GIF8') return 'image/gif';
  return null;
}
export const isGlb = (b: Buffer) => b.length > 12 && b.subarray(0, 4).toString() === 'glTF';
export const MAX_GLB = 4 * 1024 * 1024;

export async function saveImages(q: Q, owner: 'product' | 'kit' | 'banner', ownerId: number, files: FormDataEntryValue[]): Promise<string | null> {
  let pos = Number((await q(`SELECT COALESCE(max(pos),0)+1 AS n FROM images WHERE owner=$1 AND owner_id=$2`, [owner, ownerId]))[0].n);
  for (const f of files) {
    if (!(f instanceof File) || !f.size) continue;
    if (f.size > MAX_IMG) return `התמונה ${f.name} גדולה מ-4MB.`;
    const buf = Buffer.from(await f.arrayBuffer()); const mime = sniffImage(buf);
    if (!mime) return `הקובץ ${f.name} אינו תמונה נתמכת (JPG, PNG, WEBP).`;
    await q(`INSERT INTO images (owner, owner_id, pos, mime, data) VALUES ($1,$2,$3,$4,$5)`, [owner, ownerId, pos++, mime, buf]);
  }
  return null;
}
