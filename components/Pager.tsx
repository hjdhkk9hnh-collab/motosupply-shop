import Link from 'next/link';
import { getT } from '@/lib/i18n';
import type { SP } from '@/lib/listing';
export default async function Pager({ sp, base, more }: { sp: SP; base: string; more: boolean }) {
  const { t } = await getT();
  const page = Math.max(1, Number(sp.page) || 1);
  const href = (p: number) => `${base}?${new URLSearchParams(Object.entries({ ...sp, page: String(p) }).filter(([, v]) => v) as [string, string][])}`;
  if (page === 1 && !more) return null;
  return <nav className="mt-8 flex justify-center gap-3" aria-label="Pages">{page > 1 && <Link className="btn btn-ghost" href={href(page - 1)} rel="prev">{t('f.prev')}</Link>}{more && <Link className="btn" href={href(page + 1)} rel="next">{t('f.next')}</Link>}</nav>;
}
