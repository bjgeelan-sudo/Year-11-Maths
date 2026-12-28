// Auto-marked skill drills: every call makes new numbers. Loaded into the page by build.py.
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[rnd(0, a.length - 1)];
const dp = (x, n) => Math.round((x + Number.EPSILON) * 10 ** n) / 10 ** n;
const rad = d => d * Math.PI / 180;
const money = x => '$' + x.toLocaleString('en-AU', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const poly = (m, c) => `${m === 1 ? '' : m === -1 ? '−' : m < 0 ? '−' + -m : m}x${c ? (c > 0 ? ' + ' + c : ' − ' + -c) : ''}`;

// Each generator returns {q, a (number), places, how}
const DRILLS = [
  { id: 'median', topic: 'gm-data', name: 'Median', make() {
    const d = Array.from({ length: pick([7, 8, 9, 10]) }, () => rnd(5, 60)), s = d.slice().sort((x, y) => x - y), n = s.length, a = n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
    return { q: `Find the median of: ${d.join(', ')}`, a, places: 1, how: `In order: ${s.join(', ')}. The middle ${n % 2 ? 'value' : 'pair'} gives ${a}.` }; } },
  { id: 'iqr', topic: 'gm-data', name: 'Interquartile range', make() {
    const n = pick([7, 9, 11]), s = Array.from({ length: n }, () => rnd(10, 80)).sort((x, y) => x - y), half = (n - 1) / 2;
    const med = v => v.length % 2 ? v[(v.length - 1) / 2] : (v[v.length / 2 - 1] + v[v.length / 2]) / 2;
    const q1 = med(s.slice(0, half)), q3 = med(s.slice(half + 1));
    return { q: `Find the interquartile range of: ${s.join(', ')}`, a: q3 - q1, places: 1, how: `Leave out the median, then Q1 = ${q1} and Q3 = ${q3}. IQR = ${q3} − ${q1} = ${dp(q3 - q1, 1)}.` }; } },
  { id: 'arith', topic: 'gm-sequences', name: 'Arithmetic term', make() {
    const a = rnd(-10, 30), d = pick([-7, -4, -3, 3, 4, 6, 9]), n = rnd(8, 25);
    return { q: `An arithmetic sequence has t_{0} = ${a} and common difference ${d}. Find t_{${n}}.`, a: a + n * d, places: 0, how: `t_{n} = t_{0} + nd = ${a} + ${n} × (${d}) = ${a + n * d}.` }; } },
  { id: 'geom', topic: 'gm-sequences', name: 'Geometric term', make() {
    const a = pick([2, 3, 5, 100, 200]), r = pick([2, 3, 1.5, 0.5, 1.2]), n = rnd(3, 6), v = a * r ** n;
    return { q: `A geometric sequence has t_{0} = ${a} and common ratio ${r}. Find t_{${n}} (2 decimal places).`, a: dp(v, 2), places: 2, how: `t_{n} = t_{0} × R^{n} = ${a} × ${r}^{${n}} = ${dp(v, 2)}.` }; } },
  { id: 'pct', topic: 'gm-finance', name: 'Percentage change', make() {
    const old = rnd(4, 60) * 5, p = pick([-30, -15, -8, 6, 12, 25, 40]), now = dp(old * (1 + p / 100), 2);
    return { q: `A price changes from ${money(old)} to ${money(now)}. Find the percentage change (negative if it fell).`, a: p, places: 1, how: `(new − old) ÷ old × 100 = (${now} − ${old}) ÷ ${old} × 100 = ${p}%.` }; } },
  { id: 'simple', topic: 'gm-finance', name: 'Simple interest', make() {
    const p = rnd(10, 90) * 100, r = pick([3, 4.5, 5, 6.2, 7]), t = rnd(2, 6), a = dp(p * r * t / 100, 2);
    return { q: `Find the simple interest on ${money(p)} at ${r}% p.a. for ${t} years, in dollars.`, a, places: 2, how: `I = PrT ÷ 100 = ${p} × ${r} × ${t} ÷ 100 = ${money(a)}.` }; } },
  { id: 'compound', topic: 'gm-finance', name: 'Compound interest', make() {
    const p = rnd(10, 90) * 100, r = pick([3, 4, 4.8, 6]), t = rnd(2, 6), m = pick([[1, 'annually'], [4, 'quarterly'], [12, 'monthly']]), a = dp(p * (1 + r / 100 / m[0]) ** (m[0] * t), 2);
    return { q: `${money(p)} is invested at ${r}% p.a. compounding ${m[1]} for ${t} years. Find the final value in dollars.`, a, places: 2, how: `A = P(1 + r ÷ (100 × ${m[0]}))^{${m[0] * t}} = ${money(a)}.` }; } },
  { id: 'deprec', topic: 'gm-finance', name: 'Reducing balance depreciation', make() {
    const p = rnd(8, 60) * 1000, r = pick([10, 12, 15, 20, 25]), t = rnd(2, 5), a = dp(p * (1 - r / 100) ** t, 2);
    return { q: `A car bought for ${money(p)} depreciates at ${r}% p.a. reducing balance. Find its value after ${t} years, in dollars.`, a, places: 2, how: `V = ${p} × (1 − ${r}/100)^{${t}} = ${money(a)}.` }; } },
  { id: 'gradient', topic: 'gm-linear', name: 'Gradient', make() {
    const x1 = rnd(-6, 2), x2 = x1 + rnd(2, 8), y1 = rnd(-10, 10), y2 = y1 + rnd(-12, 12), a = (y2 - y1) / (x2 - x1);
    return { q: `Find the gradient of the line through (${x1}, ${y1}) and (${x2}, ${y2}) (2 decimal places if needed).`, a: dp(a, 2), places: 2, how: `(y₂ − y₁) ÷ (x₂ − x₁) = ${y2 - y1} ÷ ${x2 - x1} = ${dp(a, 2)}.` }; } },
  { id: 'simul', topic: 'gm-linear', name: 'Simultaneous equations', make() {
    const x = rnd(-5, 8), y = rnd(-5, 8), m1 = pick([1, 2, 3]), m2 = pick([-3, -2, -1, 4]), c1 = y - m1 * x, c2 = y - m2 * x;
    return { q: `The lines y = ${poly(m1, c1)} and y = ${poly(m2, c2)} intersect. Find the x-coordinate.`, a: x, places: 0, how: `Set them equal and solve: x = ${x} (then y = ${y}).` }; } },
  { id: 'matmul', topic: 'gm-matrices', name: 'Matrix product', make() {
    const A = [[rnd(-4, 6), rnd(-4, 6)], [rnd(-4, 6), rnd(-4, 6)]], B = [[rnd(-4, 6), rnd(-4, 6)], [rnd(-4, 6), rnd(-4, 6)]], i = rnd(0, 1), j = rnd(0, 1), a = A[i][0] * B[0][j] + A[i][1] * B[1][j];
    const s = M => `[[${M[0]}],[${M[1]}]]`;
    return { q: `A = ${s(A)} and B = ${s(B)}. In the product AB, find the element in row ${i + 1}, column ${j + 1}.`, a, places: 0, how: `Row ${i + 1} of A times column ${j + 1} of B: (${A[i][0]})×(${B[0][j]}) + (${A[i][1]})×(${B[1][j]}) = ${a}.` }; } },
  { id: 'det', topic: 'gm-matrices', name: 'Determinant', make() {
    const [a, b, c, d] = [rnd(-6, 9), rnd(-6, 9), rnd(-6, 9), rnd(-6, 9)];
    return { q: `Find the determinant of [[${a},${b}],[${c},${d}]].`, a: a * d - b * c, places: 0, how: `ad − bc = (${a})(${d}) − (${b})(${c}) = ${a * d - b * c}.` }; } },
  { id: 'lsq', topic: 'gm-bivariate', name: 'Predict from a line', make() {
    const a = rnd(5, 60), b = pick([-3.5, -1.8, 0.6, 1.4, 2.5, 4.2]), x = rnd(4, 30), v = dp(a + b * x, 1);
    return { q: `A fitted line is y = ${a} ${b < 0 ? '−' : '+'} ${Math.abs(b)}x. Predict y when x = ${x}.`, a: v, places: 1, how: `y = ${a} + (${b}) × ${x} = ${v}.` }; } },
  { id: 'euler', topic: 'gm-networks', name: 'Euler’s formula', make() {
    const v = rnd(4, 10), f = rnd(3, 8), e = v + f - 2;
    return { q: `A connected planar graph has ${v} vertices and ${e} edges. How many faces does it have?`, a: f, places: 0, how: `v − e + f = 2, so f = 2 − ${v} + ${e} = ${f}.` }; } },
  { id: 'direct', topic: 'gm-variation', name: 'Direct and inverse variation', make() {
    const inv = Math.random() < 0.5, k = pick([24, 36, 60, 120]), x1 = pick([2, 3, 4, 6]), x2 = pick([8, 10, 12]);
    const y1 = inv ? k / x1 : k * x1, a = dp(inv ? k / x2 : k * x2, 2);
    return { q: `y varies ${inv ? 'inversely' : 'directly'} with x, and y = ${y1} when x = ${x1}. Find y when x = ${x2} (2 decimal places if needed).`, a, places: 2, how: `k = ${inv ? 'xy' : 'y ÷ x'} = ${k}, so y = ${inv ? k + ' ÷ ' + x2 : k + ' × ' + x2} = ${a}.` }; } },
  { id: 'scale', topic: 'gm-measurement', name: 'Scale factors', make() {
    const k = pick([2, 3, 4, 1.5]), kind = pick([['area', 'cm²', 2], ['volume', 'cm³', 3]]), v = rnd(4, 40), a = dp(v * k ** kind[2], 2);
    return { q: `A shape with ${kind[0]} ${v} ${kind[1]} is enlarged by a length scale factor of ${k}. Find the new ${kind[0]} in ${kind[1]}.`, a, places: 2, how: `${kind[0]} is multiplied by k^{${kind[2]}}: ${v} × ${k}^{${kind[2]}} = ${a}.` }; } },
  { id: 'pyth', topic: 'gm-trig', name: 'Pythagoras', make() {
    const x = rnd(3, 20), y = rnd(3, 20), a = dp(Math.hypot(x, y), 2);
    return { q: `A right-angled triangle has shorter sides ${x} cm and ${y} cm. Find the hypotenuse (2 decimal places).`, a, places: 2, how: `√(${x}² + ${y}²) = ${a} cm.` }; } },
  { id: 'cosine', topic: 'gm-trig', name: 'Cosine rule', make() {
    const b = rnd(5, 20), c = rnd(5, 20), A = rnd(35, 140), a = dp(Math.sqrt(b * b + c * c - 2 * b * c * Math.cos(rad(A))), 2);
    return { q: `A triangle has sides ${b} m and ${c} m with an angle of ${A}° between them. Find the third side (2 decimal places).`, a, places: 2, how: `a² = ${b}² + ${c}² − 2×${b}×${c}×cos ${A}°, so a = ${a} m.` }; } },
  { id: 'area', topic: 'gm-trig', name: 'Area of a triangle', make() {
    const b = rnd(5, 25), c = rnd(5, 25), A = rnd(25, 155), a = dp(0.5 * b * c * Math.sin(rad(A)), 2);
    return { q: `Find the area of a triangle with sides ${b} cm and ${c} cm and an included angle of ${A}° (2 decimal places).`, a, places: 2, how: `½ × ${b} × ${c} × sin ${A}° = ${a} cm².` }; } },
];
// An answer counts if it matches to the accuracy asked for. Accepts $, commas, % and the typographic minus.
function drillCorrect(text, d) {
  const n = Number(String(text).replace(/[$,%\s]/g, '').replace(/−/g, '-'));
  return String(text).trim() !== '' && Number.isFinite(n) && Math.abs(n - d.a) <= 0.5 * 10 ** -d.places + 1e-9;
}
