// 연산 문제 화면 모양 확인: 단원마다 한 장, 고른 상태·맞은 상태
import { chromium } from 'playwright-core';
const out = process.env.SHOT_OUT || 'shots';
const units = (process.env.UNITS || '0,1,2,3,4,5').split(',').map(Number);
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
for (const [m, vp] of [['tablet', { width: 1180, height: 820 }], ['phone', { width: 844, height: 390 }]]) {
  const page = await (await b.newContext({ viewport: vp, serviceWorkers: 'block' })).newPage();
  const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  await page.goto('http://localhost:5173/'); await page.waitForTimeout(800);
  await page.evaluate(async () => { const req = indexedDB.open('keyval-store'); await new Promise((r) => (req.onsuccess = r)); const tx = req.result.transaction('keyval', 'readwrite'); tx.objectStore('keyval').put({ profiles: [{ id: 't', name: '테스트', char: 'pento', createdAt: 0 }], currentId: 't' }, 'ssukssuk/v1'); await new Promise((r) => (tx.oncomplete = r)); });
  for (const u of units) {
    const l = Number(process.env.LEVEL || 1);
    await page.goto(`http://localhost:5173/#/${process.env.ROUTE || "ProblemOp"}?u=${u}&l=${l}`); await page.reload(); await page.waitForTimeout(4300);
    const ans = Number(await page.getAttribute('[data-answer]', 'data-answer'));
    const nch = await page.locator("[data-choice]").count(); await page.click(`[data-choice="${(ans + 1) % nch}"]`, { force: true }); await page.waitForTimeout(400);
    await page.screenshot({ path: `${out}/${(process.env.ROUTE || "op").slice(-4)}-${m}-u${u}-pick.png` });
    await page.click(`[data-choice="${ans}"]`, { force: true }); await page.waitForTimeout(200);
    await page.click('.go', { force: true }); await page.waitForTimeout(700);
    await page.screenshot({ path: `${out}/${(process.env.ROUTE || "op").slice(-4)}-${m}-u${u}-ok.png` });
  }
  console.log(m, errs.length ? 'ERRORS ' + errs.join(' | ') : 'no errors');
}
await b.close();
