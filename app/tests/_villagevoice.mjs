// 홈: 쫀쫀이로 프로필 만들고 → 마을 고르면 쫀쫀이 목소리, 출발 누르면 또로롱(다 했어요와 같은 소리)
import { chromium } from 'playwright-core';
const base = process.env.BASE || 'http://localhost:5173';
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
for (const [m, vp] of [['pad', { width: 1180, height: 820 }], ['phone', { width: 844, height: 390 }]]) {
  const ctx = await b.newContext({ viewport: vp, serviceWorkers: 'block' });
  await ctx.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false });
    window.__sfx = [];
    const st = AudioBufferSourceNode.prototype.start, sp = AudioBufferSourceNode.prototype.stop;
    AudioBufferSourceNode.prototype.start = function (...a) { window.__sfx.push('play ' + this.buffer?.duration?.toFixed(2)); return st.apply(this, a); };
    AudioBufferSourceNode.prototype.stop = function (...a) { window.__sfx.push('stop'); return sp.apply(this, a); };
  });
  const page = await ctx.newPage();
  const errs = []; page.on('pageerror', (e) => errs.push(e.message));
  await page.goto(base + '/');
  await page.waitForSelector('.dc-OnboardingBg, .dc-PhoneOnboardingBg', { timeout: 15000 });
  await page.waitForTimeout(800);
  await page.locator('[aria-label="쫀쫀이 고르기"]').click();
  await page.locator('#nick, #nick-p').first().fill('테스트');
  await page.locator('.go').first().click();
  await page.waitForSelector('.dc-Home, .dc-PhoneHome', { timeout: 20000 });
  await page.waitForTimeout(1500);
  const log = async (tag) => { const s = await page.evaluate(() => window.__sfx.splice(0)); console.log(m, tag, s.join(', ')); };
  await log('홈 도착');
  const subj = page.locator('button.subj');
  for (const [i, name] of [[0, '한글(2.15/1.88 예상: 쫀쫀이 1.80)'], [1, '숫자(쫀쫀이 1.95)'], [2, '영어(쫀쫀이 1.50)'], [3, '한자(쫀쫀이 2.25)']]) { await subj.nth(i).click(); await page.waitForTimeout(300); await log(name); }
  await subj.nth(0).click(); await page.waitForTimeout(80); await subj.nth(1).click(); await page.waitForTimeout(400); await log('한글→숫자 빠르게');
  await page.locator('.go').first().click(); await page.waitForTimeout(400); await log('출발(또로롱 1.40)');
  console.log(m, 'errors', errs.length, errs[0] || '');
  await ctx.close();
}
await b.close();
