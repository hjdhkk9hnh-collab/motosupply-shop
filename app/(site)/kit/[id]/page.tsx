import { notFound } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';
import { getT } from '@/lib/i18n';
import { getKit } from '@/lib/catalog';
import { money } from '@/lib/settings';
import AddToCart from '@/components/AddToCart';
import Gallery from '@/components/Gallery';
import Thumb from '@/components/Thumb';

export const dynamic = 'force-dynamic';
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { locale } = await getT(); const k = await getKit(Number((await params).id), locale);
  return k ? { title: k.name, description: k.description?.slice(0, 160) || `${k.maker} ${k.modelName || ''}` } : {};
}
export default async function KitPage({ params }: { params: Promise<{ id: string }> }) {
  const { t, locale } = await getT(); const k = await getKit(Number((await params).id), locale);
  if (!k) notFound();
  const yrs = k.yf ? `${k.yf}${k.yt && k.yt !== k.yf ? '–' + k.yt : ''}` : null;
  const save = k.separate - k.price;
  const ld = { '@context': 'https://schema.org', '@type': 'Product', name: k.name, brand: { '@type': 'Brand', name: k.maker }, image: k.images, description: k.description || undefined,
    offers: { '@type': 'Offer', priceCurrency: 'ILS', price: k.price, availability: k.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock' } };
  return (
    <div className="wrap py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
      <nav className="mb-4 text-sm text-mute"><Link href="/">{t('nav.home')}</Link> / <Link href={k.type === 'plastic' ? '/plastic' : '/kits'}>{k.type === 'plastic' ? t('nav.plastic') : t('nav.kits')}</Link></nav>
      <div className="grid gap-8 md:grid-cols-2">
        <Gallery images={k.images} alt={k.name} noImg={t('p.noImg')} />
        <div>
          <p className="text-sm font-bold text-race">{k.type === 'plastic' ? t('k.plastic') : t('k.maint')}</p>
          <h1 className="mt-1 text-3xl md:text-4xl">{k.name}</h1>
          <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
            <dt className="text-mute">{t('p.brand')}</dt><dd className="font-bold"><span className="ltr">{k.maker}</span></dd>
            {k.modelName && <><dt className="text-mute">{t('k.model')}</dt><dd className="font-bold"><span className="ltr">{k.modelName}</span></dd></>}
            {yrs && <><dt className="text-mute">{t('k.year')}</dt><dd className="font-bold ltr">{yrs}</dd></>}
            {k.color && <><dt className="text-mute">{t('k.color')}</dt><dd className="font-bold">{k.color}</dd></>}
          </dl>
          <div className="mt-5 border-y border-line py-4">
            <p className="text-sm text-mute">{t('k.price')}</p>
            <p className="flex items-baseline gap-3"><b className="text-4xl">{money(k.price)}</b>{k.oldPrice && k.oldPrice > k.price && <s className="text-mute">{money(k.oldPrice)}</s>}</p>
            <p className="text-xs text-mute">{t('p.vat')}</p>
            {save > 0 && <p className="mt-2 text-sm text-ok"><b>{t('k.save')} {money(save)}</b> · {t('k.separate')}: {money(k.separate)}</p>}
            <p className={`mt-2 text-sm font-bold ${k.stock > 0 ? 'text-ok' : 'text-race'}`}>{k.stock > 0 ? (k.stock <= 3 ? t('p.low', { n: k.stock }) : t('p.in')) : t('p.out')}</p>
          </div>
          <div className="mt-5"><AddToCart id={-k.id} stock={k.stock} label={t('p.add')} soldOut={t('p.out')} qtyLabel={t('p.qty')} addedLabel={t('p.added')} withQty /></div>
          {k.description && <div className="mt-6"><h2 className="mb-1 text-xl">{t('p.desc')}</h2><p className="whitespace-pre-line leading-relaxed text-ink/80">{k.description}</p></div>}
        </div>
      </div>
      <section className="mt-12">
        <h2 className="mb-4 text-3xl">{t('k.includes')} <span className="font-mono text-base text-mute">({k.itemCount} {t('k.items')})</span></h2>
        <ul className="divide-y divide-line rounded border border-line bg-white">
          {k.items.map(i => (
            <li key={i.product.id} className="grid grid-cols-[64px_1fr_auto] items-center gap-3 p-3">
              <Link href={`/product/${i.product.id}`}><Thumb src={i.product.images[0]} alt={i.product.name} ratio="aspect-square" noImg="–" className="rounded border border-line" /></Link>
              <div className="min-w-0"><Link href={`/product/${i.product.id}`} className="font-bold hover:text-race">{i.product.name}</Link>
                <p className="text-xs text-mute">{i.product.oem && <span className="ltr font-mono">{i.product.oem} · </span>}{money(i.product.price)}</p></div>
              <b className="font-mono">×{i.qty}</b>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
