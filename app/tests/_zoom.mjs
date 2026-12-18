// zoomed screenshot of one area: node tests/_zoom.mjs <route> <waitMs> <out.png> '<clip json>' [phone]
import { chromium } from 'playwright-core';
const [route, wait, out, clip, dev] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
const vp = dev === 'phone' ? { width: 844, height: 390 } : { width: 1180, height: 820 };
const page = await (await b.newContext({ viewport: vp, deviceScaleFactor: 2, serviceWorkers: 'block' })).newPage();
await page.goto('http://localhost:5173/'); await page.waitForTimeout(1000);
await page.evaluate(async () => { const req = indexedDB.open('keyval-store'); await new Promise((r) => (req.onsuccess = r)); const tx = req.result.transaction('keyval', 'readwrite'); tx.objectStore('keyval').put({ profiles: [{ id: 't', name: '테스트', char: 'eraser', createdAt: 0 }], currentId: 't' }, 'ssukssuk/v1'); await new Promise((r) => (tx.oncomplete = r)); });
await page.goto('http://localhost:5173/#/' + route); await page.reload(); await page.waitForTimeout(+wait);
await page.screenshot({ path: out, clip: JSON.parse(clip) });
await b.close();
