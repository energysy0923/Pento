// Screenshot a "pick the clock" tower problem. Usage: node tests/_clockpick.mjs <outdir> <tag>
import { chromium } from 'playwright-core';
const out = process.argv[2], tag = process.argv[3] || 'x';
const base = process.env.BASE || 'http://localhost:5173';
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
const errors = [];
for (const [m, vp] of [['pad', { width: 1180, height: 820 }], ['phone', { width: 844, height: 390 }]]) {
  const page = await (await b.newContext({ viewport: vp, serviceWorkers: 'block', reducedMotion: 'reduce' })).newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(base + '/'); await page.waitForTimeout(800);
  await page.evaluate(async () => { const req = indexedDB.open('keyval-store'); await new Promise((r) => (req.onsuccess = r)); const tx = req.result.transaction('keyval', 'readwrite'); tx.objectStore('keyval').put({ profiles: [{ id: 't', name: '테스트', char: 'scissors', createdAt: 0 }], currentId: 't' }, 'ssukssuk/v1'); await new Promise((r) => (tx.oncomplete = r)); });
  for (const l of [0, 2]) {
    let found = false;
    for (let k = 0; k < 40 && !found; k++) {
      await page.goto(`${base}/#/ProblemThink?u=4&l=${l}`); await page.reload(); await page.waitForTimeout(900);
      found = (await page.locator('svg text').allTextContents()).some((t) => t.includes('나타내는 시계는'));
    }
    await page.waitForTimeout(800);
    await page.screenshot({ path: `${out}/${tag}-${m}-l${l}.png` });
    console.log(m, l, found);
  }
}
console.log('errors', errors.length, errors.slice(0, 3).join(' | '));
await b.close();
