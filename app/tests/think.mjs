// 퍼즐 탑: SubjectThink → pick unit and level → 10 problems → back. Usage: node tests/think.mjs [tablet|phone]
import { chromium } from 'playwright-core';
const BASE = process.env.BASE || 'http://localhost:4173';
const mode = process.argv[2] || 'tablet';
const vp = mode === 'phone' ? { width: 844, height: 390 } : { width: 1180, height: 820 };
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
const page = await (await b.newContext({ viewport: vp, serviceWorkers: 'block', reducedMotion: 'reduce' })).newPage();
const errors = []; page.on('pageerror', (e) => errors.push(e.message));
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
await page.goto(BASE + '/'); await page.waitForTimeout(800);
await page.evaluate(async () => { const req = indexedDB.open('keyval-store'); await new Promise((r) => (req.onsuccess = r)); const tx = req.result.transaction('keyval', 'readwrite'); tx.objectStore('keyval').put({ profiles: [{ id: 't', name: '테스트', char: 'glue', createdAt: 0 }], currentId: 't' }, 'ssukssuk/v1'); await new Promise((r) => (tx.oncomplete = r)); });
const open = async () => { await page.goto(BASE + '/#/SubjectThink'); await page.reload(); await page.waitForTimeout(900); };
const btn = page.locator('.go');
// every unit has problems now: none says 곧 만나요
for (const unit of ['공간 감각', '논리 퍼즐', '시간 알기']) {
  await open();
  await page.getByRole('button', { name: unit, exact: true }).click({ force: true }); await page.waitForTimeout(200);
  ok(await page.getByText('곧 만나요!').count() === 0, unit + ': ready (no 곧 만나요)');
}
for (const [unit, lvl] of [['시계 읽기', 3], ['비교와 분류', 2], ['패턴', 1], ['공간 감각', 4], ['논리 퍼즐', 2], ['시간 알기', 5]]) {
  await open();
  await page.getByRole('button', { name: unit, exact: true }).click({ force: true }); await page.waitForTimeout(150);
  await page.getByRole('button', { name: '레벨 ' + lvl, exact: true }).click({ force: true }); await page.waitForTimeout(150);
  await page.getByText(`레벨 ${lvl} 시작`).click();
  await page.waitForTimeout(1200);
  ok(page.url().includes('#/ProblemThink'), `${unit} 레벨 ${lvl}: opens the tower problem screen`);
  const title = (await page.locator('svg text').allTextContents()).find((t) => t.includes('레벨'));
  ok(title === `${unit} · 레벨 ${lvl}`, 'title: ' + title);
  ok(await btn.count() === 0, 'no check button (고르자마자 채점)');
  const tipIs = async (t) => (await page.locator('.bubw text').allTextContents()).includes(t);
  for (let i = 1; i <= 10; i++) {
    const ans = Number(await page.locator('[data-answer]').getAttribute('data-answer'));
    const n = await page.locator('[data-choice]').count();
    if (i === 1) { // one wrong first: graded at once, then cleared by itself
      await page.locator(`[data-choice="${(ans + 1) % n}"]`).click(); await page.waitForTimeout(200);
      ok(await page.locator('.okw.show').filter({ hasText: '아깝다' }).count() === 1, 'wrong: try again at once');
      ok(await tipIs('괜찮아, 다시 해 보자!'), 'wrong: friend says 괜찮아');
      await page.waitForTimeout(2400);
    }
    if (i === 2 && lvl === 3) { // three misses: the answer is never shown, the problem stays until it is right
      for (let k = 1; k <= 3; k++) {
        await page.locator(`[data-choice="${(ans + 1 + (k - 1) % (n - 1)) % n}"]`).click(); await page.waitForTimeout(200);
        ok(await page.locator('.okw.show').filter({ hasText: '아깝다' }).count() === 1, 'miss ' + k + ': try again');
        ok(await page.locator('svg text').filter({ hasText: '정답은' }).count() === 0, 'miss ' + k + ': no answer shown');
        await page.waitForTimeout(2400);
      }
      ok(await page.locator('svg text').filter({ hasText: '2 / 10' }).count() === 1, 'still on 2 / 10 after three misses');
    }
    await page.locator(`[data-choice="${ans}"]`).click(); await page.waitForTimeout(150);
    if (i === 1) { ok(await page.locator('.okw.show').filter({ hasText: '딩동댕' }).count() === 1, 'right: 딩동댕'); ok(await tipIs('잘했어!'), 'right: friend says 잘했어'); }
    await page.waitForTimeout(3000); // 2.2s auto-next + the soft swap
  }
  await page.waitForTimeout(500);
  ok(page.url().includes('#/PuzzleClear'), 'after 10 problems the reward screen opens');
}
ok(errors.length === 0, 'no page errors ' + errors.join(' | '));
await b.close();
console.log(fails ? `${fails} failed` : 'all passed'); process.exit(fails ? 1 : 0);
