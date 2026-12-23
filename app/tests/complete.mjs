// 셈 빵집·퍼즐 탑: 과목 화면에서 단원·레벨을 골라 10문제를 끝까지 풀고 보상 화면·저장된 진도까지 확인 (화면이 준비될 때까지 기다리며 진행)
//   KIND=op|think U=단원 L=레벨 PHONE=1 node tests/complete.mjs
import { chromium } from 'playwright-core';
const BASE = process.env.BASE || 'http://localhost:5173', KIND = process.env.KIND || 'think', U = Number(process.env.U || 0), L = Number(process.env.L || 0);
const NAMES = { think: ['패턴', '비교와 분류', '공간 감각', '논리 퍼즐', '시계 읽기', '시간 알기'] };
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
const page = await (await b.newContext({ viewport: process.env.PHONE ? { width: 844, height: 390 } : { width: 1180, height: 820 }, serviceWorkers: 'block' })).newPage();
const errs = []; page.on('pageerror', (e) => errs.push(e.message)); page.on('crash', () => { console.log('FAIL 브라우저 화면이 꺼짐'); process.exit(1); });
let fail = 0; const tag = `${process.env.PHONE ? 'phone' : 'pad'} ${KIND} ${U + 1}-${L + 1}`; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + tag + ' ' + m); if (!c) fail++; };
const db = (put) => page.evaluate(async (put) => { const r = indexedDB.open('keyval-store'); await new Promise((q) => (r.onsuccess = q)); const os = r.result.transaction('keyval', 'readwrite').objectStore('keyval'); if (put) os.put({ profiles: [{ id: 't', name: '테스트', char: 'pento', createdAt: 0 }], currentId: 't' }, 'ssukssuk/v1'); const g = os.get('ssukssuk/progress/t'); await new Promise((q) => (g.onsuccess = q)); return g.result; }, put);
await page.goto(BASE + '/'); await page.waitForTimeout(1200); await db(true);
if (KIND === 'think') {
  await page.goto(BASE + '/#/SubjectThink'); await page.reload(); await page.waitForSelector(`[aria-label="${NAMES.think[U]}"]`, { timeout: 15000 });
  await page.click(`[aria-label="${NAMES.think[U]}"]`); await page.waitForTimeout(300); await page.click(`[aria-label="레벨 ${L + 1}"]`); await page.waitForTimeout(300);
  await page.locator(`text=/레벨 ${L + 1} 시작/`).first().click({ force: true });
} else { await page.goto(BASE + `/#/ProblemOp?u=${U}&l=${L}`); await page.reload(); }
await page.waitForSelector('.gprob', { timeout: 15000 }); ok(true, '문제 화면 열림');
const at = () => page.evaluate(() => [...document.querySelectorAll('.gprob svg text')].map((t) => t.textContent.trim().match(/^(\d+) \/ 10$/)?.[1]).find(Boolean) ?? null);
const press = (wrong) => page.evaluate((wrong) => { const g = document.querySelector('.gprob'); if (!g) return; const c = [...g.querySelectorAll('[data-choice]')], a = Number(g.dataset.answer); c[wrong ? (a + 1) % c.length : a]?.dispatchEvent(new MouseEvent('click', { bubbles: true })); }, wrong);
await page.waitForTimeout(1500); await press(true); await page.waitForTimeout(500);
ok(await page.locator('.okw.show').filter({ hasText: '아깝다' }).count() === 1, '틀리면 바로 아깝다'); await page.waitForTimeout(3000); ok(await at() === '1', '틀려도 같은 문제에 머묾');
let n = 1, cheered = false; const t0 = Date.now();
while (page.url().includes('#/Problem') && Date.now() - t0 < 80000) { const c = await at(); if (c && Number(c) > n) n = Number(c); await press(false); await page.waitForTimeout(150); if (!cheered) cheered = await page.evaluate(() => [...document.querySelectorAll('.okw.show')].some((e) => /정답!/.test(e.textContent)) && /딩동댕! 맞았어!/.test(document.querySelector('.gprob')?.textContent ?? '')); }
ok(cheered, '맞으면 정답! 표시와 친구의 딩동댕'); ok(n === 10, '10번째 문제까지 감: ' + n);
ok(page.url().includes(KIND === 'think' ? '#/PuzzleClear' : '#/BakeClear'), '보상 화면 열림: ' + page.url().split('#')[1]);
await page.waitForTimeout(1500); const p = await db(false); ok(p?.levels?.[`${KIND}:${U}:${L}`]?.clears === 1, '진도 저장됨 ' + JSON.stringify(p?.levels));
if (process.env.OUT) await page.screenshot({ path: `${process.env.OUT}/clear-${tag.replace(/ /g, '-')}.png` });
ok(!errs.length, '오류 없음 ' + errs); await b.close(); console.log(fail ? fail + ' FAIL' : 'ALL PASS'); process.exit(fail ? 1 : 0);
