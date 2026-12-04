import { notFound } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';
import { getT } from '@/lib/i18n';
import { getProduct, listProducts } from '@/lib/catalog';
import { getSettings, money } from '@/lib/settings';
import AddToCart from '@/components/AddToCart';
import Gallery from '@/components/Gallery';
import { Grid } from '@/components/ProductCard';

export const dynamic = 'force-dynamic';
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { locale } = await getT(); const p = await getProduct(Number((await params).id), locale);
  return p ? { title: p.name, description: (p.description || `${p.maker} ${p.cat}`).slice(0, 160), openGraph: { images: p.images.slice(0, 1) } } : {};
}
const yrs = (f: { yf: number | null; yt: number | null }, all: string) => f.yf && f.yt ? (f.yf === f.yt ? `${f.yf}` : `${f.yf}–${f.yt}`) : f.yf ? `${f.yf}+` : f.yt ? `–${f.yt}` : all;
export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { t, locale } = await getT(); const p = await getProduct(Number((await params).id), locale);
  if (!p) notFound();
  const s = await getSettings();
  const related = p.catSlug ? await listProducts({ l: locale, cat: p.catSlug, exclude: p.id, limit: 4 }) : [];
  const off = p.oldPrice && p.oldPrice > p.price;
  const ld = { '@context': 'https://schema.org', '@type': 'Product', name: p.name, sku: p.sku, brand: { '@type': 'Brand', name: p.maker }, image: p.images, description: p.description || undefined, color: p.color || undefined,
    offers: { '@type': 'Offer', priceCurrency: 'ILS', price: p.price, availability: p.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock' } };
  return (
    <div className="wrap py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
      <nav className="mb-4 text-sm text-mute"><Link href="/">{t('nav.home')}</Link> / <Link href={`/brand/${p.makerSlug}`}><span className="ltr">{p.maker}</span></Link>{p.cat && <> / <Link href={`/brand/${p.makerSlug}?cat=${p.catSlug}`}>{p.cat}</Link></>}</nav>
      <div className="grid gap-8 md:grid-cols-2">
        <Gallery images={p.images} alt={p.name} noImg={t('p.noImg')} />
        <div>
          <h1 className="text-3xl md:text-4xl">{p.name}</h1>
          <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
            <dt className="text-mute">{t('p.brand')}</dt><dd className="font-bold"><span className="ltr">{p.maker}</span></dd>
            {p.cat && <><dt className="text-mute">{t('p.cat')}</dt><dd className="font-bold">{p.cat}</dd></>}
            {p.color && <><dt className="text-mute">{t('p.color')}</dt><dd className="font-bold">{p.color}</dd></>}
            {p.oem && <><dt className="text-mute">{t('p.ref')}</dt><dd><span className="plate">{p.oem}</span></dd></>}
            <dt className="text-mute">{t('p.sku')}</dt><dd><span className="plate">{p.sku}</span></dd>
          </dl>
          <div className="mt-5 border-y border-line py-4">
            <p className="flex items-baseline gap-3"><b className="text-4xl">{money(p.price)}</b>{off && <s className="text-mute">{money(p.oldPrice!)}</s>}{off && <b className="rounded-sm bg-race px-2 py-0.5 text-sm text-white">{t('p.sale')}</b>}</p>
            <p className="text-xs text-mute">{t('p.vat')}</p>
            <p className={`mt-2 text-sm font-bold ${p.stock > 0 ? 'text-ok' : 'text-race'}`}>{p.stock > 0 ? (p.stock <= 3 ? t('p.low', { n: p.stock }) : t('p.inStock')) : t('p.out')}</p>
            {p.stock > 0 && <p className="text-xs text-mute">{t('p.delivery', { a: p.dmin, b: p.dmax })}</p>}
          </div>
          <div className="mt-5"><AddToCart id={p.id} stock={p.stock} label={t('p.add')} soldOut={t('p.out')} qtyLabel={t('p.qty')} addedLabel={t('p.added')} withQty /></div>
          {s.whatsapp && <a className="mt-3 inline-block text-sm font-bold underline" href={`https://wa.me/${s.whatsapp}?text=${encodeURIComponent(`${p.name} (${p.sku})`)}`}>{t('wa.ask')}</a>}
          {p.description && <div className="mt-6"><h2 className="mb-1 text-xl">{t('p.desc')}</h2><p className="whitespace-pre-line leading-relaxed text-ink/80">{p.description}</p></div>}
          <div className="mt-6"><h2 className="mb-2 text-xl">{t('p.models')}</h2>
            {p.fits.length ? (
              <table className="w-full text-sm"><thead><tr className="border-b-2 border-ink text-start"><th className="py-1 text-start">{t('p.models')}</th><th className="py-1 text-start">{t('p.years')}</th></tr></thead>
                <tbody>{p.fits.map((f, i) => <tr key={i} className="border-b border-line"><td className="py-1.5"><span className="ltr">{f.mk} {f.model}</span></td><td className="py-1.5 font-mono"><span className="ltr">{yrs({ yf: f.yf, yt: f.yt }, t('p.allYears'))}</span></td></tr>)}</tbody></table>
            ) : <p className="text-sm text-mute">{t('p.noFit')}</p>}
          </div>
        </div>
      </div>
      {related.length > 0 && <section className="mt-14"><h2 className="mb-4 text-3xl">{t('p.related')}</h2><Grid products={related} /></section>}
    </div>
  );
}
