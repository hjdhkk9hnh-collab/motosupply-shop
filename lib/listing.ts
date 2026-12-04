export type SP = Record<string, string | undefined>;
export const PER = 24;
export const listOpts = (sp: SP, l: any, maker?: string) => ({
  l, maker: maker || sp.maker || undefined, cat: sp.cat || undefined, model: sp.model || undefined, year: sp.model && sp.year ? Number(sp.year) || undefined : undefined, color: sp.color || undefined,
  sort: (['new', 'low', 'high'].includes(sp.sort || '') ? sp.sort : undefined) as 'new' | 'low' | 'high' | undefined, flag: sp.flag === 'offers' ? ('offers' as const) : sp.sort === 'best' ? ('best' as const) : undefined,
  inStock: sp.stock === '1', limit: PER + 1, offset: Math.max(0, (Number(sp.page) || 1) - 1) * PER
});
