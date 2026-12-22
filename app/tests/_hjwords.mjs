// ③ 낱말 친구 화면 확인용 스크린샷: 한자마다 (카드 하나 누른 모습), 그림 모음 보드 (단원별)
import { chromium } from 'playwright-core';
const out = process.env.OUT || 'C:/Users/JH/AppData/Local/Temp/claude/s/155249710016/scratchpad/words2';
const BASE = process.env.BASE || 'http://localhost:5173';
const CH = (process.env.CH || '日一二三四五六七八九十人口目耳手足大中小上下金').split('');
const UNIT = (c) => ('日月山川水火木土'.includes(c) ? 0 : '一二三四五六七八九十'.includes(c) ? 1 : '人口目耳手足'.includes(c) ? 2 : '大中小上下'.includes(c) ? 3 : 4);
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
for (const [m, vp] of [['pad', { width: 1180, height: 820 }], ['phone', { width: 844, height: 390 }]]) {
  if (process.env.M && process.env.M !== m) continue;
  const page = await (await b.newContext({ viewport: vp, serviceWorkers: 'block', reducedMotion: 'reduce' })).newPage();
  const errs = []; page.on('pageerror', (e) => errs.push(e.message));
  await page.goto(BASE + '/'); await page.waitForTimeout(600);
  await page.evaluate(async () => { const req = indexedDB.open('keyval-store'); await new Promise((r) => (req.onsuccess = r)); const tx = req.result.transaction('keyval', 'readwrite'); tx.objectStore('keyval').put({ profiles: [{ id: 't', name: '테스트', char: 'glue', createdAt: 0 }], currentId: 't' }, 'ssukssuk/v1'); await new Promise((r) => (tx.oncomplete = r)); });
  const go = async (r, w = 1200) => { await page.goto(BASE + '/#/' + r); await page.reload(); await page.waitForTimeout(w); };
  for (const c of CH) {
    for (const wc of (process.env.ALL ? [0, 1, 2] : [Number(process.env.WC || 0)])) {
      await go(`HanjaLesson?c=${c}&s=2&u=${UNIT(c)}&wc=${wc}&ws=${[0, 1, 2].slice(0, wc + 1).join('')}`);
      await page.screenshot({ path: `${out}/${m}-${c}-${wc}.png` });
    }
  }
  if (!process.env.NOICONS) for (const u of [0, 1, 2, 3, 4]) { await go(`HanjaWordsIcons?u=${u}`, 1000); await page.screenshot({ path: `${out}/${m}-icons-u${u}.png` }); }
  if (errs.length) console.log(m, 'ERRORS', errs);
}
await b.close();
console.log('done');
