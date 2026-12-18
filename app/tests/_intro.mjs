// preview: the problem screen's opening (blurred -> 시작! -> clear), screenshots over time
import { chromium } from 'playwright-core';
const out = process.env.SHOT_OUT || 'shots';
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
for (const [m, vp] of [['tablet', { width: 1180, height: 820 }], ['phone', { width: 844, height: 390 }]]) {
  const page = await (await b.newContext({ viewport: vp, serviceWorkers: 'block' })).newPage();
  await page.goto('http://localhost:5173/'); await page.waitForTimeout(800);
  await page.evaluate(async () => { const req = indexedDB.open('keyval-store'); await new Promise((r) => (req.onsuccess = r)); const tx = req.result.transaction('keyval', 'readwrite'); tx.objectStore('keyval').put({ profiles: [{ id: 't', name: '테스트', char: 'pento', createdAt: 0 }], currentId: 't' }, 'ssukssuk/v1'); await new Promise((r) => (tx.oncomplete = r)); });
  await page.goto('http://localhost:5173/#/ProblemOp?u=3&l=0'); await page.reload();
  await page.waitForSelector('.pintro'); const t0 = Date.now();
  for (const ms of [1000, 2100, 3000, 4000]) { await page.waitForTimeout(Math.max(0, ms - (Date.now() - t0))); await page.screenshot({ path: `${out}/intro-${m}-${ms}.png` }); }
}
await b.close();
