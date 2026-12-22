// 숫자 마을로 돌아온 화면에서 손가락이 쓰기 공방에 멈추는지 (vback: 손가락 5s 뒤 시작, 7s 한 바퀴)
import { chromium } from 'playwright-core';
const base = process.env.BASE || 'http://localhost:5173';
const out = process.argv[2];
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
for (const [m, vp] of [['pad', { width: 1180, height: 820 }], ['phone', { width: 844, height: 390 }]]) {
  const page = await (await b.newContext({ viewport: vp, serviceWorkers: 'block' })).newPage();
  await page.goto(base + '/'); await page.waitForSelector('.dc-OnboardingBg, .dc-PhoneOnboardingBg', { timeout: 15000 }); await page.waitForTimeout(500);
  await page.locator('#nick, #nick-p').first().fill('테스트'); await page.locator('.go').first().click(); await page.waitForSelector('button.subj', { timeout: 20000 }); await page.waitForTimeout(500);
  await page.evaluate(() => { location.hash = '/Village'; }); await page.waitForSelector('.vback .vhand', { timeout: 15000 });
  const t0 = Date.now();
  for (const [at, tag] of [[1500, 'q'], [5600, 'bakery'], [8000, 'writing'], [10200, 'tower']]) { await page.waitForTimeout(Math.max(0, at - (Date.now() - t0))); await page.screenshot({ path: `${out}/vhand-${m}-${tag}.png` }); }
}
await b.close();
