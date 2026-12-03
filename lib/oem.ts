/** Part-number normalization: "45107-MGZ-J01", "45107 mgz j01" and "45107MGZJ01" are the same part. */
export const normalizeOem = (s: string) => (s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
