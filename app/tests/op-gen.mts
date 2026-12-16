import { makeSet, sayText, UNITS } from '../src/problems/op.ts';
let bad = 0;
for (let u = 0; u < 6; u++) for (let l = 0; l < 5; l++) {
  for (let rep = 0; rep < 30; rep++) {
    const set = makeSet(u, l);
    if (set.length !== 10) { bad++; console.log('SHORT', u, l, set.length); break; }
    for (const p of set) {
      if (!p.choices.includes(p.answer) || new Set(p.choices).size !== 4 || p.choices.some((c) => c < 0) || p.answer <= 0) { bad++; console.log('BAD', u, l, p.lead, p.answer, p.choices); }
    }
  }
  const ex = makeSet(u, l)[0];
  console.log(UNITS[u], l + 1, '|', sayText(ex.q), '|', ex.lead, '[', ex.answer, ']', ex.choices.join(','), ex.pic.t);
}
console.log('bad', bad);
