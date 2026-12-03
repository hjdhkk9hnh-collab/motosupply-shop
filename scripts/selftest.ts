// End-to-end checks against a throwaway embedded database:  PGLITE_DIR=/tmp/ms-test npx tsx scripts/selftest.ts
import { query } from '../lib/db';
import { createOrder, priceCart } from '../lib/orders';
import { importCsv, parseCsv } from '../lib/import';
import { searchProducts } from '../lib/catalog';
let fails = 0;
const ok = (c: any, m: string) => { console.log(c ? '  ok  ' : ' FAIL ', m); if (!c) fails++; };
(async () => {
  console.log('orders');
  const stock = async (id: number) => (await query('SELECT stock FROM products WHERE id=$1', [id]))[0].stock;
  const s0 = await stock(1);
  const bad = await createOrder({ name: 'T', phone: '0501234567', email: '', delivery: 'pickup', city: '', street: '', notes: '', coupon: '', items: [{ id: 1, qty: s0 + 1 }] });
  ok('error' in bad && bad.error === 'stock' && (await stock(1)) === s0, 'cannot oversell; stock untouched');
  const r = await createOrder({ name: 'Test', phone: '0501234567', email: '', delivery: 'pickup', city: '', street: '', notes: '', coupon: 'demo10', items: [{ id: 1, qty: 2 }, { id: 1, qty: 99 }] });
  ok('no' in r, 'order created');
  const [o] = await query(`SELECT subtotal::float8 s, discount::float8 d, total::float8 t, shipping::float8 sh FROM orders WHERE no=$1`, ['no' in r ? r.no : '']);
  ok(o.s === 378 && o.d === 37.8 && o.t === 340.2 && o.sh === 0, `totals priced on server (${o.s} -${o.d} = ${o.t})`);
  ok((await stock(1)) === s0 - 2, 'stock decremented');
  ok((await query(`SELECT uses FROM coupons WHERE code='DEMO10'`))[0].uses === 1, 'coupon use counted');
  const p = await priceCart([{ id: 3, qty: 1 }], '', 'courier');
  ok(p.shipping === 39 && p.total === 158, 'shipping fee below threshold');
  console.log('csv');
  ok(parseCsv('a;b\r\n"x;1";"he ""q"""\r\n').length === 2 && parseCsv('a;b\r\n"x;1";"he ""q"""\r\n')[1][1] === 'he "q"', 'parser: semicolons, quotes, CRLF');
  const csv = [
    'oem_number,brand,name_he,name_en,category,price,cost,stock,condition,supplier,models,featured',
    '"TEST-111-AAA-000",Honda,"רפידות בדיקה, קדמיות",Test pads,brakes,"₪1,234.50",600,5,oem,ספק בדיקה,"Honda PCX:2018-2021; Honda Forza",1',
    'TEST-222-BBB-000,Honda,חלק ללא דגם,,body,50,,3,,,,',
    'TEST-111-AAA-000,Honda,רפידות בדיקה מעודכן,,brakes,1300,600,9,oem,,"Honda PCX:2018-2021",',
    'TEST-333,Nokia,יצרן לא קיים,,body,10,,1,,,,',
    'TEST-444,Honda,מחיר שגוי,,body,abc,,1,,,,',
    'TEST-555,Honda,דגם לא קיים,,body,10,,1,,,Honda Nothing,',
    'TEST-666,Honda,קטגוריה שגויה,,wrongcat,10,,1,,,,'
  ].join('\n');
  const rep = await importCsv(csv);
  ok(rep.created === 2 && rep.updated === 1 && rep.errors.length === 4, `import: created ${rep.created}, updated ${rep.updated}, errors ${rep.errors.length}`);
  rep.errors.forEach(e => console.log('        ', e));
  const [t] = await query(`SELECT id, price::float8 p, stock, is_demo FROM products WHERE oem_norm='TEST111AAA000'`);
  ok(t && t.p === 1300 && t.stock === 9 && !t.is_demo, 're-import updates existing product by normalized OEM number');
  ok((await query('SELECT * FROM fitments WHERE product_id=$1', [t.id])).length === 1, 'fitments replaced with latest list');
  ok((await searchProducts('test-111-aaa-000', 'he')).length === 1 && (await searchProducts('test111aaa000', 'he')).length === 1 && (await searchProducts('TEST 111 AAA 000', 'he')).length === 1, 'OEM search ignores dashes, spaces, case');
  ok((await searchProducts('test-111-aaa-001', 'he')).length === 0, 'near-miss part number returns nothing');
  ok((await searchProducts('braek pads', 'en')).length > 0, 'typo tolerance: "braek pads"');
  ok((await searchProducts('honda pcx', 'en')).some(x => x.oem === 'TEST-111-AAA-000'), 'search by bike model finds imported part');
  ok((await searchProducts('רפידות', 'he')).length > 1, 'Hebrew search');
  console.log(fails ? `\n${fails} FAILED` : '\nall passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
