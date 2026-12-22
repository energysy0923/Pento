// 홈에서 한자 고른 화면 + 한자 마을 지도 스크린샷. node tests/_hjhome.mjs <outdir> <tag>
import { chromium } from 'playwright-core';
const out = process.argv[2], tag = process.argv[3] || 'x';
const base = process.env.BASE || 'http://localhost:5173';
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
const d = new Date(); const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
for (const [m, vp] of [['pad', { width: 1180, height: 820 }], ['phone', { width: 844, height: 390 }]]) {
  for (const st of ['new', 'learned']) {
    const page = await (await b.newContext({ viewport: vp, serviceWorkers: 'block', reducedMotion: 'reduce' })).newPage();
    await page.goto(base + '/'); await page.waitForTimeout(700);
    const prog = st === 'new' ? { levels: {}, days: [] } : { levels: {}, days: [], hanja: { learned: { 日: { day: today, n: 1 }, 金: { day: today, n: 2 } }, last: '金' } };
    await page.evaluate(async (prog) => { const req = indexedDB.open('keyval-store'); await new Promise((r) => (req.onsuccess = r)); const tx = req.result.transaction('keyval', 'readwrite'); const os = tx.objectStore('keyval'); os.put({ profiles: [{ id: 't', name: '테스트', char: 'glue', createdAt: 0 }], currentId: 't' }, 'ssukssuk/v1'); os.put(prog, 'ssukssuk/progress/t'); await new Promise((r) => (tx.oncomplete = r)); }, prog);
    await page.goto(base + '/#/Home'); await page.reload(); await page.waitForTimeout(1600);
    await page.locator('.subj').nth(3).click(); await page.waitForTimeout(900);
    await page.screenshot({ path: `${out}/${tag}-${m}-home-${st}.png` });
  }
}
await b.close();
