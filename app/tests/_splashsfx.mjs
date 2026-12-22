// 첫 로딩 화면 효과음이 화면 그려진 순간에 울리는지 확인 (webdriver를 숨기고 자동재생 허용)
import { chromium } from 'playwright-core';
const base = process.env.BASE || 'http://localhost:5173';
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', args: ['--autoplay-policy=no-user-gesture-required'] });
for (const [m, vp] of [['pad', { width: 1180, height: 820 }], ['phone', { width: 844, height: 390 }]]) {
  const ctx = await b.newContext({ viewport: vp, serviceWorkers: 'block' });
  await ctx.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false });
    window.__sfx = [];
    const st = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...a) { window.__sfx.push({ t: performance.now(), dur: this.buffer?.duration }); return st.apply(this, a); };
    new MutationObserver(() => { if (!window.__shown && document.querySelector('.dc-SplashDesk, .dc-PhoneSplashDesk')) window.__shown = performance.now(); }).observe(document, { childList: true, subtree: true });
  });
  const page = await ctx.newPage();
  const errs = []; page.on('pageerror', (e) => errs.push(e.message));
  await page.goto(base + '/');
  await page.waitForTimeout(2500);
  const r = await page.evaluate(() => ({ shown: window.__shown, sfx: window.__sfx }));
  console.log(m, 'splash shown', r.shown?.toFixed(0), 'sfx', JSON.stringify(r.sfx.map((s) => ({ t: s.t.toFixed(0), dur: s.dur?.toFixed(2), lagMs: (s.t - r.shown).toFixed(0) }))), 'errors', errs.length);
  await ctx.close();
}
await b.close();
