// 실제 브라우저처럼(자동재생 막힘) 친구 고르기 화면에서 펜토를 누르면 인사말이 나오는지
import { chromium } from 'playwright-core';
const base = process.env.BASE || 'http://localhost:5173';
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
for (const [m, vp] of [['pad', { width: 1180, height: 820 }], ['phone', { width: 844, height: 390 }]]) {
  const ctx = await b.newContext({ viewport: vp, serviceWorkers: 'block', hasTouch: m === 'phone' });
  await ctx.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false });
    window.__sfx = [];
    const st = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...a) { window.__sfx.push({ t: Math.round(performance.now()), dur: this.buffer?.duration?.toFixed(2), state: this.context.state }); return st.apply(this, a); };
  });
  const page = await ctx.newPage();
  const errs = []; page.on('pageerror', (e) => errs.push(e.message));
  await page.goto(base + '/');
  await page.waitForSelector('.dc-OnboardingBg, .dc-PhoneOnboardingBg', { timeout: 15000 });
  await page.waitForTimeout(2500);
  const before = await page.evaluate(() => window.__sfx.length);
  const big = await page.locator('.acro').first().boundingBox();
  await page.mouse.click(big.x + big.width / 2, big.y + big.height / 2);
  await page.waitForTimeout(600);
  const afterBig = await page.evaluate(() => window.__sfx.length);
  await page.locator('[aria-label="펜토 고르기"]').click();
  await page.waitForTimeout(600);
  const r = await page.evaluate(() => window.__sfx);
  console.log(m, 'autoplay(blocked) starts', before, '| after big pento', afterBig, '| after pento card', r.length, JSON.stringify(r.slice(before)), 'errors', errs.length, errs[0] || '');
  await ctx.close();
}
await b.close();
