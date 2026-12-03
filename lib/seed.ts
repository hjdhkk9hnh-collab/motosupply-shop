// Demo catalog. EVERY part here is a placeholder: part numbers are DEMO-xxxx, and prices, stock,
// costs and compatibility are invented for layout testing. Replace with real data via the admin CSV import.
import type { Q } from './db';
import { normalizeOem } from './oem';
import { refreshSearchText } from './search-index';

const MANUFACTURERS: [string, string][] = [['yamaha', 'Yamaha'], ['honda', 'Honda'], ['kawasaki', 'Kawasaki'], ['suzuki', 'Suzuki']];
// [manufacturer, slug, name, segment]
const MODELS: [string, string, string, string][] = [
  ['yamaha', 'tmax', 'TMAX', 'scooter'], ['yamaha', 'xmax', 'XMAX', 'scooter'], ['yamaha', 'mt-07', 'MT-07', 'bike'], ['yamaha', 'mt-09', 'MT-09', 'bike'],
  ['yamaha', 'r1', 'R1', 'bike'], ['yamaha', 'r7', 'R7', 'bike'], ['yamaha', 'r3', 'R3', 'bike'], ['yamaha', 'tracer', 'Tracer', 'bike'],
  ['honda', 'x-adv', 'X-ADV', 'scooter'], ['honda', 'forza', 'Forza', 'scooter'], ['honda', 'adv', 'ADV', 'scooter'], ['honda', 'pcx', 'PCX', 'scooter'],
  ['honda', 'cb650r', 'CB650R', 'bike'], ['honda', 'cbr650r', 'CBR650R', 'bike'], ['honda', 'africa-twin', 'Africa Twin', 'bike'],
  ['kawasaki', 'ninja', 'Ninja', 'bike'], ['kawasaki', 'z650', 'Z650', 'bike'], ['kawasaki', 'z900', 'Z900', 'bike'], ['kawasaki', 'versys', 'Versys', 'bike'], ['kawasaki', 'zx', 'ZX', 'bike'],
  ['suzuki', 'gsx-r', 'GSX-R', 'bike'], ['suzuki', 'gsx-s', 'GSX-S', 'bike'], ['suzuki', 'v-strom', 'V-Strom', 'bike'], ['suzuki', 'hayabusa', 'Hayabusa', 'bike'], ['suzuki', 'burgman', 'Burgman', 'scooter']
];
// [slug, he, en, ar]
export const CATEGORIES: [string, string, string, string][] = [
  ['engine', 'חלקי מנוע', 'Engine parts', 'قطع المحرك'],
  ['filters', 'מסנני שמן ואוויר', 'Oil and air filters', 'فلاتر الزيت والهواء'],
  ['brakes', 'רפידות ודיסקים', 'Brake pads and discs', 'بطانات وأقراص الفرامل'],
  ['body', 'פלסטיקות ופאנלים', 'Body panels and plastics', 'ألواح وبلاستيك الهيكل'],
  ['kits', 'ערכות טיפול', 'Maintenance kits', 'أطقم الصيانة'],
  ['transmission', 'תמסורת', 'Transmission parts', 'قطع ناقل الحركة'],
  ['electrical', 'חשמל', 'Electrical components', 'المكونات الكهربائية'],
  ['suspension', 'מתלים', 'Suspension', 'نظام التعليق'],
  ['wheels', 'גלגלים וחישוקים', 'Wheels and rims', 'العجلات والجنوط'],
  ['cooling', 'מערכת קירור', 'Cooling systems', 'أنظمة التبريد'],
  ['exhaust', 'מערכת פליטה', 'Exhaust components', 'قطع العادم'],
  ['accessories', 'אביזרים', 'Accessories', 'الملحقات']
];
type Opt = 'f' | 'k' | { old: number };
// [maker, [model slugs], category, he, en, ar, price, stock, ...opts]
const DEMO: [string, string[], string, string, string, string, number, number, ...Opt[]][] = [
  ['yamaha', ['xmax'], 'brakes', 'רפידות בלם קדמיות', 'Front brake pads', 'بطانات الفرامل الأمامية', 189, 12, 'f'],
  ['yamaha', ['xmax'], 'filters', 'מסנן שמן', 'Oil filter', 'فلتر الزيت', 39, 40, 'f'],
  ['yamaha', ['xmax'], 'filters', 'מסנן אוויר', 'Air filter', 'فلتر الهواء', 119, 8],
  ['yamaha', ['xmax'], 'transmission', 'רצועת הינע', 'Drive belt', 'سير الدفع', 329, 6, 'f', { old: 369 }],
  ['yamaha', ['tmax'], 'brakes', 'דיסק בלם קדמי', 'Front brake disc', 'قرص الفرامل الأمامي', 649, 3],
  ['yamaha', ['tmax'], 'transmission', 'ערכת משקולות ויריאטור', 'Variator roller set', 'طقم رولات الفاريتور', 219, 9],
  ['yamaha', ['tmax'], 'kits', 'ערכת טיפול תקופתי', 'Service kit', 'طقم الصيانة الدورية', 349, 5, 'k', 'f'],
  ['yamaha', ['mt-07'], 'engine', 'ערכת אטמים לראש המנוע', 'Cylinder head gasket set', 'طقم جوانات رأس المحرك', 289, 4],
  ['yamaha', ['mt-07', 'r7'], 'filters', 'מסנן שמן', 'Oil filter', 'فلتر الزيت', 42, 30],
  ['yamaha', ['mt-09', 'tracer'], 'exhaust', 'אטם אגזוז', 'Exhaust gasket', 'جوان العادم', 35, 20],
  ['yamaha', ['r7'], 'body', 'פלסטיק צד שמאלי', 'Left side fairing', 'غطاء جانبي أيسر', 520, 2],
  ['yamaha', ['r3'], 'electrical', 'מצת', 'Spark plug', 'شمعة الإشعال', 49, 25],
  ['honda', ['forza'], 'brakes', 'רפידות בלם קדמיות', 'Front brake pads', 'بطانات الفرامل الأمامية', 179, 10, 'f'],
  ['honda', ['forza'], 'transmission', 'רצועת הינע', 'Drive belt', 'سير الدفع', 339, 7],
  ['honda', ['pcx'], 'kits', 'ערכת טיפול תקופתי', 'Service kit', 'طقم الصيانة الدورية', 299, 8, 'k'],
  ['honda', ['pcx'], 'filters', 'מסנן אוויר', 'Air filter', 'فلتر الهواء', 99, 14],
  ['honda', ['x-adv'], 'suspension', 'ערכת אטמי בולם קדמי', 'Fork seal kit', 'طقم جوانات الشوكة الأمامية', 159, 5],
  ['honda', ['cb650r', 'cbr650r'], 'cooling', 'תרמוסטט', 'Thermostat', 'ثرموستات', 120, 6, { old: 140 }],
  ['honda', ['africa-twin'], 'wheels', 'ערכת מסבי גלגל אחורי', 'Rear wheel bearing set', 'طقم رولمان العجلة الخلفية', 85, 11],
  ['honda', ['adv'], 'body', 'מראת צד', 'Side mirror', 'مرآة جانبية', 149, 0],
  ['kawasaki', ['z900'], 'brakes', 'רפידות בלם קדמיות', 'Front brake pads', 'بطانات الفرامل الأمامية', 199, 9, 'f'],
  ['kawasaki', ['z650', 'ninja'], 'filters', 'מסנן שמן', 'Oil filter', 'فلتر الزيت', 40, 33],
  ['kawasaki', ['ninja'], 'kits', 'ערכת טיפול תקופתי', 'Service kit', 'طقم الصيانة الدورية', 369, 4, 'k', { old: 399 }],
  ['kawasaki', ['versys'], 'accessories', 'ידית בלם', 'Brake lever', 'ذراع الفرامل', 130, 7],
  ['kawasaki', ['zx'], 'electrical', 'מצבר 12V', 'Battery 12V', 'بطارية 12 فولت', 310, 5],
  ['suzuki', ['gsx-r', 'gsx-s'], 'brakes', 'דיסק בלם אחורי', 'Rear brake disc', 'قرص الفرامل الخلفي', 340, 4],
  ['suzuki', ['v-strom'], 'accessories', 'מגן מנוע', 'Engine guard', 'واقي المحرك', 540, 3],
  ['suzuki', ['hayabusa'], 'filters', 'מסנן שמן', 'Oil filter', 'فلتر الزيت', 45, 22],
  ['suzuki', ['burgman'], 'kits', 'ערכת טיפול תקופתי', 'Service kit', 'طقم الصيانة الدورية', 289, 6, 'k', 'f', { old: 329 }]
];

export async function seedDemo(q: Q) {
  for (const [i, [slug, name]] of MANUFACTURERS.entries())
    await q(`INSERT INTO manufacturers (slug,name,sort) VALUES ($1,$2,$3) ON CONFLICT (slug) DO NOTHING`, [slug, name, i]);
  for (const [mf, slug, name, seg] of MODELS)
    await q(`INSERT INTO models (manufacturer_id,slug,name,segment) SELECT id,$2,$3,$4 FROM manufacturers WHERE slug=$1 ON CONFLICT DO NOTHING`, [mf, slug, name, seg]);
  for (const [i, [slug, he, en, ar]] of CATEGORIES.entries())
    await q(`INSERT INTO categories (slug,name_he,name_en,name_ar,sort) VALUES ($1,$2,$3,$4,$5) ON CONFLICT (slug) DO NOTHING`, [slug, he, en, ar, i]);
  await q(`INSERT INTO suppliers (name, notes) SELECT 'ספק לדוגמה', 'DEMO' WHERE NOT EXISTS (SELECT 1 FROM suppliers)`);
  const [sup] = await q(`SELECT id FROM suppliers ORDER BY id LIMIT 1`);
  let n = 0;
  for (const [mk, models, cat, he, en, ar, price, stock, ...opts] of DEMO) {
    n++;
    const oem = `DEMO-${String(n).padStart(4, '0')}`;
    const old = opts.find((o): o is { old: number } => typeof o === 'object')?.old ?? null;
    const [p] = await q(
      `INSERT INTO products (sku,oem_number,oem_norm,manufacturer_id,category_id,condition,name_he,name_en,name_ar,price,old_price,cost,supplier_id,stock,kit,featured,is_demo)
       SELECT $1,$2,$3,m.id,c.id,'oem',$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,true FROM manufacturers m, categories c WHERE m.slug=$14 AND c.slug=$15
       ON CONFLICT DO NOTHING RETURNING id`,
      [oem, oem, normalizeOem(oem), he, en, ar, price, old, Math.round((price / 1.18) * 0.62), sup.id, stock, opts.includes('k'), opts.includes('f'), mk, cat]
    );
    if (!p) continue;
    for (const ms of models)
      await q(`INSERT INTO fitments (product_id,model_id) SELECT $1, mo.id FROM models mo JOIN manufacturers m ON m.id=mo.manufacturer_id WHERE m.slug=$2 AND mo.slug=$3 ON CONFLICT DO NOTHING`, [p.id, mk, ms]);
  }
  await q(`INSERT INTO coupons (code,kind,value,min_total) VALUES ('DEMO10','percent',10,0) ON CONFLICT DO NOTHING`);
  await refreshSearchText(q);
}
