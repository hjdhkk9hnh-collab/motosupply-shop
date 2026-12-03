import Link from 'next/link';
import type { Metadata } from 'next';
import { isAdmin } from '@/lib/auth';
import { logout } from './actions';
export const metadata: Metadata = { title: 'ניהול', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';
const LINKS = [['/admin', 'לוח בקרה'], ['/admin/orders', 'הזמנות'], ['/admin/products', 'מוצרים'], ['/admin/import', 'ייבוא CSV'], ['/admin/catalog', 'אופנועים'], ['/admin/pricing', 'תמחור'], ['/admin/coupons', 'קופונים'], ['/admin/suppliers', 'ספקים'], ['/admin/settings', 'הגדרות']];
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const ok = await isAdmin();
  return (
    <div className="min-h-screen bg-paper">
      {ok && (
        <header className="sticky top-0 z-30 bg-ink text-white">
          <div className="wrap flex items-center gap-4 overflow-x-auto py-2.5 text-sm">
            <b className="font-display text-xl" style={{ direction: 'ltr' }}>MOTOSUPPLY <span className="text-race">ADMIN</span></b>
            {LINKS.map(([h, l]) => <Link key={h} href={h} className="whitespace-nowrap rounded px-2 py-1.5 hover:bg-white/10">{l}</Link>)}
            <span className="flex-1" />
            <Link href="/" className="whitespace-nowrap text-white/70">לאתר</Link>
            <form action={logout}><button className="whitespace-nowrap text-white/70">יציאה</button></form>
          </div>
        </header>
      )}
      <div className="wrap py-6">{children}</div>
    </div>
  );
}
