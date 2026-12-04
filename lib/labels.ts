export const cartLabels = (t: (k: string, v?: Record<string, string | number>) => string) => ({
  title: t('c.title'), empty: t('c.empty'), continue: t('c.continue'), sub: t('c.sub'), ship: t('c.ship'), free: t('c.free'), disc: t('c.disc'), total: t('c.total'),
  coupon: t('c.coupon'), apply: t('c.apply'), rm: t('c.rm'), checkout: t('c.checkout'), couponBad: t('c.couponBad'), couponOk: t('c.couponOk'),
  shipLeft: t('c.shipLeft', { n: '{n}' }), shipOk: t('c.shipOk'), unavail: t('c.unavail'), kit: t('c.kit'),
  guest: t('o.guest'), summary: t('o.summary'), required: t('o.required'), badPhone: t('o.badPhone')
});
