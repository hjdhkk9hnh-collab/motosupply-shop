import { getT } from '@/lib/i18n';
import type { Maker } from '@/lib/catalog';
import { yearsFor } from '@/lib/years';

/** No-JS GET form: filters live in the URL, so every result is linkable and cacheable. */
export default async function Filters({ action, hidden = {}, maker, cats, colors, cur, showBrand, makers }: {
  action: string; hidden?: Record<string, string>; maker?: Maker; cats: { slug: string; name: string; count: number }[]; colors: string[];
  cur: Record<string, string | undefined>; showBrand?: boolean; makers?: Maker[];
}) {
  const { t } = await getT();
  const sel = (name: string, label: string, opts: [string, string][], all: string) => (
    <div><label htmlFor={`f-${name}`} className="mb-1 block text-xs font-bold text-mute">{label}</label>
      <select id={`f-${name}`} name={name} defaultValue={cur[name] || ''} className="field !min-h-[42px] text-sm"><option value="">{all}</option>{opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
  );
  const model = maker?.models.find(m => m.slug === cur.model);
  const nav = makers || (maker ? [maker] : []);
  const allModels = maker ? maker.models : nav.flatMap(m => m.models.map(mo => ({ ...mo, name: `${m.name} ${mo.name}` })));
  return (
    <form action={action} className="mb-5 grid grid-cols-2 gap-3 rounded border border-line bg-white p-3 md:grid-cols-4 lg:grid-cols-7 lg:items-end">
      {Object.entries(hidden).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      {showBrand && sel('maker', t('f.brand'), nav.map(m => [m.slug, m.name]), t('f.allBrands'))}
      {sel('cat', t('f.cat'), cats.filter(c => c.count > 0 || c.slug === cur.cat).map(c => [c.slug, `${c.name} (${c.count})`]), t('f.allCats'))}
      {sel('model', t('f.model'), allModels.map(m => [m.slug, m.name]), t('f.allModels'))}
      {model && sel('year', t('f.year'), yearsFor(model).map(y => [String(y), String(y)]), t('f.allYears'))}
      {sel('color', t('f.color'), colors.map(c => [c, c]), t('f.allColors'))}
      {sel('sort', t('f.sort'), [['new', t('f.sortNew')], ['low', t('f.low')], ['high', t('f.high')]], t('f.sortPop'))}
      <div className="col-span-2 flex items-center gap-3 md:col-span-4 lg:col-span-1">
        <label className="flex items-center gap-2 text-sm font-bold"><input type="checkbox" name="stock" value="1" defaultChecked={cur.stock === '1'} className="h-5 w-5 accent-[#D6001C]" />{t('f.stock')}</label>
        <button className="btn !min-h-[42px] px-4 text-sm">{t('f.apply')}</button>
        <a href={action + (Object.keys(hidden).length ? '?' + new URLSearchParams(hidden) : '')} className="text-sm underline">{t('f.clear')}</a>
      </div>
    </form>
  );
}
