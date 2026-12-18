// preview: start screen -> fade -> first-run screen, as a person sees it (webdriver flag hidden)
import { chromium } from 'playwright-core';
const out = process.env.SHOT_OUT || 'shots';
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
const page = await (await b.newContext({ viewport: { width: 1180, height: 820 }, serviceWorkers: 'block' })).newPage();
const errors = []; page.on('pageerror', (e) => errors.push(e.message));
await page.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false }));
await page.goto('http://localhost:5173/');
const t0 = Date.now();
for (const ms of [3000, 5000, 6000, 7000]) {
  await page.waitForTimeout(ms - (Date.now() - t0));
  const op = await page.evaluate(() => getComputedStyle(document.querySelector('.stage > div')).opacity);
  console.log(ms, 'ms  opacity:', op, ' screen:', await page.evaluate(() => document.querySelector('.dc-root')?.className));
  await page.screenshot({ path: `${out}/splash-${ms}.png` });
}
console.log('errors:', errors.length ? errors : 'none');
await b.close();
