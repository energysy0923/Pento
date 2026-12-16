// Screenshots of the tower problem screen for every ready unit and level. Usage: node tests/think-shots.mjs <outdir> [u l pairs like 00,14]
import { chromium } from 'playwright-core';
const out = process.argv[2] || '.', only = process.argv[3]?.split(',');
const base = process.env.BASE || 'http://localhost:4173';
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
const errors = [];
for (const [m, vp] of [['tablet', { width: 1180, height: 820 }], ['phone', { width: 844, height: 390 }]]) {
  const page = await (await b.newContext({ viewport: vp, serviceWorkers: 'block' })).newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(base + '/'); await page.waitForTimeout(800);
  await page.evaluate(async () => { const req = indexedDB.open('keyval-store'); await new Promise((r) => (req.onsuccess = r)); const tx = req.result.transaction('keyval', 'readwrite'); tx.objectStore('keyval').put({ profiles: [{ id: 't', name: '테스트', char: 'scissors', createdAt: 0 }], currentId: 't' }, 'ssukssuk/v1'); await new Promise((r) => (tx.oncomplete = r)); });
  for (const u of [0, 1, 4]) for (let l = 0; l < 5; l++) {
    if (only && !only.includes(`${u}${l}`)) continue;
    await page.goto(`${base}/#/ProblemThink?u=${u}&l=${l}`); await page.reload(); await page.waitForTimeout(1000);
    await page.screenshot({ path: `${out}/th-${m}-${u}${l}.png` });
  }
}
console.log('errors', errors.length, errors.slice(0, 3).join(' | '));
await b.close();
