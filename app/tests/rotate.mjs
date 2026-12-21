// 휴대폰을 세로로 들면 "가로로 돌려 줘!", 가로로 돌리면 하던 화면 그대로. Usage: BASE=http://localhost:5173 node tests/rotate.mjs [shot-dir]
import { chromium } from 'playwright-core';
const BASE = process.env.BASE || 'http://localhost:4173';
const dir = process.argv[2];
const shot = async (pg, n) => { if (dir) await pg.screenshot({ path: `${dir}/${n}.png` }); };
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
const errors = [];
const seed = async (page) => {
  await page.goto(BASE + '/'); await page.waitForTimeout(800);
  await page.evaluate(async () => { const req = indexedDB.open('keyval-store'); await new Promise((r) => (req.onsuccess = r)); const tx = req.result.transaction('keyval', 'readwrite'); tx.objectStore('keyval').put({ profiles: [{ id: 't', name: '테스트', char: 'pento', createdAt: 0 }], currentId: 't' }, 'ssukssuk/v1'); await new Promise((r) => (tx.oncomplete = r)); });
};
const hint = (page) => page.locator('.rot').count();

// ---- phone
const PORT = { width: 390, height: 844 }, LAND = { width: 844, height: 390 };
const ctx = await b.newContext({ viewport: PORT, screen: PORT, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
const page = await ctx.newPage(); page.on('pageerror', (e) => errors.push(e.message));
await seed(page);
await page.goto(BASE + '/#/Subject'); await page.reload(); await page.waitForTimeout(1500);
ok(await hint(page) === 1, 'phone upright: rotate hint shown');
await page.waitForTimeout(700); await shot(page, 'phone-portrait-hint');
await page.setViewportSize(LAND); await page.waitForTimeout(500);
ok(await hint(page) === 0, 'phone turned: hint gone');
ok(await page.locator('.stage.phone').count() === 1, 'phone landscape layout');
await shot(page, 'phone-landscape-subject');
await page.getByRole('button', { name: '10 넘는 셈', exact: true }).click({ force: true }); await page.waitForTimeout(300);
await page.getByText('레벨 1 굽기').click(); await page.waitForURL(/ProblemOp/, { timeout: 15000 }).catch(() => {}); await page.waitForTimeout(2500);
ok(page.url().includes('#/ProblemOp'), 'problem screen opened');
const lead = async () => (await page.locator('svg text').allTextContents()).find((t) => / =$/.test(t.trim()))?.trim();
const solve = async () => { const m = (await lead()).match(/^(\d+) ([+−]) (\d+) =$/); const a = +m[1], c = +m[3]; return m[2] === '+' ? a + c : a - c; };
const prog = async () => (await page.locator('svg text').allTextContents()).find((t) => /^\d+ \/ 10$/.test(t.trim()))?.trim();
// answer until two are solved (a tap that lands mid-transition is ignored by design, so just try again)
for (let i = 0; i < 6 && (await prog()) !== '3 / 10'; i++) {
  await page.getByRole('button', { name: String(await solve()), exact: true }).click();
  await page.waitForTimeout(2600);
}
const p0 = await prog(); ok(p0 === '3 / 10', 'two solved: ' + p0);
const before = await lead();
await page.setViewportSize(PORT); await page.waitForTimeout(600);
ok(await hint(page) === 1, 'upright mid-problem: hint shown');
await shot(page, 'phone-portrait-midproblem');
await page.setViewportSize(LAND); await page.waitForTimeout(600);
ok(await hint(page) === 0, 'turned back: hint gone');
ok((await prog()) === p0, 'same progress after turning: ' + (await prog()));
ok((await lead()) === before, 'same problem after turning: ' + before);
await shot(page, 'phone-landscape-backtoproblem');
await ctx.close();

// ---- iPad held upright: no hint, as before
const pctx = await b.newContext({ viewport: { width: 820, height: 1180 }, screen: { width: 820, height: 1180 }, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
const pp = await pctx.newPage(); pp.on('pageerror', (e) => errors.push(e.message));
await seed(pp); await pp.goto(BASE + '/#/Subject'); await pp.reload(); await pp.waitForTimeout(1500);
ok(await hint(pp) === 0, 'iPad upright: no hint');
ok(await pp.locator('.stage.phone').count() === 0, 'iPad keeps pad layout');
await shot(pp, 'ipad-portrait');
await pctx.close();

ok(errors.length === 0, 'no page errors ' + errors.slice(0, 2).join(' | '));
await b.close();
console.log(fails ? `${fails} FAILED` : 'all passed');
process.exit(fails ? 1 : 0);
