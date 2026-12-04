import type { Metadata, Viewport } from 'next';
import './globals.css';
import { getT } from '@/lib/i18n';

const site = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: 'MotoSupply | חלקים וערכות לקטנועים ואופנועים', template: '%s | MotoSupply' },
  description: 'ערכות טיפול, ערכות פלסטיק וחלקים לקטנועים ואופנועים של Yamaha, Honda, Kymco ו-SYM. משלוחים לכל הארץ.'
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#0B0C0E' };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { locale, dir } = await getT();
  return (
    <html lang={locale} dir={dir}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800&family=Heebo:wght@400;500;700;800&family=IBM+Plex+Mono:wght@400;500&family=Noto+Sans+Arabic:wght@400;500;700;800&display=swap" />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}
