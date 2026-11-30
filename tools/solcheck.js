// Every numeric answer must appear in its own solution text (as a decimal or a stacked fraction).
// usage: node solcheck.js [--plant]
'use strict';
const fs = require('fs');
const path = require('path');
const { LESSONS } = JSON.parse(fs.readFileSync(path.join(__dirname, 'lessons.json'), 'utf8'));
if (process.argv.includes('--plant')) LESSONS[1].steps.push({ t: 'num', q: 'x', a: 0.42, sol: 'პასუხი 0.24-ია.' });

function numbersIn(s) {
  const t = String(s || '').replace(/<[^>]*>/g, ' ').replace(/[−–]/g, '-');
  const out = [];
  for (const m of t.matchAll(/-?\d+(?:\.\d+)?/g)) out.push(parseFloat(m[0]));
  for (const m of t.matchAll(/\[\[\s*(-?\d+(?:\.\d+)?)\s*\|\s*(-?\d+(?:\.\d+)?)\s*\]\]/g)) out.push(parseFloat(m[1]) / parseFloat(m[2]));
  return out;
}
const bad = [];
let n = 0;
LESSONS.forEach((L) => L.steps.forEach((st, i) => {
  const items = st.t === 'num' ? [{ a: st.a, lab: '' }] : st.t === 'nums' ? st.fields.map((f) => ({ a: f.a, lab: f.lab })) : [];
  const nums = numbersIn(st.sol).concat(numbersIn(st.at));
  for (const it of items) {
    n++;
    const tol = Math.max(0.0051, Math.abs(it.a) * 0.002);
    const ok = nums.some((v) => Math.abs(v - it.a) <= tol || Math.abs(Math.abs(v) - Math.abs(it.a)) <= tol && it.a < 0 && /−|-/.test(String(st.sol)));
    if (!ok) bad.push(`${L.id}.${i + 1} ${it.lab} a=${it.a}`);
  }
}));
for (const b of bad) console.log('SOL', b);
console.log(`answers: ${n}; not found in their solution: ${bad.length}`);
process.exit(bad.length ? 1 : 0);
