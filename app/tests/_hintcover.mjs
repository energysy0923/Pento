// 빵집·퍼즐탑 문제에 나오는 힌트가 모두 녹음돼 있는지 (문제를 많이 만들어 보고 voice/num.ts로 찾아 봄)
import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
const page = await (await b.newContext({ serviceWorkers: 'block' })).newPage();
await page.goto('http://localhost:5173/'); await page.waitForTimeout(1500);
const r = await page.evaluate(async () => {
  const op = await import('/src/problems/op.ts'), th = await import('/src/problems/think.ts'), v = await import('/src/voice/numLines.ts');
  const key = (s) => s.normalize('NFC').replace(/[^0-9A-Za-z가-힣ㄱ-ㅎㅏ-ㅣ]/g, '');
  const miss = new Map(); let n = 0; const seen = new Set();
  for (let rep = 0; rep < 40; rep++) for (let u = 0; u < 6; u++) for (let l = 0; l < 5; l++) {
    for (const p of op.makeSet(u, l)) { n++; seen.add(p.hint); if (!v.NUM_LINES[key(p.hint)]) miss.set(p.hint, `op ${u}-${l}`); }
    if (th.THINK_READY.includes(u)) for (const p of th.makeThinkSet(u, l)) { const h = p.hint; n++; seen.add(h); if (h && !v.NUM_LINES[key(h)]) miss.set(h, `think ${u}-${l}`); }
  }
  return { n, kinds: seen.size, miss: [...miss] };
});
console.log('문제', r.n, '힌트 종류', r.kinds, '녹음 없음', r.miss.length); for (const m of r.miss) console.log('  ', m[1], m[0]);
await b.close();
