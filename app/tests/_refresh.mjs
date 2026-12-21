// frames around the onboarding -> Home hand-off.  node tests/_refresh.mjs <base> <tablet|phone> <outDir> [slow]
import { chromium } from 'playwright-core';
import fs from 'fs';
const [base, mode, out, slow] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const vp = mode === 'phone' ? { width: 844, height: 390 } : { width: 1180, height: 820 };
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
const ctx = await b.newContext({ viewport: vp });
const page = await ctx.newPage();
if (slow) { const c = await ctx.newCDPSession(page); await c.send('Network.emulateNetworkConditions', { offline: false, latency: 300, downloadThroughput: 200 * 1024, uploadThroughput: 100 * 1024 }); }
await page.goto(base + '/');
await page.waitForSelector('#nick, #nick-p', { timeout: 60000 });
await page.locator('#nick, #nick-p').fill('하늘');
await page.getByText('다 했어요').click();
const t0 = Date.now();
await page.waitForTimeout(+(process.env.START || 8800));
const log = [];
for (let i = 0; i < 90; i++) {
  const t = Date.now() - t0;
  const buf = await page.screenshot({ type: 'jpeg', quality: 60 });
  const hash = page.url().split('#')[1] || '';
  fs.writeFileSync(`${out}/${mode}-${String(i).padStart(3, '0')}.jpg`, buf);
  log.push(`${i}\t${t}\t${hash}\t${buf.length}`);
}
fs.writeFileSync(`${out}/${mode}-log.txt`, log.join('\n'));
console.log(log.filter((_, i) => i % 3 === 0).join('\n'));
await b.close();
