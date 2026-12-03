/** Selectable years for a model. Uses the admin-set range; otherwise a placeholder range (set real ranges in the admin). */
export const yearsFor = (m: { yf: number | null; yt: number | null }) => {
  const to = m.yt ?? new Date().getFullYear(), from = m.yf ?? Math.max(2010, to - 15);
  return Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => to - i);
};
