import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
const page = await b.newPage({ viewport: { width: 1000, height: 760 } });
await page.goto('http://localhost:5173/'); await page.waitForTimeout(800);
await page.evaluate(async () => {
  const m = await import('/src/rewards/breads.ts');
  let g = '';
  m.BREAD_GRID.forEach((row, ri) => row.forEach((k, ci) => { const x = 100 + ci * 190, y = 110 + ri * 120; g += m.breadAt(x, y, 0.9, k) + `<text x="${x}" y="${y + 18}" text-anchor="middle" font-size="14">${m.BREADS[k].name}</text>`; }));
  document.body.innerHTML = `<svg width="1000" height="760" style="background:#FFF4E2">${g}</svg>`;
  document.body.style.margin = 0;
});
await page.waitForTimeout(300);
await page.screenshot({ path: (process.env.SHOT_OUT || 'shots') + '/breads.png' });
await b.close();
