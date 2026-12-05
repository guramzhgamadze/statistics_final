// Answer-field check: runs the engine's own answer functions on every numeric field.
// For each field: the exact key, its display form and its correct roundings must be accepted;
// trap values, clearly wrong values and too coarse roundings must not be.
// usage: node anscheck.js [lessons.json] [--plant]
'use strict';
const fs = require('fs');
const path = require('path');
const HERE = __dirname;
const file = process.argv.find((a, i) => i > 1 && !a.startsWith('--')) || path.join(HERE, 'lessons.json');
const plant = process.argv.includes('--plant');

/* the engine's code, from parseNum up to setEq */
const eng = fs.readFileSync(path.join(HERE, 'engine.html'), 'utf8');
const a0 = eng.indexOf('function parseNum(');
const a1 = eng.indexOf('function setEq(');
if (a0 < 0 || a1 < 0 || a1 < a0) throw new Error('engine answer functions not found');
const api = new Function(eng.slice(a0, a1) + '\nreturn { parseNum, numUser, numOk, numCoarse, numDmin, numKind, KIND_HINT, fieldsHint };')();

const { LESSONS } = JSON.parse(fs.readFileSync(file, 'utf8'));
if (plant) {
  // a field that rejects a correct rounding and a step whose trap equals its key
  const st = LESSONS.find((L) => L.id === 'a17').steps.find((s) => s.t === 'nums');
  st.fields[1].dmin = 4;
  const tr = LESSONS.find((L) => L.id === 'd2').steps.find((s) => s.traps && s.traps.length);
  tr.traps.push([tr.a, 'plant']);
}

const bad = [];
let fields = 0;
const typed = (x) => String(x);
function accepts(f, s) {
  const p = api.parseNum(s);
  if (!p) return false;
  return api.numOk(f, api.numUser(f, p));
}
function roundStr(a, d) { return Number(a).toFixed(d); }

LESSONS.forEach((L, li) => L.steps.forEach((st, si) => {
  const here = `${li + 1}.${si + 1} [${L.id}]`;
  const list = st.t === 'num' ? [{ f: st, q: st.q, tag: '' }]
    : st.t === 'nums' ? st.fields.map((f, k) => ({ f, q: st.q + ' ' + f.lab, tag: `.${k + 1}` })) : [];
  list.forEach(({ f, q, tag }) => {
    fields++;
    const a = f.a;
    const where = here + tag;
    if (typeof a !== 'number' || !isFinite(a)) { bad.push(`${where}: key is not a number`); return; }
    // 1. the exact key
    if (!accepts(f, typed(a))) bad.push(`${where}: exact key ${a} rejected`);
    // 2. display form, if it is a plain number or a fraction [[p|q]]
    if (f.at) {
      const plain = String(f.at).replace(/%$/, '').replace(/−/g, '-');
      if (/^-?\d+(\.\d+)?$/.test(plain) && !accepts(f, plain)) bad.push(`${where}: display value ${f.at} rejected`);
      const fr = String(f.at).match(/\[\[(\d+)\|(\d+)\]\]/);
      if (fr && !accepts(f, `${fr[1]}/${fr[2]}`)) bad.push(`${where}: fraction ${fr[1]}/${fr[2]} rejected`);
    }
    // 3. correct roundings with enough decimals
    if (!f.int) {
      // the default policy, not the field's own setting: hundredths below 10, tenths below 100, whole numbers above
      const A = Math.abs(a);
      const dmin = A >= 100 ? 0 : A >= 10 ? 1 : 2;
      if (f.dmin !== undefined && !f.dminWhy) bad.push(`${where}: dmin ${f.dmin} set without dminWhy`);
      for (let d = dmin; d <= dmin + 3; d++) {
        const s = roundStr(a, d);
        if (Number(s) === 0 && a !== 0) continue;
        if (!accepts(f, s)) bad.push(`${where}: rounding ${s} (of ${a}) rejected`);
      }
      // 4. a too coarse rounding is rejected (and reported as coarse)
      if (dmin > 0) {
        const s = roundStr(a, dmin - 1);
        const p = api.numUser(f, api.parseNum(s));
        const tol = f.tol !== undefined ? f.tol : 0.006;
        if (Math.abs(Number(s) - a) > tol + 1e-9 && api.numOk(f, p)) bad.push(`${where}: coarse rounding ${s} accepted`);
      }
    }
    // 5. clearly wrong values are rejected
    const off = Math.max(0.05, Math.abs(a) * 0.05);
    for (const w of [a + off, a - off]) {
      if (accepts(f, roundStr(w, 6))) bad.push(`${where}: wrong value ${roundStr(w, 6)} accepted`);
    }
    // 6. traps are rejected, also when rounded to the shortest accepted precision
    (st.t === 'num' ? (st.traps || []) : []).forEach((t) => {
      if (accepts(f, typed(t[0]))) bad.push(`${where}: trap ${t[0]} accepted`);
      if (!f.int) {
        const d = api.numDmin(f);
        const s = roundStr(t[0], d);
        if (accepts(f, s) && Math.abs(t[0] - a) > 1e-9) bad.push(`${where}: trap ${t[0]} accepted as ${s}`);
      }
    });
    // 7. the hint must not ask for a decimal or fraction when the key is a whole number
    const kind = api.numKind(f, a, q);
    if (Number.isInteger(a) && kind === 'num' && !/ალბათობ|P\(|F\(/.test(q)) bad.push(`${where}: whole-number key ${a} gets the decimal hint`);
    if (!Number.isInteger(a) && kind === 'int') bad.push(`${where}: key ${a} gets the whole-number hint`);
  });
}));

if (bad.length) {
  console.log(bad.join('\n'));
  console.log(`anscheck: ${bad.length} problems in ${fields} fields`);
  process.exit(1);
}
console.log(`anscheck: OK, ${fields} numeric fields`);
