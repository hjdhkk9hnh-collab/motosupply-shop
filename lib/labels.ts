export type TF = (k: string, v?: Record<string, string | number>) => string;
export const cartLabels = (t: TF) => Object.fromEntries(
  [['title', 'c.title'], ['empty', 'c.empty'], ['continue', 'c.continue'], ['sub', 'c.sub'], ['ship', 'c.ship'], ['free', 'c.free'], ['disc', 'c.disc'], ['total', 'c.total'], ['coupon', 'c.coupon'], ['apply', 'c.apply'], ['rm', 'c.rm'], ['checkout', 'c.checkout'], ['couponBad', 'c.couponBad'], ['couponOk', 'c.couponOk'], ['shipLeft', 'c.shipLeft'], ['shipOk', 'c.shipOk'], ['unavail', 'c.unavail']].map(([k, v]) => [k, t(v)]));
