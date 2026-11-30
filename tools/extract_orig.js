// One-time extraction: the lessons of the two original step-by-step pages -> orig.json.
// usage: node extract_orig.js <probability.html> <random-variables.html> [out.json]
// Only the first <script> block of each page (its content) is run, inside an empty vm context.
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

function load(file) {
  const html = fs.readFileSync(file, 'utf8');
  const a = html.indexOf('<script>');
  const b = html.indexOf('</script>', a);
  const code = html.slice(a + 8, b) +
    '\n;globalThis.__L = LESSONS; globalThis.__R = (typeof REFS !== "undefined") ? REFS : {};';
  const ctx = vm.createContext({});
  vm.runInContext(code, ctx, { timeout: 2000 });
  return JSON.parse(JSON.stringify({ lessons: ctx.__L, refs: ctx.__R }));
}

const [, , probFile, rvFile, outFile] = process.argv;
if (!probFile || !rvFile) {
  console.error('usage: node extract_orig.js <probability.html> <random-variables.html> [out.json]');
  process.exit(2);
}
const out = { prob: load(probFile), rv: load(rvFile) };
const target = outFile || path.join(__dirname, 'orig.json');
fs.writeFileSync(target, JSON.stringify(out, null, 1), 'utf8');
const n = (o) => o.lessons.reduce((s, l) => s + l.steps.length, 0);
console.log(`prob: ${out.prob.lessons.length} lessons, ${n(out.prob)} steps; rv: ${out.rv.lessons.length} lessons, ${n(out.rv)} steps -> ${target}`);
