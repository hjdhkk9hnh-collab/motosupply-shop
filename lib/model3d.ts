import { query } from './db';
import type { Locale } from './i18n';
import type { Hotspot, ColorOpt } from '@/components/Viewer3D';

/** Returns the 3D asset for a model ONLY if the owner uploaded a real, licensed .glb. Otherwise null: the viewer is not shown. */
export async function get3D(maker: string, model: string, l: Locale) {
  const [m] = await query(
    `SELECT d.id, d.glb_url, (d.glb_data IS NOT NULL) AS has_data, d.license, mo.name FROM models3d d JOIN models mo ON mo.id = d.model_id JOIN manufacturers mf ON mf.id = mo.manufacturer_id
      WHERE d.active AND mf.slug = $1 AND mo.slug = $2 AND (d.glb_url IS NOT NULL OR d.glb_data IS NOT NULL)`, [maker, model]);
  if (!m) return null;
  const pick = (r: any) => r[`label_${l}`] || r.label_he;
  const hs = await query('SELECT * FROM model3d_hotspots WHERE model3d_id = $1 ORDER BY id', [m.id]);
  const cs = await query('SELECT * FROM model3d_colors WHERE model3d_id = $1 ORDER BY id', [m.id]);
  return {
    src: m.glb_url || `/glb/${m.id}`, license: m.license as string, modelName: m.name as string,
    hotspots: hs.map(h => ({ id: h.id, label: pick(h), position: h.position, normal: h.normal, cat: h.category_slug })) as Hotspot[],
    colors: cs.map(c => ({ id: c.id, label: pick(c), hex: c.hex, material: c.material })) as ColorOpt[]
  };
}
