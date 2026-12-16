// Checks every 퍼즐 탑 unit/level makes 10 valid problems. Run: node tests/think-gen.mts
import { makeThinkSet, thinkSay, thingName, THINK_UNITS, THINK_READY, same } from '../src/problems/think.ts';
let bad = 0;
for (const u of THINK_READY) for (let l = 0; l < 5; l++) {
  for (let rep = 0; rep < 40; rep++) {
    const set = makeThinkSet(u, l);
    if (set.length !== 10) { bad++; console.log('SHORT', u, l, set.length); break; }
    for (const p of set) {
      const names = p.choices.map(thingName);
      const okAns = p.answer >= 0 && p.answer < p.choices.length;
      const dupe = p.choices.some((c, i) => p.choices.some((d, j) => j < i && same(c, d)));
      if (!okAns || dupe || p.choices.length < 2 || p.choices.length > 4 || new Set(names).size !== names.length) { bad++; console.log('BAD', u, l, thinkSay(p), names, p.answer); }
      if (p.pic.t === 'track' && p.pic.items.filter((x) => x === null).length !== 1) { bad++; console.log('TRACK', u, l); }
    }
  }
  const ex = makeThinkSet(u, l)[0];
  console.log(THINK_UNITS[u], l + 1, '|', thinkSay(ex), '|', ex.choices.map(thingName).join(', '), '→', thingName(ex.choices[ex.answer]), '|', ex.pic.t);
}
console.log('bad', bad);
