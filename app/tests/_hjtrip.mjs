// 한자 마을 지도: 장소를 고른 뒤 연출 프레임 스크린샷. node tests/_hjtrip.mjs <outdir> <tag> [a|b] [pad|phone]
import { chromium } from 'playwright-core';
const out = process.argv[2], tag = process.argv[3] || 'x', which = process.argv[4] || 'a', only = process.argv[5] || '';
const base = process.env.BASE || 'http://localhost:5173';
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
for (const [m, vp] of [['pad', { width: 1180, height: 820 }], ['phone', { width: 844, height: 390 }]]) {
  if (only && only !== m) continue;
  const page = await (await b.newContext({ viewport: vp, serviceWorkers: 'block' })).newPage();
  await page.goto(base + '/'); await page.waitForTimeout(700);
  await page.evaluate(async () => { const req = indexedDB.open('keyval-store'); await new Promise((r) => (req.onsuccess = r)); const tx = req.result.transaction('keyval', 'readwrite'); const os = tx.objectStore('keyval'); os.put({ profiles: [{ id: 't', name: '테스트', char: 'pento', createdAt: 0 }], currentId: 't' }, 'ssukssuk/v1'); os.put({ levels: {}, days: [] }, 'ssukssuk/progress/t'); await new Promise((r) => (tx.oncomplete = r)); });
  await page.goto(base + '/#/HanjaVillage'); await page.reload(); await page.waitForTimeout(9000);
  await page.screenshot({ path: `${out}/${tag}-${m}-${which}-0.png` });
  await page.getByLabel(which === 'a' ? '첫째 장소로 가기' : '둘째 장소로 가기').click({ force: true });
  const t0 = Date.now();
  for (const t of [800, 1500, 2300, 3100, 3900, 4700, 5500, 6300, 7100]) {
    const w = t - (Date.now() - t0); if (w > 0) await page.waitForTimeout(w);
    await page.screenshot({ path: `${out}/${tag}-${m}-${which}-${t}.png` });
  }
  const u = page.url(); console.log(m, which, decodeURIComponent(u.split('#/')[1] || ''));
}
await b.close();
