// 홈 카드 위치(디자인 좌표)와 '우리도 같이가!' 말풍선 크기 재기
import { chromium } from 'playwright-core';
const base = process.env.BASE || 'http://localhost:5173';
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
for (const [m, vp] of [['pad', { width: 1180, height: 820 }], ['phone', { width: 844, height: 390 }]]) {
  const page = await (await b.newContext({ viewport: vp, serviceWorkers: 'block' })).newPage();
  await page.goto(base + '/'); await page.waitForSelector('.dc-OnboardingBg, .dc-PhoneOnboardingBg', { timeout: 15000 }); await page.waitForTimeout(500);
  await page.locator('#nick, #nick-p').first().fill('테스트'); await page.locator('.go').first().click(); await page.waitForSelector('button.subj', { timeout: 20000 }); await page.waitForTimeout(800);
  await page.locator('.go').first().click(); await page.waitForTimeout(5600);
  const r = await page.evaluate(() => {
    const root = document.querySelector('.dc-Home, .dc-PhoneHome'); const R = root.getBoundingClientRect(); const k = R.width / root.offsetWidth;
    const rel = (e) => { const x = e.getBoundingClientRect(); return [x.left, x.top, x.right, x.bottom].map((v, i) => Math.round(((i % 2 ? v - R.top : v - R.left)) / k)); };
    const lay = document.querySelector('.tbub').offsetParent;
    return { k, cards: [...document.querySelectorAll('button.subj')].map(rel), bub: rel(document.querySelector('.tbub')), parent: rel(lay), parentCls: lay.className };
  });
  console.log(m, JSON.stringify(r));
}
await b.close();
