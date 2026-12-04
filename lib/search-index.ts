import type { Q } from './db';

/** Rebuilds the denormalized search_text column (names in 3 languages, OEM number, category, brand, compatible models). */
export async function refreshSearchText(q: Q, ids?: number[]) {
  await q(
    `UPDATE products p SET search_text = lower(concat_ws(' ',
        p.name_he, p.name_en, p.name_ar, p.oem_number, p.oem_norm, p.sku, p.color,
        (SELECT concat_ws(' ', c.name_he, c.name_en, c.name_ar) FROM categories c WHERE c.id = p.category_id),
        (SELECT mf.name FROM manufacturers mf WHERE mf.id = p.manufacturer_id),
        (SELECT string_agg(mo.name || ' ' || mm.name, ' ') FROM fitments f
           JOIN models mo ON mo.id = f.model_id JOIN manufacturers mm ON mm.id = mo.manufacturer_id
          WHERE f.product_id = p.id)))
      WHERE ($1::int[] IS NULL OR p.id = ANY($1::int[]))`,
    [ids && ids.length ? ids : null]
  );
}
