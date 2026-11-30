// Arithmetic check: every chain "expression = number" (or ≈) in the content is recomputed.
// usage: node arith.js [--plant] [--verbose]
'use strict';
const fs = require('fs');
const path = require('path');
const { LESSONS, REFS } = JSON.parse(fs.readFileSync(path.join(__dirname, 'lessons.json'), 'utf8'));
const plant = process.argv.includes('--plant');
const verbose = process.argv.includes('--verbose');
if (plant) LESSONS[0].steps.push({ t: 'num', q: 'x', a: 1, sol: '0.4 + 0.3 − 0.1 = 0.7; [[3|8]] = 0.385; 2 · 0.15 = 0.3' });

function fracs(s) {
  // innermost [[a|b]] -> ((a)/(b)) repeatedly
  let prev;
  do { prev = s; s = s.replace(/\[\[([^\[\]|]*)\|([^\[\]|]*)\]\]/g, '(($1)/($2))'); } while (s !== prev);
  return s;
}
function clean(s) {
  s = String(s)
    .replace(/<sub>[^<]*<\/sub>/g, 'ᵢ')                       // indices are names, not numbers
    .replace(/(\d)<sup>(\d+)<\/sup>/g, '$1^$2')                // numeric powers: 0.28⁹
    .replace(/<sup>[^<]*<\/sup>/g, 'ˢ')                        // S², (x − x̄)² … are symbols
    .replace(/<[^>]*>/g, ' ')
    .replace(/±/g, '+')                                         // 90 ± 1.6 · 5 = 90 ± 8 → check the + side
    .replace(/\b[a-zA-Zσμ]\s*[−-]\s*1\s*=/g, 'ᵥ =')           // n − 1 = 2: equation with a variable
    .replace(/([A-Za-zŷŶσμξηᵢˢ])\(([^()]*)\)/g, '$1⟨$2⟩');    // P(…), F(…), ŷ(24): not arithmetic
  s = fracs(s);
  s = s.replace(/√\{([^{}]*)\}/g, 'sqrt($1)');
  return s.replace(/[−–]/g, '-').replace(/[·×]/g, '*').replace(/&nbsp;/g, ' ');
}
const NUM = /^-?\d+(?:\.\d+)?$/;
function evalExpr(e) {
  const t = e.trim();
  if (!/^[-+*/().\d\s^sqrt]+$/.test(t)) return null;
  if (!/\d/.test(t)) return null;
  if (/\d\s+\d/.test(t)) return null; // "1 927 054" style or ambiguous juxtaposition
  try {
    const js = t.replace(/\^/g, '**');
    // eslint-disable-next-line no-new-func
    const v = Function('sqrt', `"use strict"; return (${js});`)(Math.sqrt);
    return typeof v === 'number' && isFinite(v) ? v : null;
  } catch (e2) { return null; }
}
function decimals(s) { const m = s.trim().match(/\.(\d+)$/); return m ? m[1].length : 0; }
const problems = [];
let chains = 0, comparisons = 0;
function scan(where, raw) {
  if (typeof raw !== 'string') return;
  const text = clean(raw);
  // split into sentences/pieces where equations live
  for (const piece of text.split(/[;:,\n]|(?<=\d)\.\s|\s—\s/)) {
    if (!/[=≈]/.test(piece)) continue;
    const parts = piece.split(/(=|≈)/);
    const segs = [];
    for (let i = 0; i < parts.length; i += 2) segs.push({ s: parts[i], op: parts[i - 1] });
    // keep only the arithmetic tail of the first segment and head of the last
    const vals = segs.map((g, i) => {
      let s = g.s;
      if (i === 0) s = s.replace(/^.*?((?:-?\(|-?\d|sqrt)[-+*/().\d\s^sqrt]*)$/, '$1');
      if (i === segs.length - 1) s = s.replace(/^\s*([-+*/().\d\s^sqrt]*[\d)]).*$/, '$1');
      return { v: evalExpr(s), s: s.trim(), op: g.op };
    });
    let used = false;
    for (let i = 1; i < vals.length; i++) {
      const a = vals[i - 1], b = vals[i];
      if (a.v === null || b.v === null) continue;
      used = true; comparisons++;
      const d = NUM.test(b.s) ? decimals(b.s) : (NUM.test(a.s) ? decimals(a.s) : 6);
      const tol = (b.op === '≈' || NUM.test(b.s) || NUM.test(a.s)) ? 0.5 * 10 ** -d + 1e-9 : 1e-6;
      const tolA = b.op === '≈' ? Math.max(tol, 0.0015 * Math.abs(b.v)) : tol;
      if (Math.abs(a.v - b.v) > tolA) problems.push([where, `${a.s} ${b.op} ${b.s}`, `${a.v} ≠ ${b.v}`]);
    }
    if (used) chains++;
  }
}
LESSONS.forEach((L) => L.steps.forEach((st, i) => {
  const w = `${L.id}.${i + 1}`;
  for (const k of ['html', 'sol', 'q', 'hint', 'model']) scan(`${w}.${k}`, st[k]);
}));
for (const [k, v] of Object.entries(REFS)) scan(`REFS.${k}`, typeof v === 'string' ? v : v.html);
// checked by hand: equations with an unknown or a dropped C(n, k) factor, not arithmetic errors
const WHITELIST = ['a7.9.sol|0.8 = 0.6 + 0.5', 'r10.9.sol|0.5*0.5^3 = 4*0.5*0.125'];
for (let i = problems.length - 1; i >= 0; i--) {
  if (WHITELIST.includes(problems[i][0] + '|' + problems[i][1])) { console.log('known false positive:', problems[i][0]); problems.splice(i, 1); }
}
for (const p of problems) console.log('ARITH', p.join(' | '));
console.log(`equation chains: ${chains}; comparisons: ${comparisons}; mismatches: ${problems.length}`);
process.exit(problems.length ? 1 : 0);
