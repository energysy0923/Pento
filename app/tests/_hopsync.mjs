// '다 했어요' 점프 소리와 캐릭터 착지 시각 맞는지: 소리 시작 기준으로 캐릭터가 바닥에 닿는 순간을 잼
import { chromium } from 'playwright-core';
const base = process.env.BASE || 'http://localhost:5173';
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
for (const [m, vp] of [['pad', { width: 1180, height: 820 }], ['phone', { width: 844, height: 390 }]]) {
  const ctx = await b.newContext({ viewport: vp, serviceWorkers: 'block' });
  await ctx.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false });
    const st = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...a) { if (this.buffer?.duration > 5.3 && this.buffer?.duration < 5.5) window.__hop = performance.now(); return st.apply(this, a); };
  });
  const page = await ctx.newPage();
  await page.goto(base + '/');
  await page.waitForSelector('.dc-OnboardingBg, .dc-PhoneOnboardingBg', { timeout: 15000 });
  await page.waitForTimeout(1500);
  await page.locator('#nick, #nick-p').first().fill('테스트');
  await page.evaluate(() => { window.__ys = []; const f = () => { const h = [...document.querySelectorAll('.hero')].find((e) => e.getBoundingClientRect().width); if (h) window.__ys.push([performance.now(), h.getBoundingClientRect().top]); if (window.__ys.length < 480) requestAnimationFrame(f); }; requestAnimationFrame(f); });
  await page.locator('.go').first().click();
  await page.waitForTimeout(4900);
  const r = await page.evaluate(() => {
    const t0 = window.__hop, ys = window.__ys; const base = ys[0][1]; const lands = [], ups = [];
    for (let i = 1; i < ys.length - 1; i++) { const [t, y] = ys[i]; if (y < ys[i - 1][1] && y <= ys[i + 1][1] && base - y > 20) ups.push(((t - t0) / 1000).toFixed(2)); }
    let air = false; for (const [t, y] of ys) { if (base - y > 8) air = true; else if (air) { air = false; lands.push(((t - t0) / 1000).toFixed(2)); } }
    return { peaks: ups, lands };
  });
  console.log(m, '소리 기준 정점', r.peaks.join(' '), '착지', r.lands.join(' '), '(소리 파일: 정점 ≈1.62 2.50 3.38, 착지 2.06 2.92 3.80)');
  await ctx.close();
}
await b.close();
