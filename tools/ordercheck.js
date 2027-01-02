// Teaching-order check: no exercise may use a term before the card that explains it.
// Each term has a regex and the explaining step (lessonId.stepNo, a learn card). Every step that comes
// earlier in the site is scanned (the intro and the reference lessons are skipped): an exercise that
// matches is an error, a learn card or recap that matches is listed for review (a forward mention).
// The explaining step itself must match its regex, so a stale table also fails.
// Also: every ordinary lesson must start with a learn card.
// usage: node ordercheck.js [lessons.json] [--plant] [--all]
'use strict';
const fs = require('fs');
const path = require('path');
const file = process.argv.find((a, i) => i > 1 && !a.startsWith('--')) || path.join(__dirname, 'lessons.json');
const plant = process.argv.includes('--plant');
const showAll = process.argv.includes('--all');
const { LESSONS } = JSON.parse(fs.readFileSync(file, 'utf8'));

const TERMS = [
  ['ხდომილება', /ხდომილ/, 'a2.3'],
  ['ელემენტარული შედეგი, Ω', /ელემენტარულ|Ω/, 'a2.3'],
  ['ალბათობა', /ალბათობ/, 'a1.1'],
  ['ფარდობითი სიხშირე', /ფარდობითი სიხშირ|ფარდობით სიხშირ/, 'a1.6'],
  ['კლასიკური ალბათობა', /კლასიკურ/, 'a3.1'],
  ['შეუძლებელი / აუცილებელი ხდომილება', /შეუძლებელი ხდომილ|აუცილებელი ხდომილ/, 'a4.1'],
  ['ფაქტორიალი', /\d!|n!|k!|ფაქტორიალ/, 'r9.3'],
  ['წყობა', /(^|[\s(„])წყობ/, 'r9.4'],
  ['ჯუფთება', /ჯუფთ/, 'r9.5'],
  ['თანაკვეთა, ∩', /∩|თანაკვეთ/, 'aop.2'],
  ['გაერთიანება, ∪', /∪|ხდომილებების გაერთიანებ|გაერთიანება ეწოდ/, 'aop.4'],
  ['უთავსებადი / თავსებადი / გამორიცხავს', /თავსებად|გამორიცხ/, 'a5.1'],
  ['საწინააღმდეგო ხდომილება', /საწინააღმდეგო/, 'a8.1'],
  ['სხვაობა, ∖', /∖/, 'a9.1'],
  ['ქვესიმრავლე, ⊂', /⊂/, 'a9.1'],
  ['დამოუკიდებელი ხდომილებები', /დამოუკიდებ/, 'a10.1'],
  ['პირობითი ალბათობა, ∣', /∣|პირობითი ალბათობ/, 'a11.1'],
  ['ბერნულის ფორმულა, ბინომური', /ბერნულ|ბინომ/, 'r10.1'],
  ['შემთხვევითი სიდიდე', /შემთხვევით\S* სიდიდ/, 'r1.1'],
  ['განაწილების კანონი', /განაწილების კანონ/, 'r2.1'],
  ['მათემატიკური ლოდინი, EX', /\bEX\b|\bEξ|M\(ξ|M\(X|მათემატიკურ\S* ლოდინ/, 'r3.1'],
  ['შემთხვევითი სიდიდის დისპერსია, D(X)', /\bD\(|\bDX\b|Dξ/, 'r4.1'],
  ['განაწილების ფუნქცია, F(x)', /F\(|განაწილების ფუნქცი/, 'r5.1'],
  ['ნორმალური განაწილება', /ნორმალურ/, 'n1.1'],
  ['z, სტანდარტიზაცია', /\bz =|z-ქულ|სტანდარტიზ|z<sub>0|\bz\(/, 'n3.1'],
  ['ცენტრალური ზღვარითი თეორემა', /ზღვარით/, 'e3.1'],
  ['სტანდარტული შეცდომა', /სტანდარტულ\S* შეცდომ/, 'e3.3'],
  ['ნდობის ინტერვალი', /ნდობის ინტერვალ|საიმედობის კოეფიციენტ/, 'e4.1'],
  ['კორელაცია', /კორელაცი/, 'k1.3'],
  ['სპირმენის კოეფიციენტი', /სპირმენ|r<sub>s/, 'k4.1'],
  ['რეგრესია', /რეგრესი/, 'k5.1'],
  ['მედიანა', /მედიან/, 'd2.3'],
  ['მოდა', /მოდა[\s,.;:)“?]|მოდები|მოდას /, 'd2.4'],
  ['პროცენტული რანგი', /პროცენტულ\S* რანგ/, 'd5.1'],
  ['პროცენტილი, კვარტილი, დეცილი', /პროცენტილ|კვარტილ|დეცილ/, 'd5.2'],
  ['დისპერსია', /დისპერსი/, 'd3.3'],
  ['სტანდარტული გადახრა', /სტანდარტულ\S* გადახრ/, 'd3.3'],
  ['ვარიაციის კოეფიციენტი', /ვარიაციის კოეფ|C<sub>Var/, 'd4.1'],
];
const SKIP = new Set(['intro', 'ref1', 'ref2']);
const NOT_LEARN_FIRST = new Set(['tk0', 'tkA', 'tk6', 'tk2', 'tk8', 'tk4', 'tk64', 'tkJ', 'tkB', 'tkM', 'th']);

function strings(x, acc) {
  if (typeof x === 'string') acc.push(x);
  else if (Array.isArray(x)) x.forEach((y) => strings(y, acc));
  else if (x && typeof x === 'object') Object.entries(x).forEach(([k, y]) => { if (k !== 'orig' && k !== 'ref' && k !== 'src') strings(y, acc); });
  return acc;
}
const plain = (s) => s.replace(/<[^>]+>/g, ' ');
const textOf = (st) => plain(strings(st, []).join(' '));

if (plant) {
  // an early exercise that uses a later term, and a stale table entry
  const d1 = LESSONS.find((L) => L.id === 'd1');
  const ex = d1.steps.find((s) => s.t !== 'learn');
  ex.q += ' რამდენი ჯუფთებაა?';
  TERMS.push(['plant: wrong card', /ჯუფთ/, 'd2.1']);
}

const pos = new Map();
LESSONS.forEach((L, li) => pos.set(L.id, li));
const errors = [];
const forward = [];
for (const [name, re, def] of TERMS) {
  const [id, sn] = def.split('.');
  const dli = pos.get(id);
  if (dli === undefined) { errors.push(`${name}: no lesson ${id}`); continue; }
  const dsi = Number(sn) - 1;
  const defStep = LESSONS[dli].steps[dsi];
  if (!defStep || defStep.t !== 'learn') { errors.push(`${name}: ${def} is not a learn card`); continue; }
  if (!re.test(textOf(defStep))) { errors.push(`${name}: the explaining card ${def} does not contain the term`); continue; }
  for (let li = 0; li <= dli; li++) {
    const L = LESSONS[li];
    if (SKIP.has(L.id)) continue;
    const last = li === dli ? dsi : L.steps.length;
    for (let si = 0; si < last; si++) {
      const st = L.steps[si];
      const t = textOf(st);
      const m = t.match(re);
      if (!m) continue;
      const at = Math.max(0, m.index - 50);
      const where = `${li + 1}.${si + 1} [${L.id}.${si + 1}] ${st.t}`;
      const line = `${name} (explained ${def}) used at ${where}: …${t.slice(at, m.index + 60).replace(/\s+/g, ' ')}…`;
      if (st.t === 'learn') forward.push(line); else errors.push(line);
    }
    if (li < dli && typeof L.recap === 'string' && re.test(plain(L.recap))) forward.push(`${name} (explained ${def}) in the recap of ${li + 1} [${L.id}]`);
  }
}
LESSONS.forEach((L, li) => {
  if (SKIP.has(L.id) || NOT_LEARN_FIRST.has(L.id) || L.test) return;
  if (L.steps[0] && L.steps[0].t !== 'learn') errors.push(`${li + 1} [${L.id}] starts with an exercise`);
});

if (showAll && forward.length) console.log('forward mentions in learn cards (review):\n' + forward.join('\n'));
if (errors.length) {
  console.log(errors.join('\n'));
  console.log(`ordercheck: ${errors.length} problems (${TERMS.length} terms; ${forward.length} forward mentions in learn cards)`);
  process.exit(1);
}
console.log(`ordercheck: OK, ${TERMS.length} terms; ${forward.length} forward mentions in learn cards (see --all)`);
