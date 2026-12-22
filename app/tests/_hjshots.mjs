// 한자 마을 화면 사진 (개발 확인용)
import { chromium } from 'playwright-core';
const out = process.env.SHOT_OUT || 'C:/Users/JH/AppData/Local/Temp/claude/s/155249710016/scratchpad/hanja/shots';
const BASE = process.env.BASE || 'http://localhost:5173';
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
const day = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const L = { 日: { day: day(3), at: 1, n: 1 }, 月: { day: day(3), at: 2, n: 1 }, 木: { day: day(2), at: 3, n: 1 }, 人: { day: day(2), at: 4, n: 1 }, 火: { day: day(1), at: 5, n: 1 } };
const prog = { levels: {}, days: [], hanja: { learned: L, reviewDay: day(0) } };
const routes = (process.env.R || 'HanjaVillage,HanjaPond,HanjaLesson?c=日&s=0,HanjaLesson?c=日&s=1,HanjaLesson?c=日&s=2,HanjaLesson?c=日&s=3,HanjaLesson?c=三&s=3&u=1,HanjaLesson?c=金&s=3&u=4,HanjaLesson?c=耳&s=4&u=2,HanjaStamp?c=火,HanjaStampBook?u=0,HanjaShop,HanjaWord,HanjaMerge,HanjaReview?c=火木').split(',');
const only = process.env.ONLY || '';
for (const [m, vp] of [['pad', { width: 1180, height: 820 }], ['phone', { width: 844, height: 390 }]]) {
  if (only && only !== m) continue;
  const page = await (await b.newContext({ viewport: vp, serviceWorkers: 'block' })).newPage();
  page.on('pageerror', (e) => console.log('ERR', m, String(e)));
  page.on('console', (msg) => { if (msg.type() === 'error') console.log('CONSOLE', m, msg.text().slice(0, 200)); });
  await page.goto(BASE + '/'); await page.waitForTimeout(700);
  await page.evaluate(async (prog) => { const req = indexedDB.open('keyval-store'); await new Promise((r) => (req.onsuccess = r)); const tx = req.result.transaction('keyval', 'readwrite'); const os = tx.objectStore('keyval'); os.put({ profiles: [{ id: 't', name: '테스트', char: 'glue', createdAt: 0 }], currentId: 't' }, 'ssukssuk/v1'); os.put(prog, 'ssukssuk/progress/t'); await new Promise((r) => (tx.oncomplete = r)); }, prog);
  for (const r of routes) {
    await page.goto(BASE + '/#/' + r); await page.reload(); await page.waitForTimeout(+(process.env.WAIT || 3200));
    const f = r.replace(/[?&=]/g, '_');
    await page.screenshot({ path: `${out}/${m}-${f}.png` });
  }
}
await b.close();
