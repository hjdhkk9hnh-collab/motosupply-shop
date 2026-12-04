'use client';
import { useRef, useState } from 'react';

/** Shrinks big phone photos in the browser (max 1600px, JPEG) so uploads stay small and fast. */
async function shrink(f: File): Promise<File> {
  if (!/^image\/(jpeg|png|webp)$/.test(f.type) || f.size < 300_000) return f;
  try {
    const bmp = await createImageBitmap(f); const sc = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas'); c.width = Math.round(bmp.width * sc); c.height = Math.round(bmp.height * sc);
    c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
    const blob: Blob | null = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.86));
    return blob && blob.size < f.size ? new File([blob], f.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' }) : f;
  } catch { return f; }
}
export default function ImageInput({ name, multiple = true, label }: { name: string; multiple?: boolean; label: string }) {
  const ref = useRef<HTMLInputElement>(null);
  const [prev, setPrev] = useState<string[]>([]);
  const onChange = async () => {
    const el = ref.current!; if (!el.files?.length) { setPrev([]); return; }
    const out = await Promise.all([...el.files].map(shrink));
    const dt = new DataTransfer(); out.forEach(f => dt.items.add(f)); el.files = dt.files;
    setPrev(out.map(f => URL.createObjectURL(f)));
  };
  return (
    <div>
      <label className="mb-1 block text-sm font-bold">{label}</label>
      <input ref={ref} type="file" name={name} accept="image/jpeg,image/png,image/webp" multiple={multiple} onChange={onChange} className="field !py-2" />
      {prev.length > 0 && <div className="mt-2 flex flex-wrap gap-2">{/* eslint-disable-next-line @next/next/no-img-element */}{prev.map(s => <img key={s} src={s} alt="" className="h-16 w-16 rounded border border-line object-cover" />)}</div>}
    </div>
  );
}
