import { chromium } from 'playwright-core';
const out = process.env.SHOT_OUT || 'shots';
const routes = process.argv.slice(2);
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
for (const [m, vp] of [['tablet', { width: 1180, height: 820 }], ['phone', { width: 844, height: 390 }]]) {
  const page = await (await b.newContext({ viewport: vp, serviceWorkers: 'block' })).newPage();
  await page.goto('http://localhost:5173/'); await page.waitForTimeout(1000);
  await page.evaluate(async () => { const req = indexedDB.open('keyval-store'); await new Promise((r) => (req.onsuccess = r)); const tx = req.result.transaction('keyval', 'readwrite'); const os = tx.objectStore('keyval'); os.put({ profiles: [{ id: 't', name: '테스트', char: 'eraser', createdAt: 0 }], currentId: 't' }, 'ssukssuk/v1'); const lv = {}; ['op:0:0','op:0:1','op:0:2','op:3:0','op:3:1','op:4:0','think:0:0','think:0:1'].forEach((k, i) => lv[k] = { clears: 1, best: 9, shiny: i === 0, at: i }); os.put({ levels: lv, days: [] }, 'ssukssuk/progress/t'); await new Promise((r) => (tx.oncomplete = r)); });
  for (const r of routes) { await page.goto('http://localhost:5173/#/' + r); await page.reload(); await page.waitForTimeout(r.includes('Clear') ? 4500 : 1500); await page.screenshot({ path: `${out}/s-${m}-${r.replace(/\W/g, '')}.png` }); }
}
await b.close();
