// 빵 친구 진열장 캡처: node _shelfshot.mjs <outdir> (빵 몇 개 모은 상태)
import { chromium } from 'playwright-core';
const out = process.argv[2]; const BASE = 'http://localhost:5173';
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
const L = {}; for (const [u, n] of [[0, 5], [1, 3], [2, 2], [3, 4], [4, 1], [5, 5]]) for (let l = 0; l < n; l++) L[`op:${u}:${l}`] = { clears: 1, best: 10, at: u * 10 + l, shiny: l === 1 };
for (const [m, vp] of [['pad', { width: 1180, height: 820 }], ['phone', { width: 844, height: 390 }]]) {
  const page = await (await b.newContext({ viewport: vp, serviceWorkers: 'block', deviceScaleFactor: m === 'phone' ? 2 : 1 })).newPage();
  const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  await page.goto(BASE + '/'); await page.waitForTimeout(800);
  await page.evaluate(async (L) => { const req = indexedDB.open('keyval-store'); await new Promise((r) => (req.onsuccess = r)); const tx = req.result.transaction('keyval', 'readwrite'); const os = tx.objectStore('keyval'); os.put({ profiles: [{ id: 't', name: '테스트', char: 'glue', createdAt: 0 }], currentId: 't' }, 'ssukssuk/v1'); os.put({ levels: L, days: [], bread: null }, 'ssukssuk/progress/t'); await new Promise((r) => (tx.oncomplete = r)); }, L);
  await page.goto(BASE + '/#/BreadShelf'); await page.reload(); await page.waitForTimeout(2500);
  await page.screenshot({ path: `${out}/shelf-${m}.png` }); if (m === 'phone') await page.screenshot({ path: `${out}/shelf-phone-zoom.png`, clip: { x: 14, y: 92, width: 552, height: 290 } });
  await page.click('[aria-label="크루아상"]', { force: true }); await page.waitForTimeout(500);
  await page.screenshot({ path: `${out}/shelf-${m}-sel.png` });
  const taps = await page.$$eval('[role=button][aria-label]', (els) => els.map((e) => { const r = e.getBoundingClientRect(); return Math.round(r.width) + 'x' + Math.round(r.height); }));
  console.log(m, 'taps', taps.length, taps[0], 'errors', errs.length, errs.join('|'));
}
await b.close();
