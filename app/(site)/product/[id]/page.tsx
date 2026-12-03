import { notFound } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';
import { getT } from '@/lib/i18n';
import { getProduct, getGarage, fitness, listProducts } from '@/lib/catalog';
import { getSettings, money } from '@/lib/settings';
import PartThumb from '@/components/PartThumb';
import AddToCart from '@/components/AddToCart';
import ProductCard from '@/components/ProductCard';
export const dynamic = 'force-dynamic';
type Props = { params: Promise<{ id: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params; const { locale } = await getT();
  const p = await getProduct(Number(id), locale);
  if (!p) return {};
  return { title: `${p.name} ${p.oem}`, description: `${p.name}, ${p.maker}, מק״ט ${p.oem}`, robots: p.demo ? { index: false } : undefined };
}
export default async function ProductPage({ params }: Props) {
  const { id } = await params; const { t, locale } = await getT();
  const p = await getProduct(Number(id), locale); if (!p) notFound();
  const [garage, s] = await Promise.all([getGarage(), getSettings()]);
  const fit = fitness(p, garage);
  const related = await listProducts({ l: locale, cat: p.catSlug || undefined, exclude: p.id, limit: 4 });
  const stockTxt = p.stock <= 0 ? t('p.out') : p.stock <= 3 ? t('p.low', { n: p.stock }) : t('p.in');
  const ld = {
    '@context': 'https://schema.org', '@type': 'Product', name: p.name, sku: p.sku, mpn: p.oem, brand: { '@type': 'Brand', name: p.maker },
    offers: { '@type': 'Offer', priceCurrency: 'ILS', price: p.price, availability: p.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock', itemCondition: 'https://schema.org/NewCondition' }
  };
  const row = (k: string, v: React.ReactNode) => <tr className="border-b border-line"><th className="w-2/5 py-2.5 text-start font-medium text-mute">{k}</th><td className="py-2.5">{v}</td></tr>;
  return (
    <div className="wrap py-6 md:py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
      <nav className="mb-4 text-sm text-mute"><Link href="/" className="hover:text-race">MotoSupply</Link> / {p.catSlug && <Link href={`/category/${p.catSlug}`} className="hover:text-race">{p.cat}</Link>}</nav>
      <div className="grid gap-8 md:grid-cols-2 md:gap-12">
        <div className="overflow-hidden rounded border border-line"><PartThumb slug={p.catSlug} image={p.image} alt={p.name} oem={p.oem} /></div>
        <div>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className={`rounded-sm px-2 py-0.5 text-xs font-bold text-white ${p.condition === 'oem' ? 'bg-ink' : 'bg-warn'}`}>{p.condition === 'oem' ? t('p.oemBadge') : t('p.afterBadge')}</span>
            {p.demo && <span className="rounded-sm bg-race px-2 py-0.5 text-xs font-bold text-white">{t('p.demoBadge')}</span>}
            <span className="plate">{p.oem}</span>
          </div>
          <h1 className="text-3xl md:text-4xl">{p.name}</h1>
          <p className="mt-1 text-mute">{p.maker}</p>
          <p className="mt-5 flex items-baseline gap-3"><span className="text-4xl font-extrabold">{money(p.price)}</span>
            {p.oldPrice && p.oldPrice > p.price && <span className="text-lg text-mute line-through">{money(p.oldPrice)}</span>}</p>
          <p className="text-xs text-mute">{t('p.vat')} ({s.vat_rate}%)</p>
          <p className={`mt-3 font-bold ${p.stock <= 0 ? 'text-race' : p.stock <= 3 ? 'text-warn' : 'text-ok'}`}>{stockTxt}</p>
          <p className="text-sm text-mute">{t('p.delivery', { a: p.dmin, b: p.dmax })}</p>

          <div role="status" className={`my-5 flex gap-3 rounded border-2 p-3 text-sm ${fit === 'fits' ? 'border-ok bg-[#EAF4EE]' : fit === 'nofit' ? 'border-race bg-race-soft' : 'border-line bg-white'}`}>
            <span className="text-lg font-extrabold" aria-hidden="true">{fit === 'fits' ? '✓' : fit === 'nofit' ? '✕' : '?'}</span>
            <div>
              {fit === 'fits' && <b>{t('fit.ok', { m: `${garage!.model.maker} ${garage!.model.name}` })}</b>}
              {fit === 'nofit' && <b>{t('fit.no', { m: `${garage!.model.maker} ${garage!.model.name}` })}</b>}
              {fit === 'unknown' && <b>{t('fit.unknown')}</b>}
              {fit === null && <Link href="/garage" className="font-bold underline">{t('fit.pick')}</Link>}
            </div>
          </div>

          <AddToCart id={p.id} stock={p.stock} label={t('p.add')} soldOut={t('p.out')} qtyLabel={t('p.qty')} addedLabel={t('p.added')} withQty />
          {s.whatsapp && <a className="btn btn-ghost mt-3 w-full" href={`https://wa.me/${s.whatsapp}?text=${encodeURIComponent(`${p.name} (${p.oem})`)}`}>{t('wa.ask')}</a>}

          <table className="mt-8 w-full text-sm"><tbody>
            {row(t('p.oem'), <span className="ltr font-mono">{p.oem}</span>)}
            {row(t('p.sku'), <span className="ltr font-mono">{p.sku}</span>)}
            {row(t('p.brand'), p.maker)}
            {p.cat && row(t('p.cat'), p.cat)}
            {row(t('p.compat'), p.fits.length ? (
              <ul className="grid gap-1">{p.fits.map(f => <li key={f.model_id}><span className="ltr font-bold">{f.mk} {f.model}</span> <span className="text-mute">{f.yf || f.yt ? `${f.yf ?? ''}–${f.yt ?? ''}` : t('p.allYears')}</span></li>)}</ul>
            ) : '—')}
          </tbody></table>
          {p.description && <p className="mt-5 text-sm leading-relaxed">{p.description}</p>}
        </div>
      </div>
      {related.length > 0 && (
        <section className="mt-14"><h2 className="mb-5 text-3xl">{t('p.related')}</h2>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">{related.map(r => <ProductCard key={r.id} p={r} t={t} fit={fitness(r, garage)} garageName={garage?.model.name} />)}</div></section>
      )}
    </div>
  );
}
