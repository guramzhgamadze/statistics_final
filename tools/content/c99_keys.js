/* გაკვეთილების ხელით ჩაწერილი პასუხების მიბმა პითონის დამოუკიდებელ გასაღებებზე (შემოწმება: keycheck.js) */
function KEY(id, idx, spec) {
  const L = LESSONS.find((x) => x.id === id);
  if (!L) throw new Error('KEY: no lesson ' + id);
  const st = L.steps[idx];
  if (!st) throw new Error(`KEY: no step ${id}.${idx}`);
  if (st.t === 'num') { if (Array.isArray(spec) && Array.isArray(spec[0])) throw new Error(`KEY ${id}.${idx}: num needs one spec`); st.key = spec; return; }
  if (st.t !== 'nums') throw new Error(`KEY ${id}.${idx}: step is ${st.t}`);
  if (spec.length !== st.fields.length) throw new Error(`KEY ${id}.${idx}: ${spec.length} specs for ${st.fields.length} fields`);
  spec.forEach((s, j) => { if (s) st.fields[j].key = s; });
}
const R = (name, n) => Array.from({ length: n }, (_, i) => [name, i]);
const at = (name, ...idx) => idx.map((i) => [name, i]);

[5, 6, 7, 8, 9].forEach((s, i) => KEY('d3', s, ['LS.d3', i]));
KEY('d3', 12, R('LS.d3.temp', 4));
KEY('d4', 3, ['LS.d4', 0]); KEY('d4', 4, ['LS.d4', 1]);
KEY('d4', 6, at('TJan24.cv', 0, 2, 3));
KEY('d4', 7, [['T2.cvC', 3], ['T2.cvF', 3]]);
KEY('d4', 8, [['T8.cvC', 3], ['T8.cvF', 3]]);
[4, 5, 6, 7, 8, 9].forEach((s, i) => KEY('d5', s, ['LS.d5', i]));
[2, 3, 4, 5, 7, 8, 9].forEach((s, i) => KEY('a13', s, ['LS.a13', i]));
[2, 3, 4, 5, 6, 7, 8].forEach((s, i) => KEY('r3', s, ['LS.r3', i]));
[2, 3, 4, 5, 6, 7].forEach((s, i) => KEY('r4', s, ['LS.r4', i]));
KEY('r4', 12, [['T6.rv', 'M'], ['T6.rv', 'M2'], ['T6.rv', 'D'], 'T6.D(-8)']);
KEY('r4', 13, [['T2.rv', 'M'], ['T2.rv', 'D'], 'T2.D(-2)']);
KEY('r4', 14, [['TG.rv', 'M'], ['TG.rv', 'D'], 'TG.D(-3X+4)']);
[4, 5, 6, 7, 8, 9, 10, 11].forEach((s, i) => KEY('r5', s, ['LS.r5', i]));
KEY('r5', 13, [null, ['T25.rv', 'F', 0], ['T25.rv', 'F', 1], ['T25.rv', 'F', 2], ['T25.rv', 'F', 3]]);
KEY('r5', 14, 'T25.F(-2.93)'); KEY('r5', 15, 'T25.P'); KEY('r5', 16, 'T6.F(2.36)'); KEY('r5', 17, 'T6.P');
KEY('r5', 18, 'T2.F(3.24)'); KEY('r5', 19, 'TJan24.P'); KEY('r5', 20, 'TG.P');
KEY('r6', 1, ['T6.rv', 'modes', 0]); KEY('r6', 2, ['T6.rv', 'median']);
KEY('r6', 3, ['T2.rv', 'modes', 0]); KEY('r6', 4, ['T2.rv', 'median']);
KEY('r6', 5, ['T8.rv', 'modes', 0]); KEY('r6', 6, ['T8.rv', 'median']);
KEY('r7', 2, [0, 1, 2, 3].map((i) => ['T25.eta', i, 1]));
KEY('r7', 3, [0, 1, 2].map((i) => ['T6.eta', i, 1]));
KEY('r7', 4, [0, 1, 2].map((i) => ['TG.Y', i, 1]));
KEY('r7', 5, [0, 1, 2, 3].map((i) => ['T4.eta', i, 1]));
KEY('r8', 1, [null, ['T6.rv', 'F', 0], ['T6.rv', 'F', 1], ['T6.rv', 'F', 2], ['T6.rv', 'F', 3]]);
KEY('r8', 2, 'T6.F(2.36)'); KEY('r8', 3, ['T6.rv', 'modes', 0]); KEY('r8', 4, ['T6.rv', 'median']);
KEY('r8', 5, [0, 1, 2].map((i) => ['T6.eta', i, 1])); KEY('r8', 6, 'T6.P'); KEY('r8', 7, 'T6.D(-8)');
[6, 7, 8, 9].forEach((s, i) => KEY('r10', s, ['LS.r10', i]));
KEY('r10', 11, 'T25.binom'); KEY('r10', 12, 'TJan24.binom'); KEY('r10', 13, 'TG.binom'); KEY('r10', 14, 'T4.miss');
KEY('n2', 1, at('LS.n2', 0, 1)); KEY('n2', 2, at('LS.n2', 2, 3)); KEY('n2', 3, ['LS.n2', 4]); KEY('n2', 4, ['LS.n2', 5]); KEY('n2', 5, ['LS.n2', 6]);
[2, 3, 4, 5].forEach((s, i) => KEY('n3', s, ['LS.n3', i]));
[2, 3, 4, 5, 6, 7, 8, 9, 10].forEach((s, i) => KEY('n4', s, ['LS.n4', i]));
KEY('n5', 2, R('T6.norm', 3)); KEY('n5', 3, R('T2.norm', 3)); KEY('n5', 4, R('T8.norm', 3));
KEY('n5', 5, R('TJan24.norm', 3)); KEY('n5', 6, R('T4.norm', 3)); KEY('n5', 7, ['LS.n5.ex', 0]);
[2, 3, 4, 5, 6].forEach((s, i) => KEY('n6', s, ['LS.n6', i]));
KEY('n7', 2, at('T6.mid', 0, 2, 3)); KEY('n7', 3, at('T2.mid', 0, 2, 3)); KEY('n7', 4, at('T8.mid', 0, 2, 3)); KEY('n7', 5, at('T4.mid', 0, 2, 3));
KEY('e3', 3, ['LS.e3', 0]); KEY('e3', 4, ['LS.e3', 1]); KEY('e3', 5, ['LS.e3', 2]); KEY('e3', 9, ['LS.e3', 3]);
KEY('e4', 4, R('T2.ci95', 4)); KEY('e4', 5, at('T8.ci95', 0, 2, 3));
KEY('e4', 6, [['z90', 0], ['T4.ci90', 2], ['T4.ci90', 3]]); KEY('e4', 7, [['z96', 0], ['TJan24.ci96', 2], ['TJan24.ci96', 3]]);
KEY('e5', 2, ['LS.e5', 0]); KEY('e5', 3, at('LS.e5', 1, 2));
KEY('k2', 3, R('LS.k2', 5)); KEY('k2', 4, ['LS.k2', 5]);
KEY('k2', 5, ['mx', 'my', 'sxy', 'sxx', 'syy', 'r'].map((k) => ['T25.reg', k]));
KEY('k4', 3, R('T6.rs', 2)); KEY('k4', 4, R('T2.rs', 2)); KEY('k4', 5, R('T8.rs', 2)); KEY('k4', 6, R('LS.k4.ranks', 4));
KEY('k5', 4, at('LS.k2', 6, 7));
KEY('k6', 2, ['r', 'b', 'a', 'pred'].map((k) => ['T6.reg', k]));
