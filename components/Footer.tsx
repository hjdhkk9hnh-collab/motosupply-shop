import Link from 'next/link';
import { getT } from '@/lib/i18n';
import { getNav } from '@/lib/catalog';
import { getSettings } from '@/lib/settings';
import { Logo } from './Header';

export default async function Footer() {
  const { t } = await getT();
  const [s, makers] = await Promise.all([getSettings(), getNav()]);
  return (
    <footer className="mt-16 bg-ink text-white/80">
      <div className="wrap grid gap-8 py-12 md:grid-cols-4">
        <div><Logo light /><p className="mt-4 text-sm">{t('ft.about')}</p></div>
        <div><h3 className="mb-3 text-base text-white">{t('ft.brands')}</h3>{makers.map(m => <Link key={m.slug} href={`/brand/${m.slug}`} className="block py-1 text-sm hover:text-white"><span className="ltr">{m.name}</span></Link>)}
          <Link href="/kits" className="block py-1 text-sm hover:text-white">{t('nav.kits')}</Link><Link href="/plastic" className="block py-1 text-sm hover:text-white">{t('nav.plastic')}</Link></div>
        <div><h3 className="mb-3 text-base text-white">{t('ft.service')}</h3>
          {['shipping', 'returns', 'privacy', 'terms', 'accessibility'].map(k => <Link key={k} href={`/policies/${k}`} className="block py-1 text-sm hover:text-white">{t(`pol.${k}`)}</Link>)}
          <Link href="/track" className="block py-1 text-sm hover:text-white">{t('nav.track')}</Link></div>
        <div><h3 className="mb-3 text-base text-white">{t('ft.contact')}</h3>
          {s.whatsapp && <a href={`https://wa.me/${s.whatsapp}`} className="block py-1 text-sm hover:text-white">WhatsApp</a>}
          {s.phone && <a href={`tel:${s.phone}`} className="block py-1 text-sm hover:text-white"><span className="ltr">{s.phone}</span></a>}
          {s.email && <a href={`mailto:${s.email}`} className="block py-1 text-sm hover:text-white"><span className="ltr">{s.email}</span></a>}
          {s.address && <p className="py-1 text-sm">{s.address}</p>}
        </div>
      </div>
      <div className="border-t border-white/10"><p className="wrap py-5 text-xs text-white/50">{t('ft.legal')}</p></div>
    </footer>
  );
}
