// 친구 고르기 화면 인사 목소리: 화면이 뜬 뒤 재생, 친구 누르면 멈춤 (webdriver 숨김, 자동재생 허용)
import { chromium } from 'playwright-core';
const base = process.env.BASE || 'http://localhost:5173';
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', args: ['--autoplay-policy=no-user-gesture-required'] });
for (const [m, vp] of [['pad', { width: 1180, height: 820 }], ['phone', { width: 844, height: 390 }]]) {
  const ctx = await b.newContext({ viewport: vp, serviceWorkers: 'block' });
  await ctx.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false });
    window.__sfx = [];
    const st = AudioBufferSourceNode.prototype.start, sp = AudioBufferSourceNode.prototype.stop;
    AudioBufferSourceNode.prototype.start = function (...a) { window.__sfx.push({ ev: 'start', t: performance.now(), dur: this.buffer?.duration }); return st.apply(this, a); };
    AudioBufferSourceNode.prototype.stop = function (...a) { window.__sfx.push({ ev: 'stop', t: performance.now() }); return sp.apply(this, a); };
    new MutationObserver(() => { if (!window.__ob && document.querySelector('.dc-OnboardingBg, .dc-PhoneOnboardingBg')) window.__ob = performance.now(); }).observe(document, { childList: true, subtree: true });
  });
  const page = await ctx.newPage();
  const errs = []; page.on('pageerror', (e) => errs.push(e.message));
  await page.goto(base + '/');
  await page.waitForTimeout(7000);
  await page.locator('.pk').nth(1).click({ force: true }).catch((e) => console.log('click fail', e.message));
  await page.waitForTimeout(300);
  const r = await page.evaluate(() => ({ ob: window.__ob, sfx: window.__sfx }));
  console.log(m, 'onboard shown', r.ob?.toFixed(0), JSON.stringify(r.sfx.map((s) => ({ ev: s.ev, t: s.t.toFixed(0), dur: s.dur?.toFixed(2), afterOnboard: r.ob ? (s.t - r.ob).toFixed(0) : null }))), 'errors', errs.length, errs[0] || '');
  await ctx.close();
}
await b.close();
