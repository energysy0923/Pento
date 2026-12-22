// 홈 출발 → 마을 도착까지 목소리: 재미로 프로필 → 숫자(그리고 한자) 출발, 소리가 나는 시각과 길이 기록
import { chromium } from 'playwright-core';
const base = process.env.BASE || 'http://localhost:5173';
const subj = Number(process.argv[2] || 1); // 1 숫자, 3 한자
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
for (const [m, vp] of [['pad', { width: 1180, height: 820 }], ['phone', { width: 844, height: 390 }]]) {
  const ctx = await b.newContext({ viewport: vp, serviceWorkers: 'block' });
  await ctx.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false });
    window.__sfx = [];
    const st = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...a) { window.__sfx.push([performance.now(), this.buffer?.duration?.toFixed(2)]); return st.apply(this, a); };
  });
  const page = await ctx.newPage();
  const errs = []; page.on('pageerror', (e) => errs.push(e.message));
  await page.goto(base + '/');
  await page.waitForSelector('.dc-OnboardingBg, .dc-PhoneOnboardingBg', { timeout: 15000 });
  await page.waitForTimeout(600);
  await page.locator('[aria-label="재미 고르기"]').click();
  await page.locator('#nick, #nick-p').first().fill('테스트');
  await page.screenshot({ path: process.env.SHOT + '/before-' + m + '.png' }); await page.locator('.go').first().click();
  await page.waitForSelector('button.subj', { timeout: 20000 });
  await page.waitForTimeout(1200);
  await page.locator('button.subj').nth(subj).click(); await page.waitForTimeout(2600);
  await page.evaluate(() => { window.__sfx = []; window.__t0 = performance.now(); });
  await page.screenshot({ path: process.env.SHOT + '/before-' + m + '.png' }); await page.locator('.go').first().click();
  await page.waitForTimeout(Number(process.env.AT || 25600)); await page.screenshot({ path: process.env.SHOT + '/arrive-' + m + '-' + subj + '.png' }); await page.waitForTimeout(100);
  const r = await page.evaluate(() => window.__sfx.map(([t, d]) => `${((t - window.__t0) / 1000).toFixed(1)}s(${d})`));
  console.log(m, r.join('  '));
  console.log(m, 'errors', errs.length, errs[0] || '');
  await ctx.close();
}
await b.close();
