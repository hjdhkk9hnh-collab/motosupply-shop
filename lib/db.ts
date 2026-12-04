// Database adapter. Production: any Postgres via DATABASE_URL (Neon, Supabase...).
// No DATABASE_URL: an embedded Postgres (PGlite) so the project runs locally with zero setup.
import fs from 'node:fs';
import path from 'node:path';

export type Row = Record<string, any>;
export type Q = (sql: string, params?: any[]) => Promise<Row[]>;
interface Adapter { q: Q; tx<T>(fn: (q: Q) => Promise<T>): Promise<T>; exec(sql: string): Promise<void>; kind: 'pg' | 'pglite' }

const g = globalThis as unknown as { __db?: Promise<Adapter> };
const schemaSql = () => fs.readFileSync(path.join(process.cwd(), 'db', 'schema.sql'), 'utf8');

async function make(): Promise<Adapter> {
  const url = process.env.DATABASE_URL;
  if (url) {
    const { Pool } = await import('pg');
    const pool = new Pool({ connectionString: url, max: 5, ssl: /localhost|127\.0\.0\.1/.test(url) ? undefined : { rejectUnauthorized: false } });
    const q: Q = async (sql, params) => (await pool.query(sql, params)).rows;
    const ensure = async () => { // idempotent: create tables and base brands/categories on first connect
      await pool.query(schemaSql());
      const [{ n }] = (await pool.query('SELECT count(*)::int AS n FROM manufacturers')).rows;
      if (!n) { const { seedDemo } = await import('./seed'); await seedDemo(q); }
    };
    await ensure();
    return {
      kind: 'pg', q, exec: async s => { await pool.query(s); },
      tx: async fn => {
        const c = await pool.connect();
        try { await c.query('BEGIN'); const r = await fn(async (s, p) => (await c.query(s, p)).rows); await c.query('COMMIT'); return r; }
        catch (e) { await c.query('ROLLBACK'); throw e; } finally { c.release(); }
      }
    };
  }
  const { PGlite } = await import('@electric-sql/pglite');
  const { pg_trgm } = await import('@electric-sql/pglite/contrib/pg_trgm');
  const dir = process.env.PGLITE_DIR || (process.env.VERCEL ? undefined : path.join(process.cwd(), '.pglite'));
  const db = new PGlite(dir, { extensions: { pg_trgm } });
  await db.waitReady;
  const q: Q = async (sql, params) => (await db.query(sql, params)).rows as Row[];
  const ad: Adapter = {
    kind: 'pglite', q, exec: async s => { await db.exec(s); },
    tx: fn => db.transaction(async t => fn(async (s, p) => (await t.query(s, p)).rows as Row[]))
  };
  await ad.exec(schemaSql());
  if (!(await q('SELECT 1 FROM manufacturers LIMIT 1')).length) { const { seedDemo } = await import('./seed'); await seedDemo(ad.q); }
  return ad;
}
export const getDb = () => (g.__db ??= make());
export const query = async (sql: string, params?: any[]) => (await getDb()).q(sql, params);
export const tx = async <T,>(fn: (q: Q) => Promise<T>) => (await getDb()).tx(fn);
export const execSql = async (sql: string) => (await getDb()).exec(sql);
export const dbKind = async () => (await getDb()).kind;
export const SCHEMA_SQL = schemaSql;
