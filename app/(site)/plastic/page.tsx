import type { Metadata } from 'next';
import { getT } from '@/lib/i18n';
import type { P } from '@/lib/catalog';
import { getNav, getColors, listKits, listProducts } from '@/lib/catalog';
import { Grid } from '@/components/ProductCard';
import Link from 'next/link';
export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'ערכות פלסטיק' };
type SP = Record<string, string | undefined>;
export default async function Page({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams; const { t, locale } = await getT();
  const [makers, colors] = await Promise.all([getNav(), getColors(sp.maker)]);
  const maker = makers.find(m => m.slug === sp.maker);
  const kits = await listKits({ l: locale, type: 'plastic', maker: sp.maker, model: sp.model, color: sp.color, limit: 60 });
  const pieces: P[] = await listProducts({ l: locale, cat: 'plastic-kits', maker: sp.maker, model: sp.model, color: sp.color, limit: 60 });
  const sel = (name: string, label: string, all: string, opts: [string, string][]) => (
    <div><label htmlFor={name} className="mb-1 block text-xs font-bold text-mute">{label}</label><select id={name} name={name} defaultValue={sp[name] || ''} className="field !min-h-[42px] text-sm"><option value="">{all}</option>{opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
  );
  return (
    <div className="wrap py-8">
      <h1 className="text-4xl md:text-5xl">{t('k.plasticT')}</h1>
      <p className="mb-5 mt-2 text-mute">{t('k.leadPlastic')}</p>
      <form className="mb-6 grid grid-cols-2 gap-3 rounded border border-line bg-white p-3 md:grid-cols-5 md:items-end">
        {sel('maker', t('f.brand'), t('f.allBrands'), makers.map(m => [m.slug, m.name]))}
        {sel('model', t('f.model'), t('f.allModels'), (maker ? maker.models : makers.flatMap(m => m.models.map(x => ({ ...x, name: m.name + ' ' + x.name })))).map(m => [m.slug, m.name]))}
        {sel('color', t('f.color'), t('f.allColors'), colors.map(c => [c, c]))}
        <button className="btn !min-h-[42px] text-sm">{t('f.apply')}</button><Link href="/plastic" className="text-sm underline">{t('f.clear')}</Link>
      </form>
      <Grid kits={kits} empty={t('k.none')} />
      {pieces.length > 0 && <><h2 className="mb-4 mt-12 text-3xl">{t('k.pieces')}</h2><Grid products={pieces} /></>}
    </div>
  );
}
