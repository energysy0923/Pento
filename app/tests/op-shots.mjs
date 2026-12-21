// Screenshots of the problem screen for every unit and level (tablet + phone).
// Usage: node tests/op-shots.mjs <outDir> [u l list like 00,31]   (BASE=http://localhost:5173 for the dev server, WAIT=ms)
import { chromium } from 'playwright-core';
const out = process.argv[2] || '.';
const BASE = process.env.BASE || 'http://localhost:4173', WAIT = Number(process.env.WAIT || 900);
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
const errors = [];
for (const [m, vp] of [['tablet', { width: 1180, height: 820 }], ['phone', { width: 844, height: 390 }]]) {
  const page = await (await b.newContext({ viewport: vp, serviceWorkers: 'block' })).newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(BASE + '/'); await page.waitForTimeout(800);
  await page.evaluate(async () => { const req = indexedDB.open('keyval-store'); await new Promise((r) => (req.onsuccess = r)); const tx = req.result.transaction('keyval', 'readwrite'); tx.objectStore('keyval').put({ profiles: [{ id: 't', name: '테스트', char: 'pento', createdAt: 0 }], currentId: 't' }, 'ssukssuk/v1'); await new Promise((r) => (tx.oncomplete = r)); });
  for (let u = 0; u < 6; u++) for (let l = 0; l < 5; l++) {
    if (process.argv[3] && !process.argv[3].split(',').includes(`${u}${l}`)) continue;
    await page.goto(`${BASE}/#/ProblemOp?u=${u}&l=${l}`); await page.reload(); await page.waitForTimeout(WAIT);
    await page.screenshot({ path: `${out}/op-${m}-${u}${l}.png` });
  }
}
console.log('errors', errors.length, errors.slice(0, 3).join(' | '));
await b.close();
