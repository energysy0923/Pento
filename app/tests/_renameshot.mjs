// 셈 빵집 단원 이름이 나오는 보상 화면(빵 도감 2쪽, 오븐 통과 화면)을 찍는다. Usage: node tests/_renameshot.mjs <outdir>
import { chromium } from 'playwright-core';
const out = process.argv[2];
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
const errors = [];
for (const [m, vp] of [['pad', { width: 1180, height: 820 }], ['phone', { width: 844, height: 390 }]]) {
  const page = await (await b.newContext({ viewport: vp, serviceWorkers: 'block', reducedMotion: 'reduce' })).newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('http://localhost:5173/'); await page.waitForTimeout(2500);
  await page.evaluate(async () => { const req = indexedDB.open('keyval-store', 1); req.onupgradeneeded = () => req.result.createObjectStore('keyval'); await new Promise((r) => (req.onsuccess = r)); const tx = req.result.transaction('keyval', 'readwrite'); tx.objectStore('keyval').put({ profiles: [{ id: 't', name: '테스트', char: 'scissors', createdAt: 0 }], currentId: 't' }, 'ssukssuk/v1'); await new Promise((r) => (tx.oncomplete = r)); });
  await page.goto('http://localhost:5173/#/BreadShelf'); await page.reload(); await page.waitForTimeout(2500);
  const tab = page.locator('[aria-label="모으기 가르기 10 만들기 10 넘는 셈 칸"]');
  if (await tab.count()) { await tab.first().click({ force: true }); await page.waitForTimeout(800); }
  await page.screenshot({ path: `${out}/${m}-shelf2.png` });
}
console.log('errors', errors.length, errors.slice(0, 3).join(' | '));
await b.close();
