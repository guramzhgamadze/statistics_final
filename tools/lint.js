// Formula and structure lint for the built content (lessons.json).
// usage: node lint.js [--plant]
// Fails (exit 1) on: "/" or ":" or "÷" used in text, "^", "_{", "sqrt", "\frac", a bare √ without {…},
// an ASCII hyphen used as a minus, "*" as multiplication, combining macron, unbalanced [[ ]] or ~ ~,
// a bare list of C(n, k) values, a distribution law given in an explanation as two bare lists,
// a solution that computes a variance without the table its sums come from,
// a step that shows a whole problem but does not say which of its questions come on the next steps,
// and malformed steps (missing answers, answer index out of range,
// two steps of one lesson saved under the same key, a lesson to learn first marked as not in the final).
'use strict';
const fs = require('fs');
const path = require('path');
const { LESSONS, REFS } = JSON.parse(fs.readFileSync(path.join(__dirname, 'lessons.json'), 'utf8'));

if (process.argv.includes('--plant')) {
  LESSONS[0].steps.push({ t: 'num', q: 'ერთი მეორედი 1/2 და √5 და x - 3 და 5 : 2 და a^2 და 2 * 3', a: 0.5, sol: '[[1|2]' });
  LESSONS[0].steps.push({ t: 'mc', q: 'x', opts: ['a', 'b'], a: 3, sol: 's' });
  LESSONS[0].steps.push({ t: 'num', q: 'x', a: 'abc', sol: 's' });
  LESSONS[0].steps.push({ t: 'learn', title: 'x', html: 'სამჯერ აგდებენ (C(3, k): 1, 3, 3, 1)', sid: 0 });
  LESSONS[0].steps.push({ t: 'learn', title: 'x', html: '<p>მაგალითი: X = 1 და 3, ალბათობები 0.5 და 0.5.</p>', sid: 'law1' });
  LESSONS[0].steps.push({ t: 'learn', title: 'x', html: '<p><b>ნიმუში:</b> ξ: −1, 1, 4; P: 0.15, 0.25, 0.6.</p>', sid: 'law2' });
  LESSONS[0].steps.push({ t: 'num', q: 'x', a: 9, sol: '<p>M(ξ<sup>2</sup>) = 4 · 0.5 + 16 · 0.5 = 10; D(ξ) = 10 − 1 = 9.</p>', sid: 'sum1' });
  LESSONS[0].steps.push({ t: 'num', q: 'x', a: 4, sol: '~x~ = 4, SS = 8, S<sup>2</sup> = 4.', sid: 'sum2' });
  LESSONS.find((L) => L.id === 'r10').tag = 'ფინალურში არ შედის';
  delete LESSONS.find((L) => L.id === 'tkA').steps[0].later;
}

const problems = [];
function textOf(s) {
  return String(s)
    .replace(/<svg[\s\S]*?<\/svg>/g, ' ')
    .replace(/<\/?[a-zA-Z][^<>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
}
const RULES = [
  [/\//, 'დახრილი ხაზი („/“) ტექსტში'],
  [/\d\s+:\s*\d|\d:\d/, 'ორწერტილი რიცხვებს შორის (გაყოფა?)'],
  [/÷/, 'გაყოფის ნიშანი ÷'],
  [/\^/, 'ხარისხის ნიშანი ^'],
  [/_\{/, 'TeX-ის ქვედა ინდექსი'],
  [/sqrt|\\frac/, 'sqrt / \\frac'],
  [/√(?!\{|\s+—)/, '√ ფიგურული ფრჩხილის გარეშე'],
  [/(^|[\s(=,;[|≤≥<>])-\s?\d/, 'დეფისი მინუსის ნაცვლად'],
  [/[\dA-Za-zσμ)\]]\s-\s[\dA-Za-z(σμ[]/, 'დეფისი მინუსის ნაცვლად'],
  [/\d\s*\*\s*\d/, 'ვარსკვლავი გამრავლების ნიშნად'],
  [/̄/, 'ზედა ხაზის კომბინირებული სიმბოლო (გამოიყენე ~x~)'],
  [/C\([^()]*k\)[^.;:]{0,30}:\s*\d+,/, 'C(n, k)-ის რიცხვები ჩამოწერილია, მაგრამ არ წერია, რას ნიშნავს თითოეული'],
];
function check(where, s) {
  if (s === undefined || s === null || typeof s === 'number' || typeof s === 'boolean') return;
  if (Array.isArray(s)) { s.forEach((x, i) => check(where + '[' + i + ']', x)); return; }
  if (typeof s === 'object') { for (const [k, v] of Object.entries(s)) check(where + '.' + k, v); return; }
  const raw = String(s);
  const opens = (raw.match(/\[\[/g) || []).length, closes = (raw.match(/\]\]/g) || []).length;
  if (opens !== closes) problems.push([where, '[[ ]] არ ემთხვევა', raw.slice(0, 120)]);
  const t = textOf(raw);
  const tilde = (t.match(/~/g) || []).length;
  if (tilde % 2) problems.push([where, '~ კენტი რაოდენობით', raw.slice(0, 120)]);
  for (const [re, msg] of RULES) {
    const m = t.match(re);
    if (m) {
      const i = Math.max(0, m.index - 30);
      problems.push([where, msg, t.slice(i, m.index + 40).replace(/\s+/g, ' ')]);
    }
  }
}
const BARELAW = /[XYξη]\s?[:=]\s?−?\d[\d.]*(?:(?:,| და) −?\d[\d.]*)+[;,.]? (?:და )?(?:P:|ალბათობ)/;
// "SS = 8" is fine when the solution lists the deviations or points to a table on the card
const sumsHidden = (sol) => !/<table/.test(sol) &&
  (/M\([ξX]<sup>2<\/sup>\) =/.test(sol) || (/SS = \d/.test(sol) && !/გადახრები|ცხრილი/.test(sol)));
// the problem that stands above an exercise
const problemOf = (st) => {
  const key = [].concat(st.ref || [])[0];
  return st.t !== 'learn' && /class="stmt"/.test(REFS[key]?.html) ? key : undefined;
};
const STRUCT = [];
LESSONS.forEach((L) => {
  check(`${L.id}.title`, L.title);
  check(`${L.id}.recap`, L.recap);
  const saved = L.steps.map((st, i) => String(st.sid === undefined ? i : st.sid));
  if (new Set(saved).size !== saved.length) STRUCT.push([L.id, 'ორი ნაბიჯი ერთი გასაღებით ინახება (sid)']);
  L.steps.forEach((st, i) => {
    const w = `${L.id}.${i + 1}`;
    for (const k of ['title', 'html', 'q', 'sol', 'hint', 'model', 'at', 'opts', 'why', 'later']) check(`${w}.${k}`, st[k]);
    if (st.traps) st.traps.forEach((t, j) => check(`${w}.traps[${j}]`, t[1]));
    if (st.fields) st.fields.forEach((f, j) => { check(`${w}.fields[${j}].lab`, f.lab); check(`${w}.fields[${j}].at`, f.at); });
    if (st.t === 'num' && (typeof st.a !== 'number' || !isFinite(st.a))) STRUCT.push([w, 'num: a არ არის რიცხვი']);
    if (st.t === 'mc' && !(Number.isInteger(st.a) && st.a >= 0 && st.a < st.opts.length)) STRUCT.push([w, 'mc: a დიაპაზონს გარეთ']);
    if (st.t === 'multi' && !(Array.isArray(st.a) && st.a.every((k) => k >= 0 && k < st.opts.length))) STRUCT.push([w, 'multi: a არასწორია']);
    if (st.t === 'nums' && !(Array.isArray(st.fields) && st.fields.length && st.fields.every((f) => typeof f.a === 'number' && isFinite(f.a)))) STRUCT.push([w, 'nums: ველები არასწორია']);
    if (st.t === 'open' && !st.model) STRUCT.push([w, 'open: ნიმუში აკლია']);
    if (st.t !== 'learn' && st.t !== 'open' && !st.sol) STRUCT.push([w, 'ამოხსნა (sol) აკლია']);
    const next = L.steps[i + 1];
    if (next && problemOf(st) && problemOf(next) === problemOf(st) && !st.later) STRUCT.push([w, 'არ წერია, რომ ამოცანის დანარჩენი კითხვები შემდეგ ნაბიჯებზეა']);
    if (st.sol && sumsHidden(st.sol)) STRUCT.push([w, 'დისპერსიის ჯამები უცხრილოდ წერია', textOf(st.sol).slice(0, 70)]);
    const law = st.t === 'learn' && textOf(st.html).match(BARELAW);
    if (law) STRUCT.push([w, 'განაწილების კანონი მშრალი ჩამონათვალითაა, ცხრილი სჭირდება', law[0]]);
  });
});
for (const [k, v] of Object.entries(REFS)) check(`REFS.${k}`, typeof v === 'string' ? v : v.html);
// the card „რა ისწავლო ჯერ“ must not send the reader to a lesson marked „ფინალურში არ შედის“
const first = LESSONS.find((L) => L.id === 'intro').steps.find((s) => s.sid === 'sample');
for (const [, id] of first.html.matchAll(/href="#(\w+)"/g)) {
  if (LESSONS.find((L) => L.id === id).tag === 'ფინალურში არ შედის') STRUCT.push([`intro → ${id}`, 'ჯერ სასწავლ გაკვეთილს აწერია, რომ ფინალურში არ შედის']);
}

for (const p of problems) console.log('FORMULA', p.join(' | '));
for (const p of STRUCT) console.log('STRUCT', p.join(' | '));
const steps = LESSONS.reduce((a, l) => a + l.steps.length, 0);
console.log(`checked ${LESSONS.length} lessons, ${steps} steps, ${Object.keys(REFS).length} refs: ${problems.length} formula problems, ${STRUCT.length} structure problems`);
process.exit(problems.length || STRUCT.length ? 1 : 0);
