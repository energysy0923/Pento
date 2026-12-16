// Opens the app once, cuts the network (airplane mode), reloads, and checks it still opens.
import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
const ctx = await b.newContext({ viewport: { width: 1180, height: 820 } });
const page = await ctx.newPage();
await page.goto('http://localhost:4173/');
await page.waitForFunction(() => navigator.serviceWorker?.controller || navigator.serviceWorker?.ready.then(() => true), null, { timeout: 15000 });
await page.waitForTimeout(3000);
await ctx.setOffline(true);
await page.reload();
await page.waitForTimeout(2500);
const ok = (await page.locator('#nick, #nick-p').count()) === 1;
const fontOk = await page.evaluate(() => document.fonts.check("20px 'Do Hyeon'", '가'));
console.log(ok ? 'PASS opens offline' : 'FAIL offline');
console.log(fontOk ? 'PASS font available offline' : 'FAIL font offline');
if (process.argv[2]) await page.screenshot({ path: process.argv[2] });
await b.close();
