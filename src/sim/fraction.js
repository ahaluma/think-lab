// Exact rotation rates as fractions, so 24 teeth driving 8 teeth is exactly 3, not 2.9999.
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));

export function frac(n, d = 1) {
  if (d < 0) [n, d] = [-n, -d];
  const g = gcd(n, d) || 1;
  return { n: n / g, d: d / g };
}
export const mul = (a, b) => frac(a.n * b.n, a.d * b.d);
export const neg = (a) => frac(-a.n, a.d);
export const eq = (a, b) => a.n === b.n && a.d === b.d;
export const abs = (a) => frac(Math.abs(a.n), a.d);
export const sign = (a) => Math.sign(a.n);
export const toNumber = (a) => a.n / a.d;
export const lessAbs = (a, b) => Math.abs(a.n) * b.d < Math.abs(b.n) * a.d;

/** "3", "1/3", "2/3" */
export function fracText(a) {
  const x = abs(a);
  return x.d === 1 ? `${x.n}` : `${x.n}/${x.d}`;
}
export function parseFrac(s) {
  const [n, d = '1'] = String(s).split('/');
  return frac(+n, +d);
}
