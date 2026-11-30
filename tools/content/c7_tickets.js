/* ნაწილი VII: წარსული ბილეთები, ამოცანა-ამოცანა */
part('VII. წარსული ბილეთები');

const sgn = (v) => String(v).replace(/-/g, '−');
const num4 = (v, d = 4) => sgn(Math.round(v * 10 ** d) / 10 ** d);
const stmt = (html) => `<div class="stmt">${html}</div>`;

/* ───── დამხმარეები: ერთი ამოცანის სავარჯიშოები ───── */
function cvSteps(data, keyName) {
  const n = data.length, m = data.reduce((a, b) => a + b, 0) / n;
  const ss = data.reduce((a, x) => a + (x - m) ** 2, 0), s = Math.sqrt(ss / (n - 1)), cv = 100 * s / m;
  return [nums('გამოთვალე საშუალო, სტანდარტული გადახრა S (n − 1-ით) და ვარიაციის კოეფიციენტი (%).',
    [{ lab: '~x~ =', a: m, tol: 0.001, key: [keyName, 0] }, { lab: 'S =', a: s, tol: 0.006, at: num4(s, 3), key: [keyName, 2] }, { lab: 'C<sub>Var</sub> =', a: cv, tol: 0.1, pct: true, at: num4(cv, 2) + '%', key: [keyName, 3] }],
    `~x~ = [[${sgn(data.reduce((a, b) => a + b, 0))}|${n}]] = ${num4(m, 2)}; SS = ${num4(ss, 2)}; S<sup>2</sup> = [[${num4(ss, 2)}|${n - 1}]] ≈ ${num4(ss / (n - 1), 3)}; S ≈ ${num4(s, 3)}; C<sub>Var</sub> = [[S|~x~]] · 100% ≈ ${num4(cv, 2)}%.`,
    'ნაბიჯები: საშუალო → SS → S<sup>2</sup> → S → C<sub>Var</sub>.')];
}
function cvCompareSteps(C, F, key) {
  const one = (d) => { const n = d.length, m = d.reduce((a, b) => a + b, 0) / n, ss = d.reduce((a, x) => a + (x - m) ** 2, 0), s = Math.sqrt(ss / (n - 1)); return { m, ss, s, cv: 100 * s / m }; };
  const c = one(C), f = one(F);
  return [
    nums('გამოთვალე ორივე შერჩევის ვარიაციის კოეფიციენტი (%).', [
      { lab: 'ცელსიუსი, C<sub>Var</sub> =', a: c.cv, tol: 0.1, pct: true, at: num4(c.cv, 2) + '%', key: [key + '.cvC', 3] },
      { lab: 'ფარენჰაიტი, C<sub>Var</sub> =', a: f.cv, tol: 0.1, pct: true, at: num4(f.cv, 2) + '%', key: [key + '.cvF', 3] }],
    `ცელსიუსი: ~x~ = ${num4(c.m, 2)}, SS = ${num4(c.ss, 2)}, S ≈ ${num4(c.s, 3)}, C<sub>Var</sub> ≈ ${num4(c.cv, 2)}%. ფარენჰაიტი: ~x~ = ${num4(f.m, 2)}, SS = ${num4(f.ss, 2)}, S ≈ ${num4(f.s, 3)}, C<sub>Var</sub> ≈ ${num4(f.cv, 2)}%.`,
    'თითოეულისთვის: ~x~, SS, S<sup>2</sup> = [[SS|4]], S, C<sub>Var</sub>.'),
    mc('რომელი შერჩევაა უფრო ცვალებადი?', ['ცელსიუსით გაზომილი', 'ფარენჰაიტით გაზომილი', 'ერთნაირად ცვალებადია'], f.cv > c.cv ? 1 : 0,
      `ფარენჰაიტის C<sub>Var</sub> (${num4(f.cv, 1)}%) მეტია ცელსიუსისაზე (${num4(c.cv, 1)}%): საშუალოსთან შედარებით ის უფრო ცვალებადია.`, 'რომელი C<sub>Var</sub> არის მეტი?'),
  ];
}
function binomAtLeast(n, p, k) {
  let s = 0; for (let j = k; j <= n; j++) { let c = 1; for (let t = 0; t < j; t++) c = c * (n - t) / (t + 1); s += c * p ** j * (1 - p) ** (n - j); } return s;
}
function binomStep(q, n, p, k, key, extra = '') {
  const v = binomAtLeast(n, p, k);
  const tol = v < 0.01 ? Math.max(0.0000006, v * 0.02) : 0.0006;
  const terms = [];
  for (let j = k; j <= n; j++) terms.push(`C<sub>${n}</sub><sup>${j}</sup> · ${p}<sup>${j}</sup> · ${sgn(Math.round((1 - p) * 100) / 100)}<sup>${n - j}</sup>`);
  return num(q, [v, v < 0.001 ? num4(v, 7) : num4(v, 4)], `${extra}n = ${n}, p = ${p}; P(X ≥ ${k}) = ${terms.join(' + ')} ≈ ${v < 0.001 ? num4(v, 7) : num4(v, 4)}.`, `„მაინც“ და „არანაკლებ“ ნიშნავს X ≥ ${k}: შეკრიბე ალბათობები ${k}-დან ${n}-მდე.`, { tol, key });
}
function lawOf(xs, ps, f) {
  const m = new Map();
  xs.forEach((x, i) => { const y = Math.round(f(x) * 1e9) / 1e9; m.set(y, Math.round(((m.get(y) || 0) + ps[i]) * 1e9) / 1e9); });
  return [...m.entries()].sort((a, b) => a[0] - b[0]);
}
function rvSteps(o) {
  const { xs, ps, key } = o;
  const F = []; let acc = 0; ps.forEach((p) => { acc = Math.round((acc + p) * 1e9) / 1e9; F.push(acc); });
  const M = xs.reduce((a, x, i) => a + x * ps[i], 0), M2 = xs.reduce((a, x, i) => a + x * x * ps[i], 0), D = M2 - M * M;
  const out = [];
  if (o.F !== undefined) {
    const fields = [{ lab: `x < ${sgn(xs[0])}:`, a: 0, tol: 0.001 }];
    xs.forEach((x, i) => fields.push({ lab: i < xs.length - 1 ? `${sgn(x)} ≤ x < ${sgn(xs[i + 1])}:` : `x ≥ ${sgn(x)}:`, a: F[i], tol: 0.001 }));
    out.push(nums('განაწილების ფუნქცია: შეავსე F(x) ყველა შუალედისთვის.', fields, `დაგროვილი ჯამები: 0; ${F.map((v) => sgn(v)).join('; ')}.`, 'ყოველ შუალედში წინას ამ მნიშვნელობის ალბათობა ემატება.'));
    const v = xs.reduce((a, x, i) => (x <= o.F ? a + ps[i] : a), 0);
    out.push(num(`იპოვე F(${sgn(o.F)}).`, Math.round(v * 1e9) / 1e9, `${sgn(o.F)} ${v === 0 ? 'პირველ მნიშვნელობაზე ნაკლებია: F = 0.' : `შუალედშია, სადაც F = ${sgn(Math.round(v * 1e6) / 1e6)}.`}`, `რომელ შუალედში ხვდება ${sgn(o.F)}?`, { tol: 0.001, key: o.Fkey }));
  }
  if (o.mode) {
    const top = Math.max(...ps); const modes = xs.filter((x, i) => ps[i] === top);
    out.push(num('იპოვე მოდა.', modes[0], `უდიდესი ალბათობა (${sgn(top)}) მნიშვნელობა ${sgn(modes[0])}-ს აქვს.`, 'მოდა მნიშვნელობაა, არა ალბათობა.', { int: true, key: [key + '.rv', 'modes', 0] }));
    const med = xs[F.findIndex((v) => v >= 0.5 - 1e-12)];
    out.push(num('იპოვე მედიანა.', med, `დაგროვილი ალბათობები: ${F.map(sgn).join(', ')}. პირველი, სადაც F ≥ 0.5: ${sgn(med)}.`, 'სად აღწევს F 0.5-ს?', { int: true, key: [key + '.rv', 'median'] }));
  }
  if (o.eta) {
    const L = lawOf(xs, ps, o.eta.f);
    out.push(nums(`შეადგინე ${o.eta.label}-ის განაწილების კანონი: ჩაწერე ალბათობა თითოეული მნიშვნელობისთვის.`,
      L.map(([y, p], i) => ({ lab: `P(${o.eta.sym} = ${sgn(y)}) =`, a: p, tol: 0.001, key: o.eta.key ? [o.eta.key, i, 1] : undefined })),
      `მნიშვნელობები ფორმულით: ${xs.map((x) => sgn(Math.round(o.eta.f(x) * 1e9) / 1e9)).join(', ')}. ტოლები ერთიანდება, ალბათობები იკრიბება; ზრდადობით: ${L.map(([y, p]) => `${sgn(y)} (${sgn(p)})`).join(', ')}.`,
      'ჯერ გამოთვალე ახალი მნიშვნელობა ყოველი ξ-ისთვის.'));
  }
  if (o.P) {
    const [a, b, lc, rc] = o.P;
    const inside = xs.map((x, i) => [x, ps[i]]).filter(([x]) => (lc ? x >= a : x > a) && (rc ? x <= b : x < b));
    const v = Math.round(inside.reduce((s, [, p]) => s + p, 0) * 1e9) / 1e9;
    out.push(num(`იპოვე P(${sgn(a)} ${lc ? '≤' : '<'} ${o.sym || 'ξ'} ${rc ? '≤' : '<'} ${sgn(b)}).`, v,
      inside.length ? `შუალედში ხვდება ${inside.map(([x]) => sgn(x)).join(' და ')}: ${inside.map(([, p]) => sgn(p)).join(' + ')} = ${sgn(v)}.` : 'შუალედში მნიშვნელობა არ ხვდება: 0.',
      'ჩამოწერე მნიშვნელობები, რომლებიც შუალედშია.', { tol: 0.001, key: o.Pkey }));
  }
  if (o.D) {
    const [c, label] = o.D;
    out.push(nums(`გამოთვალე M, M(${o.sym || 'ξ'}<sup>2</sup>), D და ${label}.`, [
      { lab: `M(${o.sym || 'ξ'}) =`, a: M, tol: 0.001, key: [key + '.rv', 'M'] },
      { lab: `M(${o.sym || 'ξ'}<sup>2</sup>) =`, a: M2, tol: 0.001, key: [key + '.rv', 'M2'] },
      { lab: `D(${o.sym || 'ξ'}) =`, a: D, tol: 0.001, key: [key + '.rv', 'D'] },
      { lab: `${label} =`, a: c * c * D, tol: 0.01, key: o.Dkey }],
    `M = ${num4(M)}; M(${o.sym || 'ξ'}<sup>2</sup>) = ${num4(M2)}; D = ${num4(M2)} − ${num4(M)}<sup>2</sup> = ${num4(D)}; ${label} = ${sgn(c)}<sup>2</sup> · ${num4(D)} = ${num4(c * c * D)}.`,
    'D(aξ + b) = a<sup>2</sup> · D(ξ).'));
  }
  return out;
}
function spearSteps(rx, ry, key) {
  const n = rx.length; let s = 0; rx.forEach((a, i) => { s += (a - ry[i]) ** 2; });
  const rs = 1 - 6 * s / (n * (n * n - 1)), ar = Math.abs(rs);
  const strength = ar >= 0.7 ? 2 : ar >= 0.3 ? 1 : 0;
  return [
    nums('იპოვე ∑D<sup>2</sup> და r<sub>s</sub>.', [{ lab: '∑D<sup>2</sup> =', a: s, tol: 0, key: [key, 0] }, { lab: 'r<sub>s</sub> =', a: rs, tol: 0.002, key: [key, 1] }],
      spearTable(rx, ry) + `r<sub>s</sub> = 1 − [[6 · ${s}|${n}(${n}<sup>2</sup> − 1)]] = 1 − [[${6 * s}|${n * (n * n - 1)}]] ≈ ${num4(rs, 3)}.`, 'D = r<sub>x</sub> − r<sub>y</sub>.'),
    mc('დასკვნა: როგორი კავშირია?', ['სუსტი', 'საშუალო', 'ძლიერი'], strength,
      `|r<sub>s</sub>| ≈ ${num4(ar, 3)}: ${['სუსტი', 'საშუალო', 'ძლიერი'][strength]} ${rs >= 0 ? 'დადებითი' : 'უარყოფითი'} კავშირი.`, 'სკალა: 0.3 და 0.7.'),
  ];
}
function spearTable(rx, ry) { return spTable(rx, ry); }
function regSteps(X, Y, x0, key, ylab) {
  const g = regInfo(X, Y), ar = Math.abs(g.r), strength = ar >= 0.7 ? 2 : ar >= 0.3 ? 1 : 0, yp = g.a + g.b * x0;
  return [
    nums('ა) გამოთვალე საშუალოები, ჯამები და r.', [
      { lab: '~x~ =', a: g.mx, tol: 0.001, key: [key, 'mx'] }, { lab: '~y~ =', a: g.my, tol: 0.001, key: [key, 'my'] },
      { lab: '∑(x − ~x~)(y − ~y~) =', a: g.sxy, tol: 0.01, key: [key, 'sxy'] }, { lab: '∑(x − ~x~)<sup>2</sup> =', a: g.sxx, tol: 0.01, key: [key, 'sxx'] },
      { lab: '∑(y − ~y~)<sup>2</sup> =', a: g.syy, tol: 0.01, key: [key, 'syy'] }, { lab: 'r =', a: g.r, tol: 0.002, at: num4(g.r, 3), key: [key, 'r'] }],
    regTable(X, Y) + `r = [[${num4(g.sxy, 2)}|√{${num4(g.sxx, 2)} · ${num4(g.syy, 2)}}]] ≈ ${num4(g.r, 3)}.`, 'ჯერ ~x~ და ~y~, მერე ცხრილი.'),
    mc('დასკვნა: როგორი კავშირია ამ სიდიდეებს შორის?', ['სუსტი', 'საშუალო', 'ძლიერი'], strength,
      `|r| ≈ ${num4(ar, 3)}: ${['სუსტი', 'საშუალო', 'ძლიერი'][strength]} ${g.r >= 0 ? 'დადებითი' : 'უარყოფითი'} კავშირი.`, 'სკალა: 0.3 და 0.7.'),
    nums(`ბ) შეადგინე რეგრესიის წრფე და იპოვე ${ylab} საპროგნოზო მნიშვნელობა, როცა პრედიქტორი ${x0}-ია.`, [
      { lab: 'b =', a: g.b, tol: 0.002, at: num4(g.b, 4), key: [key, 'b'] }, { lab: 'a =', a: g.a, tol: 0.05, at: num4(g.a, 3), key: [key, 'a'] },
      { lab: `ŷ(${x0}) =`, a: yp, tol: 0.05, at: num4(yp, 2), key: [key, 'pred'] }],
    `b = [[${num4(g.sxy, 2)}|${num4(g.sxx, 2)}]] ≈ ${num4(g.b, 4)}; a = ${num4(g.my, 2)} − ${num4(g.b, 4)} · ${num4(g.mx, 2)} ≈ ${num4(g.a, 3)}. ŷ = ${num4(g.a, 3)} ${g.b < 0 ? '−' : '+'} ${num4(Math.abs(g.b), 4)}x; ŷ(${x0}) ≈ ${num4(yp, 2)}.`,
    'b = [[∑(x − ~x~)(y − ~y~)|∑(x − ~x~)<sup>2</sup>]], a = ~y~ − b~x~.'),
  ];
}
const zt = (z) => ZT[Math.abs(Math.round(z * 100) / 100).toFixed(2)];
function nearestZ(area) {
  let best = null;
  for (const [k, v] of Object.entries(ZT)) { const d = Math.abs(v - area); if (!best || d < best.d - 1e-12) best = { z: +k, d, ties: [+k] }; else if (Math.abs(d - best.d) < 1e-12) best.ties.push(+k); }
  return best.ties.reduce((a, b) => a + b, 0) / best.ties.length;
}
function normSteps(mu, v, a, b, share, key) {
  const s = Math.sqrt(v), z1 = Math.round((a - mu) / s * 100) / 100, z2 = Math.round((b - mu) / s * 100) / 100;
  const P = Math.round(((z2 >= 0 ? zt(z2) : -zt(z2)) - (z1 >= 0 ? zt(z1) : -zt(z1))) * 1e4) / 1e4;
  const same = (z1 >= 0) === (z2 >= 0);
  const z0 = nearestZ(share / 2), lo = mu - z0 * s, hi = mu + z0 * s;
  return [
    nums(`ა) P(${a} < X < ${b}): ჯერ z-ები, მერე ალბათობა.`, [
      { lab: 'z<sub>1</sub> =', a: z1, tol: 0.001, key: [key + '.norm', 0] }, { lab: 'z<sub>2</sub> =', a: z2, tol: 0.001, key: [key + '.norm', 1] }, { lab: 'P =', a: P, tol: 0.0002, key: [key + '.norm', 2] }],
    `σ = √{${v}} = ${sgn(s)}. z<sub>1</sub> = [[${a} − ${mu}|${sgn(s)}]] = ${sgn(z1)}, z<sub>2</sub> = [[${b} − ${mu}|${sgn(s)}]] = ${sgn(z2)}. ${same ? `ერთ მხარეს: ${zt(Math.max(Math.abs(z1), Math.abs(z2))).toFixed(4)} − ${zt(Math.min(Math.abs(z1), Math.abs(z2))).toFixed(4)}` : `სხვადასხვა მხარეს: ${zt(z1).toFixed(4)} + ${zt(z2).toFixed(4)}`} = ${P.toFixed(4)}.`,
    'σ დისპერსიიდან ფესვია.'),
    nums(`ბ) რა საზღვრებშია განაწილების შუა ${Math.round(share * 100)}%?`, [
      { lab: 'z<sub>0</sub> =', a: z0, tol: 0.006, key: [key + '.mid', 0] }, { lab: 'ქვედა:', a: lo, tol: 0.03, key: [key + '.mid', 2] }, { lab: 'ზედა:', a: hi, tol: 0.03, key: [key + '.mid', 3] }],
    `T(z<sub>0</sub>) = [[${share}|2]] = ${sgn(share / 2)}; ცხრილიდან z<sub>0</sub> ≈ ${sgn(z0)}. ${mu} ± ${sgn(z0)} · ${sgn(s)} = (${num4(lo, 2)}; ${num4(hi, 2)}).`,
    'ცხრილში ეძებე [[p|2]].'),
  ];
}
const ZC = { 90: 1.645, 95: 1.96, 96: 2.05, 99: 2.58 };
function ciStep(n, mean, v, conf, key) {
  const s = Math.sqrt(v), se = s / Math.sqrt(n), z = ZC[conf], lo = mean - z * se, hi = mean + z * se;
  return nums(`იპოვე ${conf}% ნდობის ინტერვალი.`, [
    { lab: '[[σ|√{n}]] =', a: se, tol: 0.002, at: num4(se, 4), key: [key, 0] }, { lab: 'კოეფიციენტი =', a: z, tol: 0.006 },
    { lab: 'ქვედა:', a: lo, tol: 0.006, at: num4(lo, 3), key: [key, 2] }, { lab: 'ზედა:', a: hi, tol: 0.006, at: num4(hi, 3), key: [key, 3] }],
  `σ = √{${v}} = ${sgn(s)}; [[σ|√{n}]] = [[${sgn(s)}|√{${n}}]] ≈ ${num4(se, 4)}; ${conf}% ⇒ ${z}; ${mean} ± ${z} · ${num4(se, 4)} ≈ (${num4(lo, 3)}; ${num4(hi, 3)}).`,
  'σ = √{დისპერსია}; კოეფიციენტი ცხრილიდან.');
}
function ticket(id, title, src, problems, recap) {
  const steps = [];
  problems.forEach((p, i) => {
    const rk = `${id}_p${i + 1}`;
    REFS[rk] = { lab: `${src}, ამოცანა ${i + 1}`, html: stmt(p.stmt) };
    p.steps.forEach((s) => { s.ref = [rk].concat(s.ref || []); s.src = s.src || `${src}, ამოცანა ${i + 1}`; s.eyebrow = 'ბილეთის ამოცანა'; steps.push(s); });
  });
  lesson({ id, title, steps, recap: recap || '<p>ბილეთი ამოხსნილია. ის, რაც შეგეშალა, შესაბამის გაკვეთილში გაიმეორე და ბილეთს რამდენიმე დღეში დაუბრუნდი.</p>' });
}
globalThis.T7 = { cvSteps, cvCompareSteps, binomStep, rvSteps, spearSteps, regSteps, normSteps, ciStep, ticket, lawOf, nearestZ, stmt, sgn, num4 };

/* ───── შესავალი ───── */
lesson({ id: 'tk0', title: 'როგორ ვიმუშაოთ ბილეთებზე', steps: [
  learn('ბილეთები ამ ნაწილში', `
<p>აქ შვიდი წარსული ბილეთია ფოტოებიდან, ამოცანა-ამოცანა. ყოველ სავარჯიშოს თავზე ამოცანის პირობა ჩანს.</p>
<ul>
<li>ბილეთი A და ბილეთი 6: წელი ფოტოზე არ ჩანს;</li>
<li>ბილეთები 2 და 8: დასკვნითი გამოცდა, 2021;</li>
<li>ბილეთი 4: დასკვნითი გამოცდა, 2023-24;</li>
<li>ბილეთი 10 ამოცანით: ფოტო 2024 წლის იანვრიდან;</li>
<li>ბილეთი B: სამამოცანიანი ფოტო.</li>
</ul>
<p><b>როგორ:</b> ჯერ ფურცელზე ამოხსენი მთელი ამოცანა, თითქოს გამოცდაზე ხარ; შემდეგ პასუხები ველებში ჩაწერე. თუ შეგეშალა, დაუბრუნდი შესაბამის გაკვეთილს (I–VI ნაწილი).</p>
<p><b>დამრგვალება:</b> შუალედურ შედეგებს 3–4 ათწილადი შეუნარჩუნე, საბოლოო პასუხი 2–3 ათწილადამდე დაამრგვალე. ველები მცირე დამრგვალებას იღებს.</p>`, { src: 'ბილეთების ფოტოები' }),
], recap: '<p>წარმატებები!</p>' });

/* ───── ბილეთი A ───── */
const DTA2 = dist(null, ['−1', '1', '4', '9'], ['0.15', '0.25', '0.45', '0.15']);
ticket('tkA', 'ბილეთი A (6 ამოცანა)', 'ბილეთი A', [
  { stmt: '<p>ტემპერატურის გაზომვისას იანვრის თვის გარკვეულ პერიოდში შემდეგი შედეგები დაფიქსირდა: 5, 7, 10, 5, −3, 0, −1, 5, 7, 6. გამოთვალეთ ვარიაციის კოეფიციენტი. (3 ქულა)</p>', steps: cvSteps([5, 7, 10, 5, -3, 0, -1, 5, 7, 6], 'T25.cv') },
  { stmt: '<p>დამწყები სპორტსმენი ისარს მიზანში ახვედრებს საშუალოდ 28% შემთხვევაში. იპოვეთ ალბათობა იმისა, რომ 10-ჯერ გასროლისას ის მიზანს მოახვედრებს 9-ჯერ მაინც. (3 ქულა)</p>', steps: [binomStep('იპოვე ალბათობა (შეგიძლია ჩაწერო 7.91e-5 სახითაც).', 10, 0.28, 9, 'T25.binom')] },
  { stmt: `<p>ξ შემთხვევითი სიდიდის განაწილების კანონია:</p>${DTA2}<p>შეადგინეთ განაწილების ფუნქცია და იპოვეთ F(−2.93) (3 ქულა); P(−2.63 ≤ ξ < 3.26) (1 ქულა); შეადგინეთ η = 7 − 8ξ შემთხვევითი სიდიდის განაწილების კანონი (2 ქულა); გამოთვალეთ D(−9ξ) (3 ქულა).</p>`,
    steps: rvSteps({ xs: [-1, 1, 4, 9], ps: [0.15, 0.25, 0.45, 0.15], key: 'T25', F: -2.93, Fkey: 'T25.F(-2.93)', P: [-2.63, 3.26, true, false], Pkey: 'T25.P', eta: { f: (x) => 7 - 8 * x, label: 'η = 7 − 8ξ', sym: 'η', key: 'T25.eta' }, D: [-9, 'D(−9ξ)'], Dkey: 'T25.D(-9)' }) },
  { stmt: '<p>მასწავლებელმა, რომელიც დაინტერესებული იყო ბავშვის კლასელების მიერ მოწონებასა და მის კლასში ჩართულობას შორის კავშირით, ამ ორი განზომილების მიხედვით ბავშვების რანჟირება მოახდინა. დავუშვათ, რომ 10 ბავშვისთვის მიღებულია შემდეგი რანგები:</p><p>მოწონება X: 3, 6, 2, 9, 10, 1, 7, 8, 4, 5.<br>ჩართულობა Y: 2, 1, 4, 10, 6, 8, 7, 5, 9, 3.</p><p>გამოთვალეთ კორელაციის კოეფიციენტი და გამოიტანეთ დასკვნა ამ ორი მახასიათებლის კორელაციის შესახებ. (3 ქულა)</p>',
    steps: spearSteps([3, 6, 2, 9, 10, 1, 7, 8, 4, 5], [2, 1, 4, 10, 6, 8, 7, 5, 9, 3], 'T25.rs') },
  { stmt: '<p>სტატისტიკაში შუალედური გამოცდის (X) და საბოლოო გამოცდის (Y) ქულებია:</p><p>X: 16, 17, 18, 12, 20, 12, 12, 18, 20, 25.<br>Y: 34, 25, 25, 23, 24, 35, 23, 25, 29, 30.</p><p>ა) გამოთვალეთ კორელაციის კოეფიციენტი და გამოიტანეთ დასკვნა ამ სიდიდეების კორელაციის შესახებ (4 ქულა); ბ) შეადგინეთ რეგრესიის წრფის განტოლება და იპოვეთ საბოლოო გამოცდის ქულის საპროგნოზო მნიშვნელობა, როცა პრედიქტორი უდრის 23 (2 ქულა).</p>',
    steps: regSteps([16, 17, 18, 12, 20, 12, 12, 18, 20, 25], [34, 25, 25, 23, 24, 35, 23, 25, 29, 30], 23, 'T25.reg', 'საბოლოო გამოცდის ქულის') },
  { stmt: '<p>მოსწავლეთა ტესტირების ქულები ნორმალურადაა განაწილებული საშუალოთი 90 და დისპერსიით 25. ა) იპოვეთ ალბათობა იმისა, რომ შემთხვევით შერჩეული თანამშრომლის ქულა იქნება 78-სა და 83-ს შორის (2 ქულა); ბ) ქულათა რა საზღვრებშია მოთავსებული განაწილების შუა 89% (2 ქულა).</p>',
    steps: normSteps(90, 25, 78, 83, 0.89, 'T25') },
]);
