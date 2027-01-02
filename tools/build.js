// Build the site (../index.html) from engine.html + content/c*.js.
// usage: node build.js [out.html]
// The lessons of the two original step-by-step pages come from orig.json (made once by
// extract_orig.js) and are available to the content as ORIG.prob / ORIG.rv, with notation
// fixes applied (fixText). keys/keys.json and keys/ztable.json come from keys/*.py.
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const HERE = __dirname;
const out = process.argv[2] || path.join(HERE, '..', 'index.html');

/* ---------- originals ---------- */
const ORIG = JSON.parse(fs.readFileSync(path.join(HERE, 'orig.json'), 'utf8'));

/* notation fixes for text taken from the originals */
const SPECIFIC = [
  ['დაახლოებით რას უდრის 1 927 054 : 3 760 358 (ბიჭების წილი 1965 წელს)?',
   'დაახლოებით რას უდრის [[1 927 054|3 760 358]] (ბიჭების წილი 1965 წელს)?'],
  ['გამოიყენე ფორმულა P(A∩B) / P(B).', 'გამოიყენე ფორმულა [[P(A∩B)|P(B)]].'],
  ['<p class="note">კონსპექტის მე-3 თვისებაში ფორმულა დაკარგულია: სწორია D(cX) = c²·D(X).</p>', ''],
  ['კონსპექტში', 'ლექციაში'],
  ['კონსპექტის', 'ლექციის'],
  ['ფორმულა m / n', 'ფორმულა [[m|n]]'],
  ['სიმბოლო „/“ ნიშნავს', 'სიმბოლო „∣“ ნიშნავს'],
  ['პირობითი (A/E)', 'პირობითი (A ∣ E)'],
  ['σ = √D(X)', 'σ = √{D(X)}'],
  ['σ = √D', 'σ = √{D}'],
];
function fixText(s) {
  if (typeof s !== 'string') return s;
  for (const [a, b] of SPECIFIC) s = s.split(a).join(b);
  s = s.replace(/ჯგუფდებ/g, 'ჯუფთებ');
  // conditional probability: P(A/B) -> P(A ∣ B)
  s = s.replace(/P\(([^()\/<>]*?)\s*\/\s*([^()<>]*?)\)/g, 'P($1 ∣ $2)');
  s = s.replace(/\(([A-Z][₀-₉]?)\/([A-Z][₀-₉]?)\)/g, '($1 ∣ $2)');
  // numeric fractions a/b -> stacked
  s = s.replace(/(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)/g, '[[$1|$2]]');
  // table rules: „სულ“ / 200, უჯრა / პირობის ჯამი -> stacked
  s = s.replace(/(„სულ“|უჯრა) \/ (\[\[[^\]]*\]\]|\d+|პირობის ჯამი)/g, '[[$1|$2]]');
  // radicals: √x -> √{x}
  s = s.replace(/√(?!\{)(\d+(?:\.\d+)?|[A-Za-zσ]+\([^)]*\))/g, '√{$1}');
  return s;
}
function fixStep(st) {
  const c = JSON.parse(JSON.stringify(st));
  for (const k of ['q', 'sol', 'hint', 'html', 'title', 'at']) if (c[k] !== undefined) c[k] = fixText(c[k]);
  if (c.opts) c.opts = c.opts.map(fixText);
  if (c.why) c.why = c.why.map((w) => (w ? fixText(w) : w));
  if (c.traps) c.traps = c.traps.map((t) => [t[0], fixText(t[1])]);
  return c;
}

/* ---------- keys from the independent Python computation ---------- */
const KEYS = JSON.parse(fs.readFileSync(path.join(HERE, 'keys', 'keys.json'), 'utf8'));
const ZT = JSON.parse(fs.readFileSync(path.join(HERE, 'keys', 'ztable.json'), 'utf8'));

/* ---------- content context ---------- */
const LESSONS = [];
const REFS = {};
let PART = '';
const ctx = {
  ORIG, KEYS, ZT, REFS, LESSONS, Math, JSON, Number, String, Array, Object,
  console,
};
ctx.part = (t) => { PART = t; };
ctx.lesson = (L) => {
  if (!L.id || !L.title || !Array.isArray(L.steps)) throw new Error('bad lesson ' + JSON.stringify(L).slice(0, 80));
  if (LESSONS.some((x) => x.id === L.id)) throw new Error('duplicate lesson id ' + L.id);
  L.part = L.part || PART;
  L.steps.forEach((s, i) => { if (!s || !s.t) throw new Error(`lesson ${L.id} step ${i + 1} is empty`); });
  LESSONS.push(L);
  return L;
};
ctx.learn = (title, html, o = {}) => Object.assign({ t: 'learn', title, html }, o);
ctx.mc = (q, opts, a, sol, hint, why, o = {}) => Object.assign({ t: 'mc', q, opts, a, sol, hint, why: why || undefined }, o);
ctx.num = (q, a, sol, hint, o = {}) => Object.assign({
  t: 'num', q, a: Array.isArray(a) ? a[0] : a, at: Array.isArray(a) ? a[1] : undefined, sol, hint,
}, o);
ctx.multi = (q, opts, a, sol, hint, o = {}) => Object.assign({ t: 'multi', q, opts, a, sol, hint }, o);
ctx.nums = (q, fields, sol, hint, o = {}) => Object.assign({
  t: 'nums', q, sol, hint,
  fields: fields.map((f) => (Array.isArray(f) ? { lab: f[0], a: f[1], tol: f[2], at: f[3] } : f)),
}, o);
ctx.open = (q, model, o = {}) => Object.assign({ t: 'open', q, model }, o);
ctx.O = (src, id, idx) => {
  const L = ORIG[src].lessons.find((x) => x.id === id);
  if (!L) throw new Error('no original lesson ' + src + ' ' + id);
  const list = idx || L.steps.map((_, i) => i + 1);
  return list.map((i) => {
    if (!L.steps[i - 1]) throw new Error(`no step ${i} in ${src} ${id}`);
    const s = fixStep(L.steps[i - 1]);
    s.orig = `${src}:${id}:${i}`;
    return s;
  });
};
ctx.Orecap = (src, id) => fixText(ORIG[src].lessons.find((x) => x.id === id).recap || '');
ctx.Oref = (src, key) => fixText(ORIG[src].refs[key]);
ctx.K = (name) => {
  if (!(name in KEYS)) throw new Error('no key ' + name);
  return KEYS[name];
};

/* a step added later gets a name (sid); the steps without one keep the numbers they had before it came */
ctx.keepNumbers = (id) => {
  let n = 0;
  LESSONS.find((l) => l.id === id).steps.forEach((s) => { if (s.sid === undefined) s.sid = n++; });
};

/* tables */
ctx.tbl = (caption, head, rows, o = {}) => {
  let h = `<div class="tbl-wrap"><table class="ft${o.cls ? ' ' + o.cls : ''}">`;
  if (caption) h += `<caption>${caption}</caption>`;
  if (head) h += '<thead><tr>' + head.map((c) => `<th>${c}</th>`).join('') + '</tr></thead>';
  h += '<tbody>' + rows.map((r) => '<tr>' + r.map((c, j) => {
    const cell = typeof c === 'object' && c !== null ? c : { v: c };
    const tag = (o.rowHead && j === 0) ? 'th' : 'td';
    return `<${tag}${cell.cls ? ` class="${cell.cls}"` : ''}>${cell.v}</${tag}>`;
  }).join('') + '</tr>').join('') + '</tbody>';
  if (o.foot) h += '<tfoot><tr>' + o.foot.map((c, j) => (j === 0 ? `<th>${c}</th>` : `<td>${c}</td>`)).join('') + '</tr></tfoot>';
  return h + '</table></div>';
};
// distribution table: X row and P row
ctx.dist = (caption, xs, ps, xl = 'ξ', pl = 'P') => ctx.tbl(caption, null,
  [[xl, ...xs], [pl, ...ps]], { rowHead: true });

/* SVG: normal curves and scatter plots (classes are themed by CSS) */
const pdf = (x, m, s) => Math.exp(-0.5 * ((x - m) / s) ** 2) / (s * Math.sqrt(2 * Math.PI));
const f2 = (v) => Number(v.toFixed(2));
ctx.normal = (o) => {
  const W = o.w || 560, H = o.h || 200, padL = 20, padR = 20, padT = 14, padB = 40;
  const x0 = o.from, x1 = o.to;
  const curves = o.curves || [{ m: o.m || 0, s: o.s || 1, cls: 'curve' }];
  const ymax = o.ymax || Math.max(...curves.map((c) => pdf(c.m, c.m, c.s))) * 1.08;
  const X = (x) => padL + (x - x0) / (x1 - x0) * (W - padL - padR);
  const Y = (y) => H - padB - y / ymax * (H - padT - padB);
  let svg = `<svg class="plot" viewBox="0 0 ${W} ${H}" role="img" aria-label="${o.label || 'ნორმალური მრუდი'}">`;
  const c0 = curves[0];
  (o.shade || []).forEach(([a, b]) => {
    const lo = Math.max(a, x0), hi = Math.min(b, x1);
    let d = `M${f2(X(lo))},${f2(Y(0))}`;
    for (let i = 0; i <= 80; i++) { const x = lo + (hi - lo) * i / 80; d += ` L${f2(X(x))},${f2(Y(pdf(x, c0.m, c0.s)))}`; }
    d += ` L${f2(X(hi))},${f2(Y(0))} Z`;
    svg += `<path class="area" d="${d}"/>`;
  });
  curves.forEach((c) => {
    let d = '';
    for (let i = 0; i <= 200; i++) { const x = x0 + (x1 - x0) * i / 200; d += (i ? ' L' : 'M') + f2(X(x)) + ',' + f2(Y(pdf(x, c.m, c.s))); }
    svg += `<path class="${c.cls || 'curve'}" d="${d}"/>`;
  });
  svg += `<line class="axis" x1="${padL}" y1="${f2(Y(0))}" x2="${W - padR}" y2="${f2(Y(0))}"/>`;
  (o.ticks || []).forEach((t) => {
    const v = typeof t === 'object' ? t.v : t;
    const lab = typeof t === 'object' ? t.l : String(t).replace('-', '−');
    svg += `<line class="tick" x1="${f2(X(v))}" y1="${f2(Y(0))}" x2="${f2(X(v))}" y2="${f2(Y(0) + 6)}"/>`;
    svg += `<text x="${f2(X(v))}" y="${f2(Y(0) + 20)}" text-anchor="middle">${lab}</text>`;
  });
  (o.sub || []).forEach((t) => {
    svg += `<text class="s" x="${f2(X(t.v))}" y="${f2(Y(0) + 35)}" text-anchor="middle">${t.l}</text>`;
  });
  (o.notes || []).forEach((t) => {
    svg += `<text class="${t.cls || 'sans'}" x="${f2(X(t.x))}" y="${f2(Y(t.y))}" text-anchor="middle">${t.l}</text>`;
  });
  (o.legend || []).forEach((t, i) => {
    svg += `<line class="${t.cls}" x1="${W - 190}" y1="${22 + i * 18}" x2="${W - 165}" y2="${22 + i * 18}"/>`;
    svg += `<text x="${W - 158}" y="${26 + i * 18}">${t.l}</text>`;
  });
  svg += '</svg>';
  return `<figure class="fig">${svg}${o.cap ? `<figcaption>${o.cap}</figcaption>` : ''}</figure>`;
};
ctx.scatter = (o) => {
  const W = o.w || 520, H = o.h || 300, padL = 46, padR = 16, padT = 14, padB = 42;
  const [x0, x1] = o.xr, [y0, y1] = o.yr;
  const X = (x) => padL + (x - x0) / (x1 - x0) * (W - padL - padR);
  const Y = (y) => H - padB - (y - y0) / (y1 - y0) * (H - padT - padB);
  let svg = `<svg class="plot" viewBox="0 0 ${W} ${H}" role="img" aria-label="${o.label || 'გაბნევის დიაგრამა'}">`;
  (o.xt || []).forEach((v) => {
    svg += `<line class="grid" x1="${f2(X(v))}" y1="${padT}" x2="${f2(X(v))}" y2="${f2(Y(y0))}"/>`;
    svg += `<text class="s" x="${f2(X(v))}" y="${f2(Y(y0) + 16)}" text-anchor="middle">${v}</text>`;
  });
  (o.yt || []).forEach((v) => {
    svg += `<line class="grid" x1="${padL}" y1="${f2(Y(v))}" x2="${W - padR}" y2="${f2(Y(v))}"/>`;
    svg += `<text class="s" x="${padL - 6}" y="${f2(Y(v) + 4)}" text-anchor="end">${v}</text>`;
  });
  svg += `<line class="axis" x1="${padL}" y1="${f2(Y(y0))}" x2="${W - padR}" y2="${f2(Y(y0))}"/>`;
  svg += `<line class="axis" x1="${padL}" y1="${padT}" x2="${padL}" y2="${f2(Y(y0))}"/>`;
  if (o.line) {
    const [a, b] = o.line;
    svg += `<line class="line" x1="${f2(X(x0))}" y1="${f2(Y(a + b * x0))}" x2="${f2(X(x1))}" y2="${f2(Y(a + b * x1))}"/>`;
  }
  o.pts.forEach(([x, y]) => { svg += `<circle class="pt" cx="${f2(X(x))}" cy="${f2(Y(y))}" r="4.5"/>`; });
  if (o.xl) svg += `<text class="sans" x="${f2((padL + W - padR) / 2)}" y="${H - 6}" text-anchor="middle">${o.xl}</text>`;
  if (o.yl) svg += `<text class="sans" x="12" y="${f2((padT + Y(y0)) / 2)}" text-anchor="middle" transform="rotate(-90 12 ${f2((padT + Y(y0)) / 2)})">${o.yl}</text>`;
  svg += '</svg>';
  return `<figure class="fig">${svg}${o.cap ? `<figcaption>${o.cap}</figcaption>` : ''}</figure>`;
};
ctx.ztable = () => {
  let h = '<div class="tbl-wrap"><table class="ft z"><caption>P(0 ≤ Z ≤ z): ფართობი 0-დან z-მდე. სტრიქონი: z-ის მთელი და მეათედი; სვეტი: მეასედი.</caption><thead><tr><th>z</th>';
  for (let c = 0; c < 10; c++) h += `<th>0.0${c}</th>`;
  h += '</tr></thead><tbody>';
  for (let r = 0; r <= 30; r++) {
    h += `<tr><th>${(r / 10).toFixed(1)}</th>`;
    for (let c = 0; c < 10; c++) h += `<td>${ZT[(r / 10 + c / 100).toFixed(2)].toFixed(4)}</td>`;
    h += '</tr>';
  }
  return h + '</tbody></table></div>';
};

vm.createContext(ctx);
const files = fs.readdirSync(path.join(HERE, 'content')).filter((f) => /^c\d.*\.js$/.test(f)).sort();
for (const f of files) {
  const code = fs.readFileSync(path.join(HERE, 'content', f), 'utf8');
  vm.runInContext(code, ctx, { filename: f, timeout: 5000 });
}

/* ---------- {{id}} in a card: a link to that lesson, with its title ---------- */
const linked = (s) => s.replace(/\{\{(\w+)\}\}/g, (m, id) => {
  const L = LESSONS.find((l) => l.id === id);
  if (!L) throw new Error('link to an unknown lesson ' + id);
  return `<a href="#${id}">${L.title}</a>`;
});
for (const L of LESSONS) for (const s of L.steps) if (s.html) s.html = linked(s.html);

/* ---------- write ---------- */
const data = 'const LESSONS = ' + JSON.stringify(LESSONS) + ';\nconst REFS = ' + JSON.stringify(REFS) + ';';
const safe = data.replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--');
const tpl = fs.readFileSync(path.join(HERE, 'engine.html'), 'utf8');
if (!tpl.includes('/*__DATA__*/')) throw new Error('template marker missing');
fs.writeFileSync(out, tpl.replace('/*__DATA__*/', () => safe), 'utf8');
fs.writeFileSync(path.join(HERE, 'lessons.json'), JSON.stringify({ LESSONS, REFS }, null, 1), 'utf8');
const steps = LESSONS.reduce((a, l) => a + l.steps.length, 0);
const ex = LESSONS.reduce((a, l) => a + l.steps.filter((s) => s.t !== 'learn').length, 0);
console.log(`files ${files.length}; lessons ${LESSONS.length}; steps ${steps} (exercises ${ex}); ${Math.round(fs.statSync(out).size / 1024)} KB -> ${out}`);
