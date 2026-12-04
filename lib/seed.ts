// Structure only: brands, categories and the models the owner named. NO products, prices, stock or compatibility.
// Everything else is added in the admin panel.
import type { Q } from './db';

const BRANDS: [string, string][] = [['yamaha', 'Yamaha'], ['honda', 'Honda'], ['kymco', 'Kymco'], ['sym', 'SYM']];
// [brand, slug, name, segment]
const MODELS: [string, string, string, string][] = [
  ['yamaha', 'xmax-300', 'XMAX 300', 'scooter'], ['yamaha', 'tmax-530', 'TMAX 530', 'scooter'], ['yamaha', 'tmax-560', 'TMAX 560', 'scooter'],
  ['honda', 'adv-350', 'ADV 350', 'scooter'], ['kymco', 'dtx-360', 'DTX 360', 'scooter'], ['sym', 'joymax-300', 'Joymax 300', 'scooter']
];
// [slug, he, en, ar]
export const CATEGORIES: [string, string, string, string][] = [
  ['maintenance-kits', 'ערכות טיפול', 'Maintenance Kits', 'أطقم الصيانة'],
  ['plastic-kits', 'פלסטיקות / פיירינגים', 'Plastic Kits / Fairings', 'أطقم البلاستيك'],
  ['engine', 'חלקי מנוע', 'Engine Parts', 'قطع المحرك'],
  ['transmission', 'חלקי תמסורת', 'Transmission Parts', 'قطع ناقل الحركة'],
  ['v-belts', 'רצועות הינע', 'V-Belts', 'سيور الدفع'],
  ['variator-rollers', 'רולרים לוריאטור', 'Variator Rollers', 'رولات الفاريتور'],
  ['variator-sliders', 'סליידרים לוריאטור', 'Variator Sliders', 'منزلقات الفاريتور'],
  ['variator-weights', 'משקולות וריאטור', 'Variator Weights', 'أوزان الفاريتور'],
  ['clutch-kits', 'ערכות מצמד', 'Clutch Kits', 'أطقم القابض'],
  ['brake-pads', 'רפידות בלם', 'Brake Pads', 'بطانات الفرامل'],
  ['brake-discs', 'דיסקי בלם', 'Brake Discs', 'أقراص الفرامل'],
  ['oil-filters', 'מסנני שמן', 'Oil Filters', 'فلاتر الزيت'],
  ['air-filters', 'מסנני אוויר', 'Air Filters', 'فلاتر الهواء'],
  ['spark-plugs', 'מצתים', 'Spark Plugs', 'شمعات الإشعال'],
  ['electrical', 'חלקי חשמל', 'Electrical Parts', 'القطع الكهربائية'],
  ['suspension', 'מתלים', 'Suspension', 'نظام التعليق'],
  ['mirrors', 'מראות', 'Mirrors', 'المرايا'],
  ['accessories', 'אביזרים', 'Accessories', 'الملحقات']
];

export async function seedDemo(q: Q) {
  for (const [i, [slug, name]] of BRANDS.entries())
    await q(`INSERT INTO manufacturers (slug,name,sort) VALUES ($1,$2,$3) ON CONFLICT (slug) DO NOTHING`, [slug, name, i]);
  for (const [mf, slug, name, seg] of MODELS)
    await q(`INSERT INTO models (manufacturer_id,slug,name,segment) SELECT id,$2,$3,$4 FROM manufacturers WHERE slug=$1 ON CONFLICT DO NOTHING`, [mf, slug, name, seg]);
  for (const [i, [slug, he, en, ar]] of CATEGORIES.entries())
    await q(`INSERT INTO categories (slug,name_he,name_en,name_ar,sort) VALUES ($1,$2,$3,$4,$5) ON CONFLICT (slug) DO NOTHING`, [slug, he, en, ar, i]);
}
