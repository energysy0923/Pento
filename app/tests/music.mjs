// Background music check on the dev server: which track plays on each screen.
//   node tests/music.mjs [tablet|phone]
import { chromium } from 'playwright-core';
const mode = process.argv[2] || 'tablet';
const vp = mode === 'phone' ? { width: 844, height: 390 } : { width: 1180, height: 820 };
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', args: ['--autoplay-policy=no-user-gesture-required'] });
const ctx = await b.newContext({ viewport: vp, serviceWorkers: 'block' });
// act like a real visit (start screen shown), music on
await ctx.addInitScript(() => { window.__musicTest = true; Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false }); });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
const st = async (label) => { const m = await page.evaluate(() => window.__music?.()); const r = (await page.evaluate(() => location.hash)) || '(splash)'; const t = m?.tracks || {}; const f = (k) => t[k] ? `${k}:${t[k].paused ? 'pause' : 'PLAY'} t=${t[k].time} g=${t[k].gain}` : `${k}:-`; console.log(`${label.padEnd(26)} ${r.padEnd(16)} want=${String(m?.want).padEnd(5)} ${f('basic')} | ${f('math')}`); return m; };
const W = (ms) => page.waitForTimeout(ms);
await page.goto('http://localhost:5173/');
await W(2500); await st('splash 2.5s');
await W(3000); await st('splash ended 5.5s');
await W(2500); await st('onboarding');
await page.locator('#nick, #nick-p').fill('하늘');
await page.getByText('다 했어요').click();
await W(11500); await st('home');
// closed village
await page.locator('.subj').first().click(); await W(400);
await page.locator('.go').first().click();
await W(10000); await st('hangul trip 10s');
await W(8300); await st('hangul fading 18.3s');
await W(1500); await st('곧 만나요');
await page.getByText('홈으로').click(); await W(1500); await st('back home');
// number village
await page.locator('.subj').nth(1).click(); await W(400);
await page.locator('.go').first().click();
await W(17000); await st('number trip 17s');
await W(1300); await st('number fading 18.3s');
await W(3000); await st('village arrive');
await page.locator('.vpick').first().click(); await W(10500); await st('bakery shelf');
await page.evaluate(() => { location.hash = '/ProblemOp'; }); await W(3000); await st('problem');
// tab hidden / back
await page.evaluate(() => { Object.defineProperty(document, 'hidden', { get: () => true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
await W(1500); await st('tab hidden');
await W(1000); await st('tab hidden +1s');
await page.evaluate(() => { Object.defineProperty(document, 'hidden', { get: () => false, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
await W(1500); await st('tab back');
await page.evaluate(() => { location.hash = '/BakeClear'; }); await W(2500); await st('reward');
await page.evaluate(() => { location.hash = '/Subject'; }); await W(2000); await st('shelf again');
await page.evaluate(() => { location.hash = '/Home'; }); await W(2000); await st('home again');
console.log(errors.length ? 'ERRORS ' + errors.slice(0, 3).join(' | ') : 'no page errors');
await b.close();
