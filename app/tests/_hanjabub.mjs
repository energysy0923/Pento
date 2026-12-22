// 홈 한자 마을 말풍선 '한자 마을 너와 / 함께 가보고 싶어!~'가 풍선 안에 들어가는지
import { chromium } from 'playwright-core';
const base = process.env.BASE || 'http://localhost:5173';
const out = process.argv[2];
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
for (const [m, vp] of [['pad', { width: 1180, height: 820 }], ['phone', { width: 844, height: 390 }]]) {
  const page = await (await b.newContext({ viewport: vp, serviceWorkers: 'block', reducedMotion: 'reduce' })).newPage();
  await page.goto(base + '/'); await page.waitForSelector('.dc-OnboardingBg, .dc-PhoneOnboardingBg', { timeout: 15000 }); await page.waitForTimeout(600); await page.locator('#nick, #nick-p').first().fill('테스트'); await page.locator('.go').first().click(); await page.waitForSelector('button.subj', { timeout: 20000 }); await page.waitForTimeout(800);
  await page.locator('button.subj').nth(3).click(); await page.waitForTimeout(800);
  const r = await page.evaluate(() => { const s = document.querySelector('.cl.on'); const p = s.parentElement.getBoundingClientRect(), t = s.getBoundingClientRect(); return { text: s.textContent, span: [t.left, t.top, t.right, t.bottom].map(Math.round), box: [p.left, p.top, p.right, p.bottom].map(Math.round) }; });
  console.log(m, JSON.stringify(r));
  await page.screenshot({ path: `${out}/hanja-${m}.png` });
}
await b.close();
