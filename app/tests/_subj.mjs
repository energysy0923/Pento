// 셈 빵집 과목 화면: 단원·레벨 고르기 → 굽기 → 문제 화면
import { chromium } from 'playwright-core';
const out = process.env.SHOT_OUT || 'shots';
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
let fail = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
for (const [m, vp] of [['tablet', { width: 1180, height: 820 }], ['phone', { width: 844, height: 390 }]]) {
  const page = await (await b.newContext({ viewport: vp, serviceWorkers: 'block' })).newPage();
  const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  await page.goto('http://localhost:5173/'); await page.waitForTimeout(800);
  await page.evaluate(async () => { const req = indexedDB.open('keyval-store'); await new Promise((r) => (req.onsuccess = r)); const tx = req.result.transaction('keyval', 'readwrite'); const os = tx.objectStore('keyval'); os.put({ profiles: [{ id: 't', name: '테스트', char: 'glue', createdAt: 0 }], currentId: 't' }, 'ssukssuk/v1'); os.put({ levels: { 'op:2:0': { clears: 1, best: 9, at: 1 } }, days: [] }, 'ssukssuk/progress/t'); await new Promise((r) => (tx.oncomplete = r)); });
  await page.goto('http://localhost:5173/#/Subject'); await page.reload(); await page.waitForTimeout(1500);
  ok(await page.locator('text=어떤 식빵').count() === 0, m + ' opens on the last unit (더하기 빼기)');
  ok(await page.locator('text=더하기 빼기 · 레벨 2').count() === 1, m + ' first level not cleared is picked');
  await page.click('button[aria-label="10 넘는 셈"]'); await page.waitForTimeout(300);
  ok(await page.locator('text=10 넘는 셈 · 레벨 1').count() === 1, m + ' unit tap picks 10 넘는 셈 레벨 1');
  await page.click('button[aria-label="레벨 3"]', { force: true }); await page.waitForTimeout(300);
  ok(await page.locator('text=10 넘는 덧셈 (그림)').count() === 1, m + ' level tap changes the description');
  ok(await page.locator('text=레벨 3 굽기').count() === 1, m + ' button says 레벨 3 굽기');
  await page.screenshot({ path: `${out}/subj-${m}-pick.png` });
  await page.click('.go', { force: true }); await page.waitForTimeout(3600);
  ok(/ProblemOp/.test(page.url()), m + ' baking goes on to the problem screen (' + page.url().split('#')[1] + ')');
  await page.waitForTimeout(4200);
  await page.screenshot({ path: `${out}/subj-${m}-prob.png` });
  await page.goto('http://localhost:5173/#/Subject'); await page.waitForTimeout(1200);
  await page.click('a[aria-label="숫자 마을로"]'); await page.waitForTimeout(800);
  ok(/Village/.test(page.url()), m + ' back goes to the village');
  ok(errs.length === 0, m + ' no page errors ' + errs.join(' | '));
}
await b.close(); console.log(fail ? `${fail} FAIL` : 'ALL PASS');
