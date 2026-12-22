import { chromium } from 'playwright-core';
const base = process.env.BASE || 'http://localhost:5173';
const out = process.argv[2];
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
for (const [m, vp] of [['pad', { width: 1180, height: 820 }], ['phone', { width: 844, height: 390 }]]) {
  const page = await (await b.newContext({ viewport: vp, serviceWorkers: 'block', reducedMotion: 'reduce' })).newPage();
  await page.goto(base + '/#/OnboardingBg'); await page.waitForSelector('[aria-label="재미 고르기"]'); await page.waitForTimeout(600);
  await page.locator('[aria-label="재미 고르기"]').click(); await page.waitForTimeout(800);
  const r = await page.evaluate(() => { const s = [...document.querySelectorAll('.say')].find((e) => getComputedStyle(e).display !== 'none' && e.textContent.includes('재미')); const t = s.getBoundingClientRect(), bub = s.closest('.bub').getBoundingClientRect(); return { text: s.textContent, span: [Math.round(t.left), Math.round(t.top), Math.round(t.right), Math.round(t.bottom)], bub: [Math.round(bub.left), Math.round(bub.top), Math.round(bub.right), Math.round(bub.bottom)] }; });
  console.log(m, JSON.stringify(r));
  await page.screenshot({ path: `${out}/ruler-${m}.png` });
}
await b.close();
