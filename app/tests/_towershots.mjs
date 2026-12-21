// Screenshot every level of the given tower units on pad and phone, then one contact sheet per unit.
// Usage: node tests/_towershots.mjs <outdir> 2,3,5
import { chromium } from 'playwright-core';
import fs from 'node:fs';
const out = process.argv[2], units = (process.argv[3] || '2,3,5').split(',').map(Number);
const base = process.env.BASE || 'http://localhost:5173';
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
const errors = [];
for (const [m, vp] of [['pad', { width: 1180, height: 820 }], ['phone', { width: 844, height: 390 }]]) {
  const page = await (await b.newContext({ viewport: vp, serviceWorkers: 'block', reducedMotion: 'reduce' })).newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(base + '/'); await page.waitForTimeout(800);
  await page.evaluate(async () => { const req = indexedDB.open('keyval-store'); await new Promise((r) => (req.onsuccess = r)); const tx = req.result.transaction('keyval', 'readwrite'); tx.objectStore('keyval').put({ profiles: [{ id: 't', name: '테스트', char: 'scissors', createdAt: 0 }], currentId: 't' }, 'ssukssuk/v1'); await new Promise((r) => (tx.oncomplete = r)); });
  for (const u of units) for (let l = 0; l < 5; l++) for (let v = 0; v < (+process.env.VAR || 1); v++) {
    await page.goto(`${base}/#/ProblemThink?u=${u}&l=${l}`); await page.reload(); await page.waitForTimeout(1600);
    await page.screenshot({ path: `${out}/u${u}-l${l}-${m}${v ? '-' + v : ''}.png` });
  }
}
// contact sheets
const sheet = await (await b.newContext({ viewport: { width: 2100, height: 2000 } })).newPage();
for (const u of units) {
  const img = (f) => `data:image/png;base64,${fs.readFileSync(`${out}/${f}`).toString('base64')}`;
  const rows = [0, 1, 2, 3, 4].map((l) => `<div class="r"><b>L${l + 1}</b><img src="${img(`u${u}-l${l}-pad.png`)}" width="1000"><img src="${img(`u${u}-l${l}-phone.png`)}" width="1000" style="align-self:center"></div>`).join('');
  await sheet.setContent(`<body style="margin:0;background:#eee;font:28px sans-serif"><style>.r{display:flex;gap:16px;align-items:flex-start;padding:8px}b{width:60px}</style>${rows}</body>`);
  await sheet.screenshot({ path: `${out}/unit${u + 1}-sheet.png`, fullPage: true });
}
console.log('errors', errors.length, errors.slice(0, 3).join(' | '));
await b.close();
