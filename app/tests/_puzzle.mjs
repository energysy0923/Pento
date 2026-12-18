// preview: the whole puzzle picture with every piece in place
import { chromium } from 'playwright-core';
const out = process.env.SHOT_OUT || 'shots';
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
const page = await b.newPage({ viewport: { width: 620, height: 720 } });
await page.goto('http://localhost:5173/'); await page.waitForTimeout(800);
await page.evaluate(async () => {
  const m = await import('/src/rewards/puzzleArt.ts');
  let g = `<g transform="translate(10 10)">${m.picture()}</g>`;
  for (let row = 0; row < 6; row++) for (let c = 0; c < 5; c++) g += `<path d="${m.piecePath(row, c, 10, 10, 100)}" fill="none" stroke="#1F2A44" stroke-opacity=".5" stroke-width="2"/>`;
  document.body.innerHTML = `<svg width="620" height="720">${g}</svg>`; document.body.style.margin = 0;
});
await page.waitForTimeout(300);
await page.screenshot({ path: out + '/puzzle-full.png' });
await b.close();
