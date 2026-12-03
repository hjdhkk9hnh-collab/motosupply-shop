import { execSql, SCHEMA_SQL, query } from '../lib/db';
import { seedDemo } from '../lib/seed';
(async () => {
  await execSql(SCHEMA_SQL());
  console.log('schema ready');
  if (process.argv.includes('--seed')) { await seedDemo(query); console.log('demo data seeded (all placeholder data)'); }
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
