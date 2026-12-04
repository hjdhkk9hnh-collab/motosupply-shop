'use client';
import { useEffect, useRef, useState } from 'react';

/** Admin helper: click the model to place a hotspot; also lists the material names inside the file (needed for color swatches). */
export default function HotspotPicker({ src, existing }: { src: string; existing: { id: number; position: string; normal: string; label: string }[] }) {
  const ref = useRef<any>(null);
  const [ready, setReady] = useState(false);
  const [mats, setMats] = useState<string[]>([]);
  const [pt, setPt] = useState<{ position: string; normal: string } | null>(null);
  const [err, setErr] = useState('');
  useEffect(() => { import('@google/model-viewer').then(() => setReady(true)).catch(() => setErr('לא ניתן לטעון את מנוע התלת־ממד')); }, []);
  useEffect(() => {
    const mv = ref.current; if (!mv) return;
    const load = () => setMats((mv.model?.materials || []).map((m: any) => m.name));
    const bad = () => setErr('הקובץ לא נטען. בדקו את הכתובת או את הקובץ.');
    mv.addEventListener('load', load); mv.addEventListener('error', bad);
    return () => { mv.removeEventListener('load', load); mv.removeEventListener('error', bad); };
  }, [ready]);
  const click = (e: React.MouseEvent) => {
    const mv = ref.current; if (!mv?.positionAndNormalFromPoint) return;
    const hit = mv.positionAndNormalFromPoint(e.clientX, e.clientY);
    if (!hit) return;
    const f = (v: any) => `${v.x.toFixed(4)}m ${v.y.toFixed(4)}m ${v.z.toFixed(4)}m`, g = (v: any) => `${v.x.toFixed(3)} ${v.y.toFixed(3)} ${v.z.toFixed(3)}`;
    setPt({ position: f(hit.position), normal: g(hit.normal) });
  };
  return (
    <div className="grid gap-3">
      <div className="relative mx-auto aspect-[4/3] max-h-[60vh] w-full overflow-hidden rounded border-2 border-ink bg-[#EDEDEA]">
        {ready && <model-viewer ref={ref} src={src} camera-controls touch-action="pan-y" onClick={click} style={{ width: '100%', height: '100%' }}>
          {existing.map(h => <span key={h.id} slot={`hotspot-e${h.id}`} data-position={h.position} data-normal={h.normal} className="block h-3 w-3 rounded-full border-2 border-white bg-ink" title={h.label} />)}
          {pt && <span slot="hotspot-new" data-position={pt.position} data-normal={pt.normal} className="block h-4 w-4 rounded-full border-2 border-white bg-race" />}
        </model-viewer>}
        {err && <p className="absolute inset-0 grid place-items-center p-4 text-center text-sm font-bold text-race">{err}</p>}
      </div>
      <p className="text-sm text-mute">גררו לסיבוב. הקישו על נקודה במודל כדי לסמן אותה (נקודה אדומה), ואז מלאו תווית ושמרו.</p>
      <input type="hidden" name="position" value={pt?.position || ''} /><input type="hidden" name="normal" value={pt?.normal || ''} />
      <p className="text-xs">{pt ? `נבחרה נקודה: ${pt.position}` : 'לא נבחרה נקודה'}</p>
      {mats.length > 0 && <p className="text-xs text-mute">שמות החומרים בקובץ (לצבעים): <span className="ltr font-mono">{mats.join(' · ')}</span></p>}
    </div>
  );
}
