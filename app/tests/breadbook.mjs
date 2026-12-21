// 셈 빵집 → 빵 도감 → 빵 고르기 → 셈 빵집에 고른 빵 → 굽기(문제)에도 고른 빵 → 돌아와도 유지
import { chromium } from 'playwright-core';
const out = process.env.SHOT_OUT || 'C:/Users/JH/AppData/Local/Temp/claude/s/155249710016/scratchpad/toasteyes';
const BASE = process.env.BASE || 'http://localhost:5173';
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
let fail = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
for (const [m, vp] of [['tablet', { width: 1180, height: 820 }], ['phone', { width: 844, height: 390 }]]) {
  const page = await (await b.newContext({ viewport: vp, serviceWorkers: 'block' })).newPage();
  const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  await page.goto(BASE + '/'); await page.waitForTimeout(800);
  await page.evaluate(async (BREAD) => { const req = indexedDB.open('keyval-store'); await new Promise((r) => (req.onsuccess = r)); const tx = req.result.transaction('keyval', 'readwrite'); const os = tx.objectStore('keyval'); os.put({ profiles: [{ id: 't', name: '테스트', char: 'glue', createdAt: 0 }], currentId: 't' }, 'ssukssuk/v1'); os.put({ levels: { 'op:0:0': { clears: 1, best: 10, at: 1 }, 'op:0:1': { clears: 1, best: 9, at: 1 }, 'op:2:0': { clears: 1, best: 9, at: 1 }, 'op:0:4': { clears: 1, best: 9, at: 1 } }, days: [], bread: BREAD }, 'ssukssuk/progress/t'); await new Promise((r) => (tx.oncomplete = r)); }, process.env.BREAD || null);
  await page.goto(BASE + '/#/Subject'); await page.reload(); await page.waitForTimeout(1500);
  ok(await page.locator('text=오늘의 빵 · 식빵').count() === 1, m + ' book button shows 오늘의 빵 · 식빵');
  const box = await page.locator('a[aria-label="빵 도감"]').boundingBox();
  ok(box && box.height * (m === 'phone' ? 1 : 1) >= (m === 'phone' ? 38 : 60), m + ' book button size ' + (box && Math.round(box.width) + 'x' + Math.round(box.height)));
  await page.click('a[aria-label="빵 도감"]'); await page.waitForTimeout(1500);
  ok(/BreadShelf/.test(page.url()), m + ' book button opens the shelf');
  await page.click('[aria-label="도넛"]', { force: true }); await page.waitForTimeout(400);
  await page.click('button[aria-label="이 빵으로 문제 풀기"]', { force: true }); await page.waitForTimeout(600);
  await page.click('a[aria-label="그만하고 돌아가기"]', { force: true }); await page.waitForTimeout(1500);
  ok(/Subject/.test(page.url()), m + ' leaving the shelf comes back to 셈 빵집');
  ok(await page.locator('text=오늘의 빵 · 도넛').count() === 1, m + ' 셈 빵집 shows 오늘의 빵 · 도넛');
  await page.screenshot({ path: `${out}/subject-picked-${m}.png` });
  await page.click('button[aria-label="수 세기"]'); await page.waitForTimeout(300); await page.click('button[aria-label="레벨 1"]', { force: true }); await page.waitForTimeout(300);
  await page.click('.go', { force: true }); await page.waitForTimeout(4500);
  ok(/ProblemOp/.test(page.url()), m + ' baking opens the problem');
  ok(await page.locator('text=도넛').count() > 0, m + ' the problem counts 도넛');
  await page.screenshot({ path: `${out}/subject-picked-${m}-prob.png` });
  await page.goto(BASE + '/#/Subject'); await page.reload(); await page.waitForTimeout(1500);
  ok(await page.locator('text=오늘의 빵 · 도넛').count() === 1, m + ' the pick stays after coming back (saved)');
  ok(errs.length === 0, m + ' no page errors ' + errs.join(' | '));
}
await b.close(); console.log(fail ? `${fail} FAIL` : 'ALL PASS');
