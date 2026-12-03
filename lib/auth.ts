import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

const secret = () => process.env.SESSION_SECRET || '';
const sign = (v: string) => crypto.createHmac('sha256', secret()).update(v).digest('hex');
export const adminConfigured = () => !!process.env.ADMIN_PASSWORD && secret().length >= 16;

export function checkPassword(p: string) {
  const a = Buffer.from(p), b = Buffer.from(process.env.ADMIN_PASSWORD || '');
  return a.length === b.length && a.length > 0 && crypto.timingSafeEqual(a, b);
}
export async function startSession() {
  const exp = Date.now() + 12 * 3600_000;
  (await cookies()).set('ms_admin', `${exp}.${sign(String(exp))}`, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 12 * 3600 });
}
export async function endSession() { (await cookies()).delete('ms_admin'); }
export async function isAdmin() {
  if (!adminConfigured()) return false;
  const v = (await cookies()).get('ms_admin')?.value;
  if (!v) return false;
  const [exp, sig] = v.split('.');
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  const good = sign(exp);
  return sig.length === good.length && crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(good));
}
/** Call at the top of EVERY admin server action and admin page. */
export async function requireAdmin() { if (!(await isAdmin())) redirect('/admin/login'); }
