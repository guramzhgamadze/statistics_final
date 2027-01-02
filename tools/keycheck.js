// Compare every keyed answer in lessons.json with the independent Python key (keys/keys.json).
// usage: node keycheck.js [--plant]
'use strict';
const fs = require('fs');
const path = require('path');
const { LESSONS } = JSON.parse(fs.readFileSync(path.join(__dirname, 'lessons.json'), 'utf8'));
const KEYS = JSON.parse(fs.readFileSync(path.join(__dirname, 'keys', 'keys.json'), 'utf8'));
const plant = process.argv.includes('--plant');

function resolve(spec) {
  if (typeof spec === 'string') return KEYS[spec];
  let v = KEYS[spec[0]];
  for (const k of spec.slice(1)) { if (v === undefined || v === null) return undefined; v = v[k]; }
  return v;
}
let checked = 0, planted = 0;
const bad = [];
function cmp(where, a, spec) {
  const v = resolve(spec);
  if (typeof v !== 'number') { bad.push([where, 'გასაღები ვერ მოიძებნა', JSON.stringify(spec)]); return; }
  if (plant && planted < 3 && checked % 17 === 5) { a += 0.5; planted++; }
  checked++;
  // a small probability must not hide behind 0.002
  const tol = Math.min(Math.max(0.002, 0.0005 * Math.abs(v)), Math.max(1e-7, 0.01 * Math.abs(v)));
  if (Math.abs(a - v) > tol) bad.push([where, `ფაილში ${a}, პითონში ${v}`, JSON.stringify(spec)]);
}
LESSONS.forEach((L) => L.steps.forEach((st, i) => {
  const w = `${L.id}.${i + 1}`;
  if (st.key !== undefined) cmp(w, st.a, st.key);
  (st.fields || []).forEach((f, j) => { if (f.key !== undefined) cmp(`${w}[${j}]`, f.a, f.key); });
}));
for (const b of bad) console.log('KEY', b.join(' | '));
console.log(`keyed answers checked: ${checked}; mismatches: ${bad.length}${plant ? ` (planted ${planted})` : ''}`);
process.exit(bad.length ? 1 : 0);
