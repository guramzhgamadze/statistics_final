/* ნაწილი VII: წარსული ბილეთები, ამოცანა-ამოცანა */
part('VII. ბილეთები და სავარჯიშო ვარიანტები');

const sgn = (v) => String(v).replace(/-/g, '−');
const num4 = (v, d = 4) => sgn(Math.round(v * 10 ** d) / 10 ** d);
const stmt = (html) => `<div class="stmt">${html}</div>`;
// "=" when the shown rounding is exact, "≈" otherwise
const eq = (v, d) => (Math.abs(v - Math.round(v * 10 ** d) / 10 ** d) < 1e-9 ? '=' : '≈');

/* ───── დამხმარეები: ერთი ამოცანის სავარჯიშოები ───── */
function cvSteps(data, keyName) {
  const n = data.length, m = data.reduce((a, b) => a + b, 0) / n;
  const ss = data.reduce((a, x) => a + (x - m) ** 2, 0), s = Math.sqrt(ss / (n - 1)), cv = 100 * s / m;
  return [nums('გამოთვალე საშუალო, სტანდარტული გადახრა S და ვარიაციის კოეფიციენტი C<sub>Var</sub>. C<sub>Var</sub> პროცენტებში ჩაწერე.',
    [{ lab: '~x~ =', a: m, tol: 0.001, key: [keyName, 0] }, { lab: 'S =', a: s, tol: 0.006, at: num4(s, 3), key: [keyName, 2] }, { lab: 'C<sub>Var</sub> =', a: cv, tol: 0.1, pct: true, at: num4(cv, 2) + '%', key: [keyName, 3] }],
    `~x~ = [[${sgn(data.reduce((a, b) => a + b, 0))}|${n}]] = ${num4(m, 2)}; SS = ${num4(ss, 2)}; S<sup>2</sup> = [[${num4(ss, 2)}|${n - 1}]] ${eq(ss / (n - 1), 3)} ${num4(ss / (n - 1), 3)}; S ${eq(s, 3)} ${num4(s, 3)}; C<sub>Var</sub> = [[S|~x~]] · 100% ${eq(cv, 2)} ${num4(cv, 2)}%.`,
    `ჯერ იპოვე საშუალო ~x~ და გადახრების კვადრატების ჯამი SS = ∑(x − ~x~)<sup>2</sup>. შერჩევაში ${n} მნიშვნელობაა, ამიტომ S<sup>2</sup> = [[SS|${n - 1}]]; S მისი კვადრატული ფესვია. ბოლოს C<sub>Var</sub> = [[S|~x~]] · 100%.`)];
}
function cvCompareSteps(C, F, key) {
  const one = (d) => { const n = d.length, m = d.reduce((a, b) => a + b, 0) / n, ss = d.reduce((a, x) => a + (x - m) ** 2, 0), s = Math.sqrt(ss / (n - 1)); return { m, ss, s, cv: 100 * s / m }; };
  const c = one(C), f = one(F);
  return [
    nums('გამოთვალე ორივე შერჩევის ვარიაციის კოეფიციენტი C<sub>Var</sub> და პროცენტებში ჩაწერე.', [
      { lab: 'ცელსიუსი, C<sub>Var</sub> =', a: c.cv, tol: 0.1, pct: true, at: num4(c.cv, 2) + '%', key: [key + '.cvC', 3] },
      { lab: 'ფარენჰაიტი, C<sub>Var</sub> =', a: f.cv, tol: 0.1, pct: true, at: num4(f.cv, 2) + '%', key: [key + '.cvF', 3] }],
    `ცელსიუსი: ~x~ = ${num4(c.m, 2)}, SS = ${num4(c.ss, 2)}, S ≈ ${num4(c.s, 3)}, C<sub>Var</sub> ≈ ${num4(c.cv, 2)}%. ფარენჰაიტი: ~x~ = ${num4(f.m, 2)}, SS = ${num4(f.ss, 2)}, S ≈ ${num4(f.s, 3)}, C<sub>Var</sub> ≈ ${num4(f.cv, 2)}%.`,
    `თითოეული შერჩევისთვის იპოვე საშუალო ~x~ და გადახრების კვადრატების ჯამი SS. შერჩევაში ${C.length} მნიშვნელობაა, ამიტომ S<sup>2</sup> = [[SS|${C.length - 1}]]; S მისი კვადრატული ფესვია, C<sub>Var</sub> = [[S|~x~]] · 100%.`),
    mc('რომელი შერჩევაა უფრო ცვალებადი?', ['ცელსიუსით გაზომილი', 'ფარენჰაიტით გაზომილი', 'ერთნაირად ცვალებადია'], f.cv > c.cv ? 1 : 0,
      `ფარენჰაიტის C<sub>Var</sub> (${num4(f.cv, 1)}%) მეტია ცელსიუსისაზე (${num4(c.cv, 1)}%): საშუალოსთან შედარებით ის უფრო ცვალებადია.`, 'უფრო ცვალებადია ის შერჩევა, რომლის C<sub>Var</sub>-იც მეტია.'),
  ];
}
// lecture 2: place n·p/100; a fraction -> the next whole place, a whole number -> the mean of that place and the next
function pctStep(data, ps, key) {
  const row = [...data].sort((a, b) => a - b), n = row.length;
  const one = ps.map((p) => {
    const at = n * p / 100, k = Math.floor(at), whole = Number.isInteger(at);
    const a = whole ? (row[k - 1] + row[k]) / 2 : row[k];
    return { p, a, sol: `<p>${p}-პროცენტილი: [[${n} · ${p}|100]] = ${at}. ` + (whole
      ? `ეს მთელი რიცხვია, ამიტომ ვიღებთ მე-${k} და მე-${k + 1} რიცხვების საშუალოს: [[${sgn(row[k - 1])} + ${sgn(row[k])}|2]] = ${sgn(a)}.</p>`
      : `ეს წილადი რიცხვია, ამიტომ ვიღებთ მის მთელ ნაწილს და 1-ს ვუმატებთ: ${k} + 1 = ${k + 1}. მე-${k + 1} რიცხვია ${sgn(a)}.</p>`) };
  });
  return nums(`იპოვე ამ მონაცემების ${ps.map((p) => `${p}-პროცენტილი`).join(' და ')}.`,
    one.map((o, i) => ({ lab: `${o.p}-პროცენტილი:`, a: o.a, tol: 0.001, key: [key, i] })),
    `<p>მონაცემები ზრდის მიხედვით: ${row.map(sgn).join(', ')}.</p>${one.map((o) => o.sol).join('')}`,
    `ჯერ დაალაგე მონაცემები ზრდის მიხედვით. მერე გამოთვალე [[n · p|100]], სადაც n = ${n}. თუ წილადი რიცხვი გამოვიდა, მის მთელ ნაწილს 1 დაუმატე და ამ ნომრის რიცხვი აიღე; თუ მთელი, ამ ნომრისა და მომდევნო რიცხვის საშუალო აიღე.`);
}
function binomAtLeast(n, p, k) {
  let s = 0; for (let j = k; j <= n; j++) { let c = 1; for (let t = 0; t < j; t++) c = c * (n - t) / (t + 1); s += c * p ** j * (1 - p) ** (n - j); } return s;
}
// xdef: one sentence saying what X counts and where p comes from; it opens the hint and the solution
function binomStep(q, n, p, k, key, xdef = '') {
  const v = binomAtLeast(n, p, k);
  const tol = v < 0.01 ? Math.max(0.0000006, v * 0.02) : 0.0006;
  const terms = [], parts = [];
  for (let j = k; j <= n; j++) {
    terms.push(`C<sub>${n}</sub><sup>${j}</sup> · ${p}<sup>${j}</sup> · ${sgn(Math.round((1 - p) * 100) / 100)}<sup>${n - j}</sup>`);
    parts.push(`P(X = ${j})`);
  }
  const opts = { tol, key };
  if (v < 0.001) {
    // the stem stays clean; the answer field says how to type a tiny number
    const [mant, ex] = v.toExponential(2).split('e');
    opts.hintFmt = `ჩაწერე რიცხვი, მაგალითად ${num4(v, 7)}. ასეთი პატარა რიცხვი ასეც შეგიძლია ჩაწერო: ${mant}e${ex}, რაც ${mant} · 10<sup>${sgn(ex)}</sup>-ს ნიშნავს. დამრგვალებული პასუხიც მიიღება.`;
  }
  return num(q, [v, v < 0.001 ? num4(v, 7) : num4(v, 4)], `${xdef}n = ${n}, p = ${p}; P(X ≥ ${k}) = ${terms.join(' + ')} ≈ ${v < 0.001 ? num4(v, 7) : num4(v, 4)}.`,
    `${xdef}„მაინც“ და „სულ ცოტა“ ნიშნავს, რომ X ≥ ${k}. ამიტომ P(X ≥ ${k}) = ${parts.join(' + ')}; თითო შესაკრები ბერნულის ფორმულით გამოთვალე.`, opts);
}
function lawOf(xs, ps, f) {
  const m = new Map();
  xs.forEach((x, i) => { const y = Math.round(f(x) * 1e9) / 1e9; m.set(y, Math.round(((m.get(y) || 0) + ps[i]) * 1e9) / 1e9); });
  return [...m.entries()].sort((a, b) => a[0] - b[0]);
}
// η = max(kξ; c) or min(kξ; c), with a solution that shows both steps: kξ first, then the comparison
function extreme(kind, k, c) {
  const pick = kind === 'max' ? Math.max : Math.min;
  const f = (x) => pick(k * x, c);
  const word = kind === 'max' ? 'უდიდესს' : 'უმცირესს';
  const sol = (xs, ps) => {
    const law = lawOf(xs, ps, f);
    const from = (y) => ps.filter((p, i) => f(xs[i]) === y);
    const joined = law.filter(([y]) => from(y).length > 1);
    const one = ([y, p]) => `P(η = ${sgn(y)}) = ${from(y).length > 1 ? `${from(y).join(' + ')} = ` : ''}${p}`;
    return `<p>ჯერ ვითვლით ${k}ξ-ს: ${xs.map((x) => sgn(k * x)).join(', ')}. მერე თითოეულს ${c}-ს ვადარებთ და ${word} ვიღებთ: ${xs.map((x) => `${kind}(${sgn(k * x)}; ${c}) = ${sgn(f(x))}`).join(', ')}.</p>` +
      `<p>${joined.map(([y]) => `η = ${sgn(y)} ${from(y).length === 2 ? 'ორჯერ' : 'სამჯერ'} მიიღება, ამიტომ მისი ალბათობები იკრიბება: `).join('')}${[...joined, ...law.filter((e) => !joined.includes(e))].map(one).join('; ')}. შემოწმება: ${law.map(([, p]) => p).join(' + ')} = 1.</p>`;
  };
  return { f, label: `η = ${kind}(${k}ξ; ${c})`, sol };
}
function rvSteps(o) {
  const { xs, ps, key } = o;
  const F = []; let acc = 0; ps.forEach((p) => { acc = Math.round((acc + p) * 1e9) / 1e9; F.push(acc); });
  const M = xs.reduce((a, x, i) => a + x * ps[i], 0), M2 = xs.reduce((a, x, i) => a + x * x * ps[i], 0), D = M2 - M * M;
  const out = [];
  const s = o.sym || 'ξ';
  const px = (x) => (x < 0 ? `(${sgn(x)})` : sgn(x));
  const andList = (a) => (a.length > 1 ? `${a.slice(0, -1).join(', ')} და ${a[a.length - 1]}` : a[0]);
  if (o.F !== undefined) {
    const fields = [{ lab: `x < ${sgn(xs[0])}:`, a: 0, tol: 0.001 }];
    xs.forEach((x, i) => fields.push({ lab: i < xs.length - 1 ? `${sgn(x)} ≤ x < ${sgn(xs[i + 1])}:` : `x ≥ ${sgn(x)}:`, a: F[i], tol: 0.001 }));
    const sums = F.map((v, i) => (i === 0 ? sgn(v) : `${sgn(F[i - 1])} + ${sgn(ps[i])} = ${sgn(v)}`));
    out.push(nums('ააგე განაწილების ფუნქცია: ჩაწერე F(x)-ის მნიშვნელობა ყველა შუალედში.', fields,
      `შუალედების მიხედვით F(x) = 0; ${sums.join('; ')}.`,
      'პირველ შუალედში F(x) = 0. ყოველ მომდევნო შუალედში F-ს ემატება იმ მნიშვნელობის ალბათობა, რომლითაც შუალედი იწყება; ბოლო შუალედში F(x) = 1.'));
    const v = xs.reduce((a, x, i) => (x <= o.F ? a + ps[i] : a), 0);
    const i0 = xs.filter((x) => x <= o.F).length - 1, f0 = sgn(o.F);
    const where = i0 < 0 ? `${f0} < ${sgn(xs[0])}` : i0 === xs.length - 1 ? `${f0} ≥ ${sgn(xs[i0])}` : `${sgn(xs[i0])} ≤ ${f0} < ${sgn(xs[i0 + 1])}`;
    out.push(num(`იპოვე F(${f0}).`, Math.round(v * 1e9) / 1e9, `${where}, ამიტომ F(${f0}) = ${sgn(Math.round(v * 1e6) / 1e6)}.`,
      `ჯერ გაარკვიე, რომელ შუალედშია ${f0}; F(${f0}) ამ შუალედის მნიშვნელობაა.`, { tol: 0.001, key: o.Fkey }));
  }
  if (o.mode) {
    const top = Math.max(...ps); const modes = xs.filter((x, i) => ps[i] === top);
    out.push(num('იპოვე მოდა.', modes[0], `უდიდესი ალბათობა ${sgn(top)}-ია და ის მნიშვნელობა ${sgn(modes[0])}-ს აქვს, ამიტომ მოდა ${sgn(modes[0])}-ია.`,
      'მოდა ის მნიშვნელობაა, რომელსაც უდიდესი ალბათობა აქვს. ჩაწერე თვითონ მნიშვნელობა და არა მისი ალბათობა.', { int: true, key: [key + '.rv', 'modes', 0] }));
    const im = F.findIndex((v) => v >= 0.5 - 1e-12), med = xs[im];
    const steps = xs.slice(0, im + 1).map((x, i) => `F(${sgn(x)}) = ${sgn(F[i])} ${i < im ? '<' : '≥'} 0.5`);
    out.push(num('იპოვე მედიანა.', med, `${steps.join('; ')}. მედიანა ${sgn(med)}-ია.`,
      'მედიანა პირველი მნიშვნელობაა, რომელზეც დაგროვილი ალბათობა F 0.5-ს მიაღწევს ან გადააჭარბებს.', { int: true, key: [key + '.rv', 'median'] }));
  }
  if (o.eta) {
    const L = lawOf(xs, ps, o.eta.f), e = o.eta.sym;
    const ys = xs.map((x) => sgn(Math.round(o.eta.f(x) * 1e9) / 1e9));
    out.push(nums(`ააგე ${o.eta.label} სიდიდის განაწილების კანონი: ჩაწერე თითოეული მნიშვნელობის ალბათობა.`,
      L.map(([y, p], i) => ({ lab: `P(${e} = ${sgn(y)}) =`, a: p, tol: 0.001, key: o.eta.key ? [o.eta.key, i, 1] : undefined })),
      o.eta.sol ? o.eta.sol(xs, ps) : `${s} = ${xs.map(sgn).join(', ')} მნიშვნელობებისთვის ${e} = ${ys.join(', ')}. ${L.length < xs.length ? 'ტოლი მნიშვნელობები ერთ მნიშვნელობად ერთიანდება და მათი ალბათობები იკრიბება. ' : ''}მნიშვნელობების ზრდის მიხედვით: ${L.map(([y, p]) => `P(${e} = ${sgn(y)}) = ${sgn(p)}`).join('; ')}.`,
      `ჯერ ყოველი ${s}-ისთვის გამოთვალე ${e}-ის მნიშვნელობა. თუ ორი ერთნაირი მნიშვნელობა გამოვა, ერთად ჩაწერე და მათი ალბათობები შეკრიბე.`));
  }
  if (o.P) {
    const [a, b, lc, rc] = o.P;
    const inside = xs.map((x, i) => [x, ps[i]]).filter(([x]) => (lc ? x >= a : x > a) && (rc ? x <= b : x < b));
    const v = Math.round(inside.reduce((t, [, p]) => t + p, 0) * 1e9) / 1e9;
    const sum = inside.length > 1 ? `${inside.map(([, p]) => sgn(p)).join(' + ')} = ${sgn(v)}` : sgn(v);
    out.push(num(`იპოვე P(${sgn(a)} ${lc ? '≤' : '<'} ${s} ${rc ? '≤' : '<'} ${sgn(b)}).`, v,
      inside.length ? `შუალედში ხვდება ${inside.length > 1 ? 'მნიშვნელობები' : 'მნიშვნელობა'} ${andList(inside.map(([x]) => sgn(x)))}, ამიტომ P = ${sum}.` : 'შუალედში არცერთი მნიშვნელობა არ ხვდება, ამიტომ P = 0.',
      'იპოვე მნიშვნელობები, რომლებიც შუალედში ხვდება, და მათი ალბათობები შეკრიბე. ყურადღება მიაქციე, სად წერია ≤ და სად <.', { tol: 0.001, key: o.Pkey }));
  }
  if (o.D) {
    const [c, label] = o.D;
    const sq = (v) => (v < 0 ? `(${num4(v)})<sup>2</sup>` : `${num4(v)}<sup>2</sup>`);
    out.push(nums(`გამოთვალე M(${s}), M(${s}<sup>2</sup>), D(${s}) და ${label}.`, [
      { lab: `M(${s}) =`, a: M, tol: 0.001, key: [key + '.rv', 'M'] },
      { lab: `M(${s}<sup>2</sup>) =`, a: M2, tol: 0.001, key: [key + '.rv', 'M2'] },
      { lab: `D(${s}) =`, a: D, tol: 0.001, key: [key + '.rv', 'D'] },
      { lab: `${label} =`, a: c * c * D, tol: 0.01, key: o.Dkey }],
    `M(${s}) = ${xs.map((x, i) => `${px(x)} · ${sgn(ps[i])}`).join(' + ')} = ${num4(M)}; M(${s}<sup>2</sup>) = ${xs.map((x, i) => `${px(x)}<sup>2</sup> · ${sgn(ps[i])}`).join(' + ')} = ${num4(M2)}; D(${s}) = ${num4(M2)} − ${sq(M)} = ${num4(D)}; ${label} = ${sq(c)} · D(${s}) = ${c * c} · ${num4(D)} = ${num4(c * c * D)}.`,
    `M(${s}) = ∑x · p, M(${s}<sup>2</sup>) = ∑x<sup>2</sup> · p, D(${s}) = M(${s}<sup>2</sup>) − (M(${s}))<sup>2</sup>. ბოლოს გამოიყენე წესი D(a${s} + b) = a<sup>2</sup> · D(${s}).`));
  }
  return out;
}
// strength scale of lesson k3: |r| < 0.3 weak, 0.3 < |r| < 0.7 medium, |r| > 0.7 strong
function strengthSol(sym, r) {
  const ar = Math.abs(r), a3 = num4(ar, 3);
  const cmp = ar >= 0.7 ? `${a3} > 0.7` : ar >= 0.3 ? `0.3 < ${a3} < 0.7` : `${a3} < 0.3`;
  const word = ar >= 0.7 ? 'ძლიერია' : ar >= 0.3 ? 'საშუალოა' : 'სუსტია';
  return `|${sym}| ≈ ${a3}; ${cmp}, ამიტომ კავშირი ${word}. კოეფიციენტი ${r >= 0 ? 'დადებითია, ამიტომ კავშირიც დადებითია' : 'უარყოფითია, ამიტომ კავშირიც უარყოფითია'}.`;
}
const strengthHint = (sym) => `შეადარე |${sym}| ზღვრებს 0.3 და 0.7: თუ |${sym}| < 0.3, კავშირი სუსტია; თუ 0.3 < |${sym}| < 0.7, საშუალოა; თუ |${sym}| > 0.7, ძლიერია.`;
function spearSteps(rx, ry, key) {
  const n = rx.length; let s = 0; rx.forEach((a, i) => { s += (a - ry[i]) ** 2; });
  const rs = 1 - 6 * s / (n * (n * n - 1)), ar = Math.abs(rs);
  const strength = ar >= 0.7 ? 2 : ar >= 0.3 ? 1 : 0;
  return [
    nums('იპოვე რანგების სხვაობების კვადრატების ჯამი ∑D<sup>2</sup> და სპირმენის კოეფიციენტი r<sub>s</sub>.', [{ lab: '∑D<sup>2</sup> =', a: s, tol: 0, key: [key, 0] }, { lab: 'r<sub>s</sub> =', a: rs, tol: 0.002, key: [key, 1] }],
      spearTable(rx, ry) + `r<sub>s</sub> = 1 − [[6 · ${s}|${n}(${n}<sup>2</sup> − 1)]] = 1 − [[${6 * s}|${n * (n * n - 1)}]] ≈ ${num4(rs, 3)}.`,
      `თითოეული პირისთვის D მისი ორი რანგის სხვაობაა, D = r<sub>x</sub> − r<sub>y</sub>. D<sup>2</sup>-ები შეკრიბე და ჩასვი ფორმულაში r<sub>s</sub> = 1 − [[6 · ∑D<sup>2</sup>|N(N<sup>2</sup> − 1)]], სადაც N = ${n} წყვილების რაოდენობაა.`),
    mc('რამდენად ძლიერია კავშირი ამ ორ ნიშანს შორის?', ['სუსტი', 'საშუალო', 'ძლიერი'], strength, strengthSol('r<sub>s</sub>', rs), strengthHint('r<sub>s</sub>')),
  ];
}
function spearTable(rx, ry) { return spTable(rx, ry); }
function regSteps(X, Y, x0, key, ylab) {
  const g = regInfo(X, Y), ar = Math.abs(g.r), strength = ar >= 0.7 ? 2 : ar >= 0.3 ? 1 : 0, yp = g.a + g.b * x0;
  return [
    nums('ა) გამოთვალე საშუალოები, კორელაციის ფორმულის სამი ჯამი და პირსონის კოეფიციენტი r.', [
      { lab: '~x~ =', a: g.mx, tol: 0.001, key: [key, 'mx'] }, { lab: '~y~ =', a: g.my, tol: 0.001, key: [key, 'my'] },
      { lab: '∑(x − ~x~)(y − ~y~) =', a: g.sxy, tol: 0.01, key: [key, 'sxy'] }, { lab: '∑(x − ~x~)<sup>2</sup> =', a: g.sxx, tol: 0.01, key: [key, 'sxx'] },
      { lab: '∑(y − ~y~)<sup>2</sup> =', a: g.syy, tol: 0.01, key: [key, 'syy'] }, { lab: 'r =', a: g.r, tol: 0.002, at: num4(g.r, 3), key: [key, 'r'] }],
    regTable(X, Y) + `r = [[${num4(g.sxy, 2)}|√{${num4(g.sxx, 2)} · ${num4(g.syy, 2)}}]] ≈ ${num4(g.r, 3)}.`,
      'ჯერ იპოვე ~x~ და ~y~. მერე ცხრილში ყოველი წყვილისთვის ჩაწერე x − ~x~, y − ~y~, მათი ნამრავლი და კვადრატები და თითო სვეტი შეკრიბე. r = [[∑(x − ~x~)(y − ~y~)|√{∑(x − ~x~)<sup>2</sup> · ∑(y − ~y~)<sup>2</sup>}]].'),
    mc('რამდენად ძლიერია კავშირი X-სა და Y-ს შორის?', ['სუსტი', 'საშუალო', 'ძლიერი'], strength, strengthSol('r', g.r), strengthHint('r')),
    nums(`ბ) ააგე რეგრესიის წრფის განტოლება და იპოვე ${ylab} საპროგნოზო მნიშვნელობა, როცა X = ${x0}.`, [
      { lab: 'b =', a: g.b, tol: 0.002, at: num4(g.b, 4), key: [key, 'b'] }, { lab: 'a =', a: g.a, tol: 0.05, at: num4(g.a, 3), key: [key, 'a'] },
      { lab: `ŷ(${x0}) =`, a: yp, tol: 0.05, at: num4(yp, 2), key: [key, 'pred'] }],
    `b = [[${num4(g.sxy, 2)}|${num4(g.sxx, 2)}]] ${eq(g.b, 4)} ${num4(g.b, 4)}; a = ${num4(g.my, 2)} − ${g.b < 0 ? `(${num4(g.b, 4)})` : num4(g.b, 4)} · ${num4(g.mx, 2)} ${eq(g.a, 3)} ${num4(g.a, 3)}. ŷ = ${num4(g.a, 3)} ${g.b < 0 ? '−' : '+'} ${num4(Math.abs(g.b), 4)}x; ŷ(${x0}) = ${num4(g.a, 3)} ${g.b < 0 ? '−' : '+'} ${num4(Math.abs(g.b), 4)} · ${x0} ${eq(yp, 2)} ${num4(yp, 2)}.`,
    'b = [[∑(x − ~x~)(y − ~y~)|∑(x − ~x~)<sup>2</sup>]], a = ~y~ − b · ~x~. პროგნოზისთვის წრფის განტოლებაში ŷ = a + bx ჩასვი X-ის მოცემული მნიშვნელობა.'),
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
  const big = Math.max(Math.abs(z1), Math.abs(z2)), small = Math.min(Math.abs(z1), Math.abs(z2)), pct = Math.round(share * 100);
  return [
    nums(`ა) იპოვე z-ქულები z<sub>1</sub>, z<sub>2</sub> და ალბათობა P(${a} < X < ${b}).`, [
      { lab: 'z<sub>1</sub> =', a: z1, tol: 0.001, key: [key + '.norm', 0] }, { lab: 'z<sub>2</sub> =', a: z2, tol: 0.001, key: [key + '.norm', 1] }, { lab: 'P =', a: P, tol: 0.0002, key: [key + '.norm', 2] }],
    `σ = √{${v}} = ${sgn(s)}. z<sub>1</sub> = [[${a} − ${mu}|${sgn(s)}]] = ${sgn(z1)}, z<sub>2</sub> = [[${b} − ${mu}|${sgn(s)}]] = ${sgn(z2)}. ${same ? `ორივე z 0-ის ერთ მხარესაა, ამიტომ ფართობები ერთმანეთს აკლდება: T(${sgn(big)}) − T(${sgn(small)}) = ${zt(big).toFixed(4)} − ${zt(small).toFixed(4)}` : `z-ები 0-ის სხვადასხვა მხარესაა, ამიტომ ფართობები იკრიბება: T(${sgn(Math.abs(z1))}) + T(${sgn(Math.abs(z2))}) = ${zt(z1).toFixed(4)} + ${zt(z2).toFixed(4)}`} = ${P.toFixed(4)}.`,
    'σ დისპერსიის კვადრატული ფესვია, z = [[x − μ|σ]]. ორივე z-ისთვის ცხრილიდან ამოიღე T(z), ფართობი 0-დან z-მდე.'),
    nums(`ბ) იპოვე z<sub>0</sub> და იმ ინტერვალის საზღვრები, რომელშიც განაწილების შუა ${pct}% ხვდება.`, [
      { lab: 'z<sub>0</sub> =', a: z0, tol: 0.006, key: [key + '.mid', 0] }, { lab: 'ქვედა:', a: lo, tol: 0.03, key: [key + '.mid', 2] }, { lab: 'ზედა:', a: hi, tol: 0.03, key: [key + '.mid', 3] }],
    `შუა ${pct}%-ის ნახევარი საშუალოს მარჯვნივაა, ამიტომ T(z<sub>0</sub>) = [[${share}|2]] = ${sgn(share / 2)}; ცხრილიდან z<sub>0</sub> ≈ ${sgn(z0)}. σ = ${sgn(s)}, საზღვრებია ${mu} ± ${sgn(z0)} · ${sgn(s)} = (${num4(lo, 2)}; ${num4(hi, 2)}).`,
    `შუა ${pct}%-ის ნახევარი საშუალოს მარჯვნივაა, ამიტომ ცხრილში მოძებნე ფართობი [[${share}|2]] = ${sgn(share / 2)}. საზღვრებია μ ± z<sub>0</sub> · σ.`),
  ];
}
const ZC = { 89: 1.6, 90: 1.645, 95: 1.96, 96: 2.05, 99: 2.58 };
function ciStep(n, mean, v, conf, key) {
  const s = Math.sqrt(v), se = s / Math.sqrt(n), z = ZC[conf], lo = mean - z * se, hi = mean + z * se;
  return nums(`ააგე პოპულაციის საშუალოს ${conf}%-იანი ნდობის ინტერვალი.`, [
    { lab: '[[σ|√{n}]] =', a: se, tol: 0.002, at: num4(se, 4), key: [key, 0] }, { lab: 'საიმედობის კოეფიციენტი =', a: z, tol: 0.006 },
    { lab: 'ქვედა:', a: lo, tol: 0.006, at: num4(lo, 3), key: [key, 2] }, { lab: 'ზედა:', a: hi, tol: 0.006, at: num4(hi, 3), key: [key, 3] }],
  `σ = √{${v}} = ${sgn(s)}; სტანდარტული შეცდომა [[σ|√{n}]] = [[${sgn(s)}|√{${n}}]] ${eq(se, 4)} ${num4(se, 4)}. ${conf}%-იანი ინტერვალის საიმედობის კოეფიციენტი ${z}-ია. ცდომილება ${z} · ${num4(se, 4)} ${eq(z * se, 3)} ${num4(z * se, 3)}; ინტერვალი ${mean} ± ${num4(z * se, 3)} ${eq(lo, 3)} (${num4(lo, 3)}; ${num4(hi, 3)}).`,
  `σ დისპერსიის კვადრატული ფესვია. საიმედობის კოეფიციენტისთვის ცხრილში მოძებნე ფართობი [[${conf / 100}|2]] = ${conf / 200}. ინტერვალი: ~x~ ± კოეფიციენტი · [[σ|√{n}]].`);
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
globalThis.T7 = { pctStep, cvSteps, cvCompareSteps, binomStep, rvSteps, spearSteps, regSteps, normSteps, ciStep, ticket, lawOf, nearestZ, stmt, sgn, num4 };

/* ───── შესავალი ───── */
lesson({ id: 'tk0', title: 'როგორ ვიმუშაოთ ბილეთებზე', steps: [
  learn('ბილეთები ამ ნაწილში', `
<p>აქ რვა ბილეთია ფოტოებიდან, ამოცანა-ამოცანა, და ოთხი სავარჯიშო ვარიანტი. ყოველ სავარჯიშოს თავზე ამოცანის პირობა ჩანს. პირობები ჩვენი სიტყვებითაა გადმოცემული; რიცხვები, მოთხოვნები და ქულები ბილეთისაა.</p>
<ul>
<li><b>ბილეთი A: ლექტორის ნიმუში.</b> ლექტორის თქმით, გამოცდაზე დაახლოებით ასეთი ბილეთი მოვა. რაც მის ფურცელზე კონკრეტულად არ წერია (რომელი პროცენტილი, რომელი მაქსიმუმი და მინიმუმი), ჩვენ შევარჩიეთ;</li>
<li><b>სავარჯიშო ვარიანტები 1–4:</b> ჩვენი შედგენილია ლექტორის ნიმუშის მიხედვით, ახალი რიცხვებით. თითოეული მთელი ვარიანტით იწყება, რომ ფურცელზე ამოხსნა შეძლო;</li>
<li>ბილეთი 6 (6 ამოცანა): წელი ფოტოზე არ ჩანს;</li>
<li>ბილეთები 2 და 8: დასკვნითი გამოცდა, 2021;</li>
<li>ბილეთები 4 და 6 (9 ამოცანა): დასკვნითი გამოცდა, 2023-24;</li>
<li>ბილეთი 10 ამოცანით: ფოტო 2024 წლის იანვრიდან;</li>
<li>ბილეთი B: სამამოცანიანი ფოტო.</li>
</ul>
<p><b>როგორ:</b> ჯერ ფურცელზე ამოხსენი მთელი ამოცანა, თითქოს გამოცდაზე ხარ; შემდეგ პასუხები ველებში ჩაწერე. თუ შეგეშალა, დაუბრუნდი შესაბამის გაკვეთილს (I–VI ნაწილი).</p>
<p><b>დამრგვალება:</b> შუალედურ შედეგებში 3–4 ათწილადი დატოვე, საბოლოო პასუხი 2–3 ათწილადამდე დაამრგვალე. ველი იღებს როგორც ზუსტ, ისე დამრგვალებულ პასუხს.</p>`, { src: 'ბილეთების ფოტოები' }),
], recap: '<p>წარმატებები!</p>' });

/* ───── ბილეთი A ───── */
const DTA2 = dist(null, ['−1', '1', '4', '9'], ['0.15', '0.25', '0.45', '0.15']);
// ლექტორის ახალ ფურცელზე (2027 წლის იანვარი) ძველ ბილეთს დაემატა: პროცენტილი, მაქსიმუმის ან მინიმუმის კანონი და მოდა
const A3 = rvSteps({ xs: [-1, 1, 4, 9], ps: [0.15, 0.25, 0.45, 0.15], key: 'T25', F: -2.93, Fkey: 'T25.F(-2.93)', P: [-2.63, 3.26, true, false], Pkey: 'T25.P', eta: { f: (x) => 7 - 8 * x, label: 'η = 7 − 8ξ', sym: 'η', key: 'T25.eta' }, D: [-9, 'D(−9ξ)'], Dkey: 'T25.D(-9)' });
const A3law = { xs: [-1, 1, 4, 9], ps: [0.15, 0.25, 0.45, 0.15], key: 'T25' };
const etaA = (sid, form) => Object.assign(rvSteps({ ...A3law, eta: { ...form, sym: 'η', key: `T25.${sid}` } })[0], { sid });
A3.splice(3, 0, etaA('max', extreme('max', 2, 5)), etaA('min', extreme('min', 3, 10)));
A3.push(Object.assign(rvSteps({ ...A3law, mode: true })[0], { sid: 'mode' }));
ticket('tkA', 'ბილეთი A: ლექტორის ნიმუში (6 ამოცანა)', 'ბილეთი A', [
  { stmt: '<p>ტემპერატურის გაზომვისას იანვრის თვის გარკვეულ პერიოდში შემდეგი შედეგები დაფიქსირდა: 5, 7, 10, 5, −3, 0, −1, 5, 7, 6. გამოთვალეთ ვარიაციის კოეფიციენტი. (3 ქულა)</p>', steps: [...cvSteps([5, 7, 10, 5, -3, 0, -1, 5, 7, 6], 'T25.cv'), Object.assign(pctStep([5, 7, 10, 5, -3, 0, -1, 5, 7, 6], [25, 70], 'T25.pct'), { sid: 'pct' })] },
  { stmt: '<p>დამწყები სპორტსმენი ისარს მიზანში ახვედრებს საშუალოდ 28% შემთხვევაში. იპოვეთ ალბათობა იმისა, რომ 10-ჯერ გასროლისას ის მიზანს მოახვედრებს 9-ჯერ მაინც. (3 ქულა)</p>', steps: [binomStep('იპოვე ალბათობა.', 10, 0.28, 9, 'T25.binom', 'X მოხვედრების რაოდენობაა 10 გასროლაში, ერთი გასროლით მოხვედრის ალბათობა 0.28-ია. ')] },
  { stmt: `<p>ξ შემთხვევითი სიდიდის განაწილების კანონია:</p>${DTA2}<p>შეადგინეთ განაწილების ფუნქცია და იპოვეთ F(−2.93) (3 ქულა); P(−2.63 ≤ ξ < 3.26) (1 ქულა); შეადგინეთ η = 7 − 8ξ შემთხვევითი სიდიდის განაწილების კანონი (2 ქულა); გამოთვალეთ D(−9ξ) (3 ქულა).</p>`,
    steps: A3 },
  { stmt: '<p>მასწავლებელმა, რომელიც დაინტერესებული იყო ბავშვის კლასელების მიერ მოწონებასა და მის კლასში ჩართულობას შორის კავშირით, ამ ორი განზომილების მიხედვით ბავშვების რანჟირება მოახდინა. დავუშვათ, რომ 10 ბავშვისთვის მიღებულია შემდეგი რანგები:</p><p>მოწონება X: 3, 6, 2, 9, 10, 1, 7, 8, 4, 5.<br>ჩართულობა Y: 2, 1, 4, 10, 6, 8, 7, 5, 9, 3.</p><p>გამოთვალეთ კორელაციის კოეფიციენტი და გამოიტანეთ დასკვნა ამ ორი მახასიათებლის კორელაციის შესახებ. (3 ქულა)</p>',
    steps: spearSteps([3, 6, 2, 9, 10, 1, 7, 8, 4, 5], [2, 1, 4, 10, 6, 8, 7, 5, 9, 3], 'T25.rs') },
  { stmt: '<p>სტატისტიკაში შუალედური გამოცდის (X) და საბოლოო გამოცდის (Y) ქულებია:</p><p>X: 16, 17, 18, 12, 20, 12, 12, 18, 20, 25.<br>Y: 34, 25, 25, 23, 24, 35, 23, 25, 29, 30.</p><p>ა) გამოთვალეთ კორელაციის კოეფიციენტი და გამოიტანეთ დასკვნა ამ სიდიდეების კორელაციის შესახებ (4 ქულა); ბ) შეადგინეთ რეგრესიის წრფის განტოლება და იპოვეთ საბოლოო გამოცდის ქულის საპროგნოზო მნიშვნელობა, როცა პრედიქტორი უდრის 23 (2 ქულა).</p>',
    steps: regSteps([16, 17, 18, 12, 20, 12, 12, 18, 20, 25], [34, 25, 25, 23, 24, 35, 23, 25, 29, 30], 23, 'T25.reg', 'საბოლოო გამოცდის ქულის') },
  { stmt: '<p>მოსწავლეთა ტესტირების ქულები ნორმალურადაა განაწილებული საშუალოთი 90 და დისპერსიით 25. ა) იპოვეთ ალბათობა იმისა, რომ შემთხვევით შერჩეული თანამშრომლის ქულა იქნება 78-სა და 83-ს შორის (2 ქულა); ბ) ქულათა რა საზღვრებშია მოთავსებული განაწილების შუა 89% (2 ქულა).</p>',
    steps: normSteps(90, 25, 78, 83, 0.89, 'T25') },
]);
keepNumbers('tkA');
