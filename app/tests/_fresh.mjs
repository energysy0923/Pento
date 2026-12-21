// built app, as a real visitor (webdriver hidden): every visit starts over; turning the screen does not
import { chromium } from 'playwright-core';
const base = process.argv[2];
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true });
await ctx.addInitScript(() => Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false }));
const page = await ctx.newPage();
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
await page.goto(base + '/');
await page.waitForTimeout(4500 + 1000 + 1500); // splash, fade
await page.locator('#nick, #nick-p').fill('하늘');
await page.getByText('다 했어요').click();
await page.waitForTimeout(11000);
ok(page.url().endsWith('#/Home'), 'first visit ends on Home ' + page.url());
// turn the phone: portrait and back (resize only)
await page.setViewportSize({ width: 390, height: 844 }); await page.waitForTimeout(800);
await page.setViewportSize({ width: 844, height: 390 }); await page.waitForTimeout(800);
ok(page.url().endsWith('#/Home') && (await page.locator('.who').first().textContent()) === '하늘', 'turning the phone keeps Home and the name');
// visit again
await page.reload();
await page.waitForTimeout(4500 + 1000 + 1500);
ok(await page.locator('#nick, #nick-p').count() === 1, 'reload starts over at the first-run form');
const st = await page.evaluate(() => new Promise((res) => { const r = indexedDB.databases ? indexedDB.databases() : Promise.resolve([]); r.then((d) => res(d.map((x) => x.name))); }));
console.log('dbs', st);
await page.close(); const p2 = await ctx.newPage(); await p2.goto(base + '/#/Home'); await p2.waitForTimeout(7000);
ok(await p2.locator('#nick, #nick-p').count() === 1, 'opening a saved #/Home link also starts over');
await b.close();
