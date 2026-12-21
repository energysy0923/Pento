import { chromium } from 'playwright-core';
const out = 'C:/Users/JH/AppData/Local/Temp/claude/s/155249710016/scratchpad/jump';
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
for (const [m, vp] of [['pad', { width: 1180, height: 820 }], ['phone', { width: 844, height: 390 }]]) {
  const page = await (await b.newContext({ viewport: vp, serviceWorkers: 'block', reducedMotion: 'reduce' })).newPage(); await page.goto('http://localhost:5173/'); await page.waitForTimeout(800); await page.evaluate(async () => { const req = indexedDB.open('keyval-store'); await new Promise((r) => (req.onsuccess = r)); const tx = req.result.transaction('keyval', 'readwrite'); tx.objectStore('keyval').put({ profiles: [{ id: 't', name: '테스트', char: 'scissors', createdAt: 0 }], currentId: 't' }, 'ssukssuk/v1'); await new Promise((r) => (tx.oncomplete = r)); });
  for (const l of [0, 1, 2, 3, 4]) { await page.goto(`http://localhost:5173/#/ProblemOp?u=2&l=${l}`); await page.reload(); await page.waitForTimeout(2500); await page.screenshot({ path: `${out}/${m}-l${l}.png` }); }
}
await b.close();
