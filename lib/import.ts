import { tx, type Q } from './db';
import { normalizeOem } from './oem';
import { refreshSearchText } from './search-index';

/** Minimal RFC-4180 CSV parser: quotes, escaped quotes, CRLF, BOM, comma or semicolon delimiter. */
export function parseCsv(text: string): string[][] {
  const t = text.replace(/^﻿/, '');
  const first = t.split(/\r?\n/)[0] || '';
  const d = (first.match(/;/g) || []).length > (first.match(/,/g) || []).length ? ';' : ',';
  const rows: string[][] = []; let row: string[] = [], cur = '', q = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) { if (c === '"') { if (t[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
    else if (c === '"') q = true;
    else if (c === d) { row.push(cur); cur = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && t[i + 1] === '\n') i++; row.push(cur); cur = ''; if (row.some(x => x.trim())) rows.push(row); row = []; }
    else cur += c;
  }
  row.push(cur); if (row.some(x => x.trim())) rows.push(row);
  return rows;
}
export const IMPORT_COLUMNS = ['oem_number', 'brand', 'name_he', 'name_en', 'name_ar', 'category', 'price', 'old_price', 'cost', 'stock', 'condition', 'supplier', 'image_url', 'models', 'featured', 'kit'];
export type ImportReport = { created: number; updated: number; errors: string[]; total: number };
const num = (v: string | undefined) => { if (v == null || v.trim() === '') return null; const n = Number(v.replace(/[₪,\s]/g, '')); return Number.isFinite(n) ? n : NaN; };
const bool = (v: string | undefined) => /^(1|true|yes|כן)$/i.test((v || '').trim());

/** models cell: "Yamaha XMAX:2017-2022; Honda PCX" (maker optional if unambiguous, years optional). */
async function resolveModels(q: Q, cell: string, brandHint: string) {
  const out: { id: number; yf: number | null; yt: number | null }[] = [], bad: string[] = [];
  for (const part of cell.split(';').map(s => s.trim()).filter(Boolean)) {
    const [nameRaw, yrs] = part.split(':').map(s => s.trim());
    const m = yrs && /^(\d{4})?\s*[-–]\s*(\d{4})?$/.exec(yrs);
    const rows = await q(`SELECT mo.id FROM models mo JOIN manufacturers mf ON mf.id = mo.manufacturer_id
        WHERE lower(mf.name || ' ' || mo.name) = lower($1) OR (lower(mo.name) = lower($1) AND lower(mf.name) = lower($2)) OR lower(mf.slug || '-' || mo.slug) = lower($1)`, [nameRaw, brandHint]);
    if (rows.length !== 1) { bad.push(nameRaw); continue; }
    out.push({ id: rows[0].id, yf: m && m[1] ? Number(m[1]) : null, yt: m && m[2] ? Number(m[2]) : null });
  }
  return { out, bad };
}

export async function importCsv(text: string): Promise<ImportReport> {
  const rows = parseCsv(text);
  const rep: ImportReport = { created: 0, updated: 0, errors: [], total: Math.max(0, rows.length - 1) };
  if (rows.length < 2) { rep.errors.push('הקובץ ריק או חסרות שורות נתונים.'); return rep; }
  const head = rows[0].map(h => h.trim().toLowerCase());
  for (const need of ['oem_number', 'brand', 'name_he', 'price']) if (!head.includes(need)) { rep.errors.push(`חסרה עמודה חובה: ${need}`); return rep; }
  const ids: number[] = [];
  await tx(async q => {
    const makers = await q('SELECT id, lower(name) AS n FROM manufacturers');
    const cats = await q('SELECT id, slug FROM categories');
    for (let i = 1; i < rows.length; i++) {
      const r = Object.fromEntries(head.map((h, j) => [h, (rows[i][j] ?? '').trim()]));
      const line = i + 1, err = (m: string) => rep.errors.push(`שורה ${line}: ${m}`);
      const oem = r.oem_number, norm = normalizeOem(oem);
      const mk = makers.find(m => m.n === r.brand.toLowerCase());
      const price = num(r.price), cost = num(r.cost), old = num(r.old_price), stock = num(r.stock) ?? 0;
      const cond = (r.condition || 'oem').toLowerCase();
      if (!norm) { err('חסר מק״ט'); continue; }
      if (!mk) { err(`יצרן לא מוכר "${r.brand}" (הוסיפו אותו בדף "אופנועים")`); continue; }
      if (!r.name_he) { err('חסר שם בעברית'); continue; }
      if (price == null || Number.isNaN(price) || price < 0) { err('מחיר לא תקין'); continue; }
      if ((cost != null && Number.isNaN(cost)) || (old != null && Number.isNaN(old)) || !Number.isInteger(stock) || stock < 0) { err('עלות, מחיר קודם או מלאי לא תקינים'); continue; }
      if (cond !== 'oem' && cond !== 'aftermarket') { err('condition חייב להיות oem או aftermarket'); continue; }
      const cat = r.category ? cats.find(c => c.slug === r.category.toLowerCase()) : null;
      if (r.category && !cat) { err(`קטגוריה לא מוכרת "${r.category}"`); continue; }
      let supId: number | null = null;
      if (r.supplier) { const [s] = await q(`SELECT id FROM suppliers WHERE lower(name) = lower($1)`, [r.supplier]); supId = s ? s.id : (await q(`INSERT INTO suppliers (name) VALUES ($1) RETURNING id`, [r.supplier]))[0].id; }
      const { out: fits, bad } = r.models ? await resolveModels(q, r.models, r.brand) : { out: [], bad: [] as string[] };
      if (bad.length) { err(`דגמים לא מזוהים: ${bad.join(', ')}`); continue; }
      const [p] = await q(
        `INSERT INTO products (sku, oem_number, oem_norm, manufacturer_id, category_id, condition, name_he, name_en, name_ar, price, old_price, cost, supplier_id, stock, image_url, featured, kit)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)
         ON CONFLICT (manufacturer_id, oem_norm, condition) DO UPDATE SET
           oem_number = EXCLUDED.oem_number, category_id = COALESCE(EXCLUDED.category_id, products.category_id), name_he = EXCLUDED.name_he,
           name_en = COALESCE(EXCLUDED.name_en, products.name_en), name_ar = COALESCE(EXCLUDED.name_ar, products.name_ar),
           price = EXCLUDED.price, old_price = EXCLUDED.old_price, cost = COALESCE(EXCLUDED.cost, products.cost), supplier_id = COALESCE(EXCLUDED.supplier_id, products.supplier_id),
           stock = EXCLUDED.stock, image_url = COALESCE(EXCLUDED.image_url, products.image_url), featured = EXCLUDED.featured, kit = EXCLUDED.kit, is_demo = false, updated_at = now()
         RETURNING id, (xmax = 0) AS inserted`,
        [`${r.brand.slice(0, 3).toUpperCase()}-${norm}${cond === 'aftermarket' ? '-AM' : ''}`, oem, norm, mk.id, cat?.id ?? null, cond, r.name_he, r.name_en || null, r.name_ar || null, price, old, cost, supId, stock, r.image_url || null, bool(r.featured), bool(r.kit)]);
      p.inserted ? rep.created++ : rep.updated++;
      ids.push(p.id);
      if (r.models) {
        await q('DELETE FROM fitments WHERE product_id = $1', [p.id]);
        for (const f of fits) await q(`INSERT INTO fitments (product_id, model_id, year_from, year_to) VALUES ($1,$2,$3,$4) ON CONFLICT (product_id, model_id) DO UPDATE SET year_from = EXCLUDED.year_from, year_to = EXCLUDED.year_to`, [p.id, f.id, f.yf, f.yt]);
      }
    }
    // each row is all-or-nothing on validation; valid rows are kept, invalid rows are listed in the report
    for (let k = 0; k < ids.length; k += 500) await refreshSearchText(q, ids.slice(k, k + 500));
  });
  return rep;
}
