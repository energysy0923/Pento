// check: wrong pick clears itself, right answer moves on by itself
import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
const page = await (await b.newContext({ viewport: { width: 1180, height: 820 }, serviceWorkers: 'block' })).newPage();
const errors = []; page.on('pageerror', (e) => errors.push(e.message));
await page.goto('http://localhost:5173/'); await page.waitForTimeout(800);
await page.evaluate(async () => { const req = indexedDB.open('keyval-store'); await new Promise((r) => (req.onsuccess = r)); const tx = req.result.transaction('keyval', 'readwrite'); tx.objectStore('keyval').put({ profiles: [{ id: 't', name: '테스트', char: 'pento', createdAt: 0 }], currentId: 't' }, 'ssukssuk/v1'); await new Promise((r) => (tx.oncomplete = r)); });
const ok = (c, m) => console.log((c ? 'PASS ' : 'FAIL ') + m);
for (const route of ['ProblemOp?u=3&l=0', 'ProblemThink?u=0&l=0']) {
  await page.goto('http://localhost:5173/#/' + route); await page.reload(); await page.waitForTimeout(4600);
  const state = () => page.evaluate(() => { const r = document.querySelector('.dc-root'); const svgs = r.querySelectorAll(':scope > div > svg'); return { ans: +r.dataset.answer, frame: svgs[0].innerHTML.length + ':' + svgs[0].innerHTML.slice(-400), ui: svgs[1].innerHTML }; });
  const s0 = await state();
  const wrong = s0.ans === 0 ? 1 : 0;
  await page.click(`[data-choice="${wrong}"]`, { force: true }); await page.click('.go', { force: true }); await page.waitForTimeout(400);
  const sNo = await state();
  ok(sNo.ui.includes('다시 골라 볼까'), route + ': wrong -> 다시 골라 볼까? shows');
  await page.waitForTimeout(1500);
  const sFade = await page.evaluate(() => document.querySelector('.dc-root > div > svg:nth-of-type(2)').getAttribute('class'));
  ok(sFade === 'leaving', route + ': fading out before the reset');
  await page.waitForTimeout(700);
  const sClr = await state();
  ok(sClr.ui !== sNo.ui && (await page.$eval('.go', (e) => getComputedStyle(e).opacity)) === '0.5', route + ': after ~2s the banner is gone and nothing is picked (check button dim)');
  await page.click(`[data-choice="${s0.ans}"]`, { force: true }); await page.click('.go', { force: true }); await page.waitForTimeout(400);
  const sOk = await state();
  await page.waitForTimeout(1100);
  ok((await state()).frame === sOk.frame, route + ': right -> stays on 딩동댕 for a moment');
  await page.waitForTimeout(1200);
  const sNext = await state();
  ok(sNext.frame !== sOk.frame, route + ': after ~2.2s moved to problem 2 by itself');
}
console.log('errors:', errors.length ? errors : 'none');
await b.close();
