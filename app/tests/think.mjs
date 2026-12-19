// 퍼즐 탑: SubjectThink → pick unit and level → 10 problems → back. Usage: node tests/think.mjs [tablet|phone]
import { chromium } from 'playwright-core';
const mode = process.argv[2] || 'tablet';
const vp = mode === 'phone' ? { width: 844, height: 390 } : { width: 1180, height: 820 };
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
const page = await (await b.newContext({ viewport: vp, serviceWorkers: 'block', reducedMotion: 'reduce' })).newPage();
const errors = []; page.on('pageerror', (e) => errors.push(e.message));
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
await page.goto('http://localhost:4173/'); await page.waitForTimeout(800);
await page.evaluate(async () => { const req = indexedDB.open('keyval-store'); await new Promise((r) => (req.onsuccess = r)); const tx = req.result.transaction('keyval', 'readwrite'); tx.objectStore('keyval').put({ profiles: [{ id: 't', name: '테스트', char: 'glue', createdAt: 0 }], currentId: 't' }, 'ssukssuk/v1'); await new Promise((r) => (tx.oncomplete = r)); });
const open = async () => { await page.goto('http://localhost:4173/#/SubjectThink'); await page.reload(); await page.waitForTimeout(900); };
const btn = page.locator('.go');
// a unit that is not ready yet
await open();
await page.getByRole('button', { name: '공간 감각', exact: true }).click({ force: true }); await page.waitForTimeout(200);
ok(await page.getByText('곧 만나요!').count() === 1, 'unready unit says 곧 만나요');
for (const [unit, lvl] of [['시계 읽기', 3], ['비교와 분류', 2], ['패턴', 1]]) {
  await open();
  await page.getByRole('button', { name: unit, exact: true }).click({ force: true }); await page.waitForTimeout(150);
  await page.getByRole('button', { name: '레벨 ' + lvl, exact: true }).click({ force: true }); await page.waitForTimeout(150);
  await page.getByText(`레벨 ${lvl} 시작`).click();
  await page.waitForTimeout(1200);
  ok(page.url().includes('#/ProblemThink'), `${unit} 레벨 ${lvl}: opens the tower problem screen`);
  const title = (await page.locator('svg text').allTextContents()).find((t) => t.includes('레벨'));
  ok(title === `${unit} · 레벨 ${lvl}`, 'title: ' + title);
  for (let i = 1; i <= 10; i++) {
    const ans = Number(await page.locator('[data-answer]').getAttribute('data-answer'));
    const n = await page.locator('[data-choice]').count();
    if (i === 1) { // one wrong first
      await page.locator(`[data-choice="${(ans + 1) % n}"]`).click(); await btn.click(); await page.waitForTimeout(200);
      ok(await page.locator('.okw.show').filter({ hasText: '아깝다' }).count() === 1, 'wrong: try again');
    }
    await page.locator(`[data-choice="${ans}"]`).click(); await btn.click(); await page.waitForTimeout(150);
    if (i === 1) ok(await page.locator('.okw.show').filter({ hasText: '딩동댕' }).count() === 1, 'right: 딩동댕');
    await btn.click(); await page.waitForTimeout(200);
  }
  await page.waitForTimeout(500);
  ok(page.url().includes('#/PuzzleClear'), 'after 10 problems the reward screen opens');
}
ok(errors.length === 0, 'no page errors ' + errors.join(' | '));
await b.close();
console.log(fails ? `${fails} failed` : 'all passed'); process.exit(fails ? 1 : 0);
