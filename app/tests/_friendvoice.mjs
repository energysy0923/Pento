// 친구 고르기 화면: 처음 인사 → 지우니/싹둑이/펜토 카드와 큰 캐릭터를 누를 때 자기소개 목소리
import { chromium } from 'playwright-core';
const base = process.env.BASE || 'http://localhost:5173';
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
for (const [m, vp] of [['pad', { width: 1180, height: 820 }], ['phone', { width: 844, height: 390 }]]) {
  const ctx = await b.newContext({ viewport: vp, serviceWorkers: 'block' });
  await ctx.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false });
    window.__sfx = [];
    const st = AudioBufferSourceNode.prototype.start, sp = AudioBufferSourceNode.prototype.stop;
    AudioBufferSourceNode.prototype.start = function (...a) { window.__sfx.push('play ' + this.buffer?.duration?.toFixed(1)); return st.apply(this, a); };
    AudioBufferSourceNode.prototype.stop = function (...a) { window.__sfx.push('stop'); return sp.apply(this, a); };
  });
  const page = await ctx.newPage();
  const errs = []; page.on('pageerror', (e) => errs.push(e.message));
  await page.goto(base + '/');
  await page.waitForSelector('.dc-OnboardingBg, .dc-PhoneOnboardingBg', { timeout: 15000 });
  await page.waitForTimeout(2000);
  const log = async (tag) => { const s = await page.evaluate(() => window.__sfx.splice(0)); console.log(m, tag, s.join(', ')); };
  await log('start');
  for (const who of ['지우니', '싹둑이', '쫀쫀이', '재미', '펜토']) { await page.locator(`[aria-label="${who} 고르기"]`).click(); await page.waitForTimeout(500); await log(who + ' 카드'); }
  await page.locator(`[aria-label="지우니 고르기"]`).click(); await page.waitForTimeout(400); await page.evaluate(() => window.__sfx.splice(0));
  const big = await page.locator('.acro:not(.hide)').first().boundingBox();
  await page.mouse.click(big.x + big.width / 2, big.y + big.height / 2); await page.waitForTimeout(500); await log('큰 지우니');
  console.log(m, 'errors', errs.length, errs[0] || '');
  await ctx.close();
}
await b.close();
