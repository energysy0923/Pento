// 한자 5가지 수정 확인용 스크린샷: 연못(고르기), 변신(훈 이름표), 쓰기(한 번 더)
import { chromium } from 'playwright-core';
const out = 'C:/Users/JH/AppData/Local/Temp/claude/s/155249710016/scratchpad/hanja5';
const BASE = process.env.BASE || 'http://localhost:5173';
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
const today = new Date(); const dk = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
for (const [m, vp] of [['pad', { width: 1180, height: 820 }], ['phone', { width: 844, height: 390 }]]) {
  const page = await (await b.newContext({ viewport: vp, serviceWorkers: 'block' })).newPage();
  await page.goto(BASE + '/'); await page.waitForTimeout(600);
  await page.evaluate(async (dk) => { const req = indexedDB.open('keyval-store'); await new Promise((r) => (req.onsuccess = r)); const tx = req.result.transaction('keyval', 'readwrite'); const os = tx.objectStore('keyval'); os.put({ profiles: [{ id: 't', name: '테스트', char: 'glue', createdAt: 0 }], currentId: 't' }, 'ssukssuk/v1'); os.put({ levels: {}, days: [], hanja: { learned: { 日: { day: dk }, 月: { day: dk } }, reviewDay: dk } }, 'ssukssuk/progress/t'); await new Promise((r) => (tx.oncomplete = r)); }, dk);
  const go = async (r, w = 1600) => { await page.goto(BASE + '/#/' + r); await page.reload(); await page.waitForTimeout(w); };
  await go('HanjaPond?u=0'); await page.screenshot({ path: `${out}/${m}-pond.png` });
  await page.locator('[data-hit="k0"]').click(); await page.waitForTimeout(500); await page.screenshot({ path: `${out}/${m}-pond-pick.png` });
  await go('HanjaLesson?c=月&s=0&u=0', 7500); await page.screenshot({ path: `${out}/${m}-morph-moon.png` });
  await go('HanjaLesson?c=中&s=0&u=3', 7500); await page.screenshot({ path: `${out}/${m}-morph-mid.png` });
  await go('HanjaLesson?c=山&s=4&u=0&ph=again', 1800); await page.screenshot({ path: `${out}/${m}-write-again.png` });
  await go('HanjaLesson?c=山&s=4&u=0&r=2', 1600); await page.screenshot({ path: `${out}/${m}-write-2.png` });
}
await b.close();
