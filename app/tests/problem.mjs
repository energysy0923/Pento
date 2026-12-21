// 셈 빵집 문제 풀기: Subject → bake → 10 problems → back to Subject. Usage: node tests/problem.mjs [tablet|phone]
import { chromium } from 'playwright-core';
const mode = process.argv[2] || 'tablet';
const vp = mode === 'phone' ? { width: 844, height: 390 } : { width: 1180, height: 820 };
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
const page = await (await b.newContext({ viewport: vp, serviceWorkers: 'block' })).newPage();
const errors = []; page.on('pageerror', (e) => errors.push(e.message));
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
await page.goto('http://localhost:4173/'); await page.waitForTimeout(800);
await page.evaluate(async () => { const req = indexedDB.open('keyval-store'); await new Promise((r) => (req.onsuccess = r)); const tx = req.result.transaction('keyval', 'readwrite'); tx.objectStore('keyval').put({ profiles: [{ id: 't', name: '테스트', char: 'pento', createdAt: 0 }], currentId: 't' }, 'ssukssuk/v1'); await new Promise((r) => (tx.oncomplete = r)); });
await page.emulateMedia({ reducedMotion: 'reduce' });
await page.goto('http://localhost:4173/#/Subject'); await page.reload(); await page.waitForTimeout(900);
await page.getByRole('button', { name: '10 넘는 셈', exact: true }).click({ force: true });
await page.waitForTimeout(200);
await page.getByText('레벨 1 굽기').click();
await page.waitForTimeout(1200);
ok(page.url().includes('#/ProblemOp'), 'bake opens the problem screen');
const title = await page.locator('svg text').filter({ hasText: '레벨' }).first().textContent();
ok(title.includes('10 넘는 셈 · 레벨 1'), 'title shows the picked unit and level: ' + title);
const lead = async () => (await page.locator('svg text').allTextContents()).find((t) => / =$/.test(t.trim()));
const solve = async () => { const l = (await lead()).trim(); const m = l.match(/^(\d+) ([+−×]) (\d+) =$/); if (!m) return null; const a = +m[1], c = +m[3]; return m[2] === '+' ? a + c : m[2] === '−' ? a - c : a * c; };
const tiles = page.locator('[role=button][aria-label]').filter({ hasText: '' });
const choiceVals = async () => (await page.locator('div[role=button][aria-label]').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')))).filter((x) => /^\d+$/.test(x));
// 고르자마자 채점 (정답 확인 버튼 없음)
let ans = await solve(); ok(ans != null, 'lead is an equation: ' + (await lead()));
let vals = await choiceVals(); ok(vals.length === 4 && vals.includes(String(ans)), 'four choices with the answer: ' + vals);
ok(await page.locator('.go').count() === 0, 'no check button');
const wrong = vals.filter((x) => x !== String(ans));
await page.getByRole('button', { name: wrong[0], exact: true }).click(); await page.waitForTimeout(300);
ok(await page.locator('.okw.show').filter({ hasText: '아깝다' }).count() === 1, 'first wrong: try again at once');
await page.waitForTimeout(2400);
ok(await page.locator('.okw.show').count() === 0, 'try-again banner goes away');
// keeps going until it is right: more misses never show the answer
for (const w of [wrong[1], wrong[2], wrong[0]]) {
  await page.getByRole('button', { name: w, exact: true }).click(); await page.waitForTimeout(300);
  ok(await page.locator('.okw.show').filter({ hasText: '아깝다' }).count() === 1, 'another wrong: try again again');
  ok(await page.locator('svg text').filter({ hasText: '정답은' }).count() === 0, 'the answer is never shown');
  await page.waitForTimeout(2400);
}
ok(await page.locator('svg text').filter({ hasText: '1 / 10' }).count() === 1, 'still on 1 / 10 after four misses');
await page.getByRole('button', { name: String(ans), exact: true }).click(); await page.waitForTimeout(300);
ok(await page.locator('.okw.show').filter({ hasText: '딩동댕' }).count() === 1, 'right after misses: 딩동댕');
await page.waitForTimeout(3000);
ok(await page.locator('svg text').filter({ hasText: '2 / 10' }).count() === 1, 'then moves to 2 / 10');
for (let i = 2; i <= 10; i++) {
  ans = await solve();
  await page.getByRole('button', { name: String(ans), exact: true }).click(); await page.waitForTimeout(250);
  if (i === 2) ok(await page.locator('.okw.show').filter({ hasText: '딩동댕' }).count() === 1, 'right answer: 딩동댕 at once');
  await page.waitForTimeout(3000); // 2.2s auto-next + the soft swap to the next problem
}
await page.waitForTimeout(800);
ok(page.url().includes('#/BakeClear'), 'after 10 problems the reward screen opens: ' + page.url());
ok(errors.length === 0, 'no page errors ' + errors.join(' | '));
await b.close();
console.log(fails ? `${fails} failed` : 'all passed'); process.exit(fails ? 1 : 0);
