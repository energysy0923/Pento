// 레벨 통과 오븐 연출: 굽기 → 땡! → 오븐 누르기 기다림 → 눌러야 문이 열리고 빵 친구가 나옴 → 버튼.
//   개발 서버(5173)를 켠 채로: node tests/oven.mjs [캡처 폴더]
import { chromium } from 'playwright-core';
import fs from 'node:fs';
const out = process.argv[2] || null;
if (out) fs.mkdirSync(out, { recursive: true });
const BASE = process.env.BASE || 'http://localhost:5173';
let fail = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
for (const [m, vp] of [['tablet', { width: 1180, height: 820 }], ['phone', { width: 844, height: 390 }]]) {
  const page = await (await b.newContext({ viewport: vp, serviceWorkers: 'block' })).newPage();
  const errs = []; page.on('pageerror', (e) => errs.push(e.message));
  await page.goto(BASE + '/'); await page.waitForTimeout(800);
  await page.evaluate(async () => { const req = indexedDB.open('keyval-store'); await new Promise((r) => (req.onsuccess = r)); const tx = req.result.transaction('keyval', 'readwrite'); const os = tx.objectStore('keyval'); os.put({ profiles: [{ id: 't', name: '테스트', char: 'eraser', createdAt: 0 }], currentId: 't' }, 'ssukssuk/v1'); os.put({ levels: { 'op:3:0': { clears: 1, best: 9, shiny: false, at: 0 } }, days: [] }, 'ssukssuk/progress/t'); await new Promise((r) => (tx.oncomplete = r)); });
  const phase = () => page.evaluate(() => (document.querySelector('.ovn')?.className.match(/ph-(\w+)/) || [])[1] || null);
  const btnOn = () => page.evaluate(() => document.querySelector('.ovn')?.classList.contains('btn-on'));
  const shot = (t) => out && page.screenshot({ path: `${out}/${m}-${t}.png` });

  // 1) 시간이 지나도 저절로 열리지 않음
  await page.goto(BASE + '/#/BakeClear'); await page.reload();
  await page.waitForSelector('.ovn');
  const t0 = Date.now(), at = async (ms) => { const d = ms - (Date.now() - t0); if (d > 0) await page.waitForTimeout(d); };
  await shot('0.0s'); ok((await phase()) === 'bake', `${m}: starts baking`);
  await at(300); await shot('0.3s');
  await at(1000); await shot('1.0s'); ok((await phase()) === 'bake', `${m}: still baking at 1s`);
  await page.click('text=진열장에 놓기', { force: true }); await page.waitForTimeout(50);
  ok(page.url().includes('#/BakeClear'), `${m}: buttons do nothing while baking`);
  await at(2280); await shot('2.2s'); ok(['ding', 'tap'].includes(await phase()), `${m}: 땡! at 2.2s`);
  await at(2500); await shot('2.5s');
  await at(3000); await shot('3.0s');
  await page.waitForTimeout(1500);
  ok((await phase()) === 'tap' && !(await btnOn()), `${m}: waits for the child to tap the oven (no auto open)`);
  await shot('4.5s-wait');
  // 2) 오븐을 누르면 열림
  const box = await page.locator('.ovtap').boundingBox();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height * 0.7);
  await page.waitForTimeout(300); await shot('open+0.3s'); ok((await phase()) === 'open', `${m}: tapping the oven opens it`);
  await page.waitForTimeout(500); await shot('open+0.8s');
  await page.waitForTimeout(700); await shot('open+1.5s'); ok(await btnOn(), `${m}: buttons appear after the bread`);
  await page.click('text=진열장에 놓기', { force: true }); await page.waitForTimeout(600);
  ok(page.url().includes('#/BreadShelf'), `${m}: 진열장에 놓기 goes to the shelf`);

  // 3) 굽는 중에 누르면 땡!까지만 건너뜀
  await page.goto(BASE + '/#/BakeClear'); await page.reload(); await page.waitForSelector('.ovn'); await page.waitForTimeout(500);
  await page.mouse.click(vp.width / 2, vp.height / 2);
  await page.waitForTimeout(150); ok((await phase()) === 'ding', `${m}: a tap while baking skips to 땡!`);
  await page.waitForTimeout(1200); ok((await phase()) === 'tap', `${m}: ...and still waits for the oven tap`);
  ok(!errs.length, `${m}: no page errors ${errs.join(' | ')}`);
  await page.context().close();
}
await b.close();
console.log(fail ? `${fail} FAILED` : 'ALL PASS');
process.exit(fail ? 1 : 0);
