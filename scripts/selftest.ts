// Checks against a throwaway embedded DB (test rows are created here only, never by the app):
//   rm -rf /tmp/ms-test && PGLITE_DIR=/tmp/ms-test npx tsx scripts/selftest.ts
import { query } from '../lib/db';
import { createOrder, priceCart } from '../lib/orders';
import { searchProducts, listProducts, listKits, getCategories, getKit } from '../lib/catalog';
import { refreshSearchText } from '../lib/search-index';
let fails = 0;
const ok = (c: any, m: string) => { console.log(c ? '  ok  ' : ' FAIL ', m); if (!c) fails++; };
(async () => {
  const [{ n: brands }] = await query('SELECT count(*)::int AS n FROM manufacturers');
  ok(brands === 4, 'exactly 4 brands seeded');
  ok((await query('SELECT count(*)::int AS n FROM products'))[0].n === 0, 'no products seeded (no fake data)');
  const [cat] = await query(`SELECT id FROM categories WHERE slug='engine'`); const [mk] = await query(`SELECT id FROM manufacturers WHERE slug='yamaha'`); const [md] = await query(`SELECT id FROM models WHERE slug='xmax-300'`);
  const mkp = async (name: string, price: number, stock: number) => {
    const [r] = await query(`INSERT INTO products (sku, oem_number, oem_norm, manufacturer_id, category_id, name_he, name_en, price, stock) VALUES ($1,'TEST-REF',$1,$2,$3,$4,$4,$5,$6) RETURNING id`, ['T' + name, mk.id, cat.id, name, price, stock]);
    await query('INSERT INTO fitments (product_id, model_id, year_from, year_to) VALUES ($1,$2,2018,2021)', [r.id, md.id]); await refreshSearchText(query, [r.id]); return r.id as number;
  };
  const a = await mkp('Alpha', 100, 5), b = await mkp('Beta', 50, 2);
  const [k] = await query(`INSERT INTO kits (type, manufacturer_id, model_id, name_he, price) VALUES ('maintenance',$1,$2,'Kit',130) RETURNING id`, [mk.id, md.id]);
  await query('INSERT INTO kit_items (kit_id, product_id, qty) VALUES ($1,$2,2),($1,$3,1)', [k.id, a, b]);
  const kit = await getKit(k.id, 'he');
  ok(kit && kit.stock === 2 && kit.separate === 250 && kit.itemCount === 2, 'kit stock = min(floor(stock/qty)), separate price summed');
  ok((await listKits({ l: 'he', type: 'plastic' })).length === 0, 'kit type filter');
  ok((await listProducts({ l: 'he', maker: 'yamaha', model: 'xmax-300', year: 2019 })).length === 2, 'model+year filter includes');
  ok((await listProducts({ l: 'he', maker: 'yamaha', model: 'xmax-300', year: 2010 })).length === 0, 'model+year filter excludes');
  ok((await listProducts({ l: 'he', maker: 'honda' })).length === 0, 'brand isolation');
  const cats = await getCategories('he', 'yamaha'); ok(cats.find(c => c.slug === 'engine')?.count === 2 && !cats.find(c => c.slug === 'brake-pads')?.count, 'brand category list counts only that brand');
  ok((await getCategories('he', 'honda')).every(c => c.count === 0), 'brand with no products shows no categories');
  ok((await searchProducts('alpha', 'he')).length === 1, 'search by name');
  const over = await priceCart([{ id: -k.id, qty: 3 }], '', 'pickup'); ok(over.unavailable, 'kit over stock is flagged');
  const mixed = await priceCart([{ id: a, qty: 2 }, { id: -k.id, qty: 2 }], '', 'pickup'); ok(mixed.unavailable, 'product + kit combined demand checked together (needs 6 of Alpha, have 5)');
  const bad = await createOrder({ name: 'T', phone: '0501234567', email: '', delivery: 'pickup', city: '', street: '', notes: '', coupon: '', items: [{ id: -k.id, qty: 3 }] });
  ok('error' in bad && bad.error === 'stock', 'order rejected when kit exceeds stock');
  const good = await createOrder({ name: 'T', phone: '0501234567', email: '', delivery: 'pickup', city: '', street: '', notes: '', coupon: '', items: [{ id: -k.id, qty: 1 }, { id: a, qty: 1 }] });
  ok('no' in good, 'order with kit + product accepted');
  const st = async (id: number) => (await query('SELECT stock FROM products WHERE id=$1', [id]))[0].stock;
  ok((await st(a)) === 2 && (await st(b)) === 1, 'component stock decremented (Alpha 5-2-1=2, Beta 2-1=1)');
  const tampered = await priceCart([{ id: a, qty: 1 }], '', 'pickup'); ok(tampered.lines[0].unit === 100, 'price comes from DB');
  const items = await query('SELECT kit_id, unit_price::float8 AS p FROM order_items oi JOIN orders o ON o.id=oi.order_id WHERE o.no=$1 ORDER BY oi.id', ['no' in good ? good.no : '']);
  ok(items[0].kit_id === k.id && items[0].p === 130, 'order line stores kit and its price');
  console.log(fails ? `\n${fails} FAILED` : '\nall passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
