import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
for (const [m, vp] of [['tablet', { width: 1180, height: 820 }], ['phone', { width: 844, height: 390 }]]) {
  const page = await (await b.newContext({ viewport: vp, serviceWorkers: 'block' })).newPage();
  await page.goto('http://localhost:4173/'); await page.waitForTimeout(800);
  await page.evaluate(async () => { const req = indexedDB.open('keyval-store'); await new Promise((r) => (req.onsuccess = r)); const tx = req.result.transaction('keyval', 'readwrite'); tx.objectStore('keyval').put({ profiles: [{ id: 't', name: '테스트', char: 'pento', createdAt: 0 }], currentId: 't' }, 'ssukssuk/v1'); await new Promise((r) => (tx.oncomplete = r)); });
  await page.goto('http://localhost:4173/#/Subject'); await page.reload(); await page.waitForTimeout(1200);
  await page.getByLabel('숫자 마을로').click(); await page.waitForTimeout(400); await page.screenshot({ path: process.argv[2] + `/${m}-back0.png` });
  await page.waitForTimeout(3000);
  console.log(m, page.url()); await page.screenshot({ path: process.argv[2] + `/${m}-back.png` });
}
await b.close();
