// 글씨 공방: 마을 공방 → 입구 → 실제로 획 그리기(성공 / 길 벗어남 → 다시 / 두 획 숫자 / 혼자 쓰기 / 두 자리 수) → 레벨 통과 → 도감
import { chromium } from 'playwright-core';
const out = process.env.SHOT_OUT || 'C:/Users/JH/AppData/Local/Temp/claude/s/155249710016/scratchpad/writing';
const BASE = process.env.BASE || 'http://localhost:5173';
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
let fail = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
const only = process.env.ONLY || '';
const part = process.env.PART || ''; // 1 = 마을~도감, 2 = 레벨 3~5·자동 지우기·펜 (나눠서 나란히 돌리기)

/** 지금 쓰는 칸의 획들을 화면 좌표 점으로 (k: 획 번호, from~to: 길 비율) */
const strokePts = (page, k, from = 0, to = 1) => page.evaluate(([k, from, to]) => {
  const g = document.querySelector('[data-wrbox]'); const S = JSON.parse(g.dataset.strokes);
  const svg = g.ownerSVGElement, m = g.getScreenCTM();
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', S[k]); g.appendChild(p);
  const L = p.getTotalLength(), out = [];
  for (let s = from * L; s <= to * L + 0.01; s += 3) { const q = p.getPointAtLength(Math.min(L, s)); const pt = svg.createSVGPoint(); pt.x = q.x; pt.y = q.y; const r = pt.matrixTransform(m); out.push([r.x, r.y]); }
  p.remove(); return out;
}, [k, from, to]);
const toScreen = (page, pts) => page.evaluate((pts) => { const g = document.querySelector('[data-wrbox]'); const svg = g.ownerSVGElement, m = g.getScreenCTM(); return pts.map(([x, y]) => { const pt = svg.createSVGPoint(); pt.x = x; pt.y = y; const r = pt.matrixTransform(m); return [r.x, r.y]; }); }, pts);
async function drawPts(page, pts) {
  await page.mouse.move(pts[0][0], pts[0][1]); await page.mouse.down();
  for (const [x, y] of pts.slice(1)) await page.mouse.move(x, y);
  await page.mouse.up();
}
async function drawDigit(page) {
  const n = await page.evaluate(() => JSON.parse(document.querySelector('[data-wrbox]').dataset.strokes).length);
  for (let k = 0; k < n; k++) { await drawPts(page, await strokePts(page, k)); await page.waitForTimeout(120); }
}
const phase = (page) => page.evaluate(() => document.querySelector('.wr')?.dataset.phase);
const idx = (page) => page.evaluate(() => Number(document.querySelector('.wr')?.dataset.idx));
const cur = (page) => page.evaluate(() => Number(document.querySelector('[data-wrbox]')?.dataset.cur));

async function seed(page, prog) {
  await page.goto(BASE + '/'); await page.waitForTimeout(700);
  await page.evaluate(async (prog) => { const req = indexedDB.open('keyval-store'); await new Promise((r) => (req.onsuccess = r)); const tx = req.result.transaction('keyval', 'readwrite'); const os = tx.objectStore('keyval'); os.put({ profiles: [{ id: 't', name: '테스트', char: 'glue', createdAt: 0 }], currentId: 't' }, 'ssukssuk/v1'); os.put(prog, 'ssukssuk/progress/t'); await new Promise((r) => (tx.oncomplete = r)); }, prog);
}
const open = async (page, route) => { await page.goto(BASE + '/#/' + route); await page.reload(); await page.waitForTimeout(1600); };

for (const [m, vp] of [['tablet', { width: 1180, height: 820 }], ['phone', { width: 844, height: 390 }]]) {
  if (only && only !== m) continue;
  const page = await (await b.newContext({ viewport: vp, serviceWorkers: 'block', hasTouch: false })).newPage();
  const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  await seed(page, { levels: {}, days: [] });

  if (part !== '2') {
  // 1. 마을: 공방을 누르면 친구들이 걸어가고 입구로
  await open(page, 'Village');
  await page.waitForTimeout(8000);
  ok(await page.locator('#vpWr').count() === 1, m + ' village has the workshop');
  await page.screenshot({ path: `${out}/app-village-${m}.png` });
  await page.locator('#vpWr').click({ force: true }); await page.waitForTimeout(3500);
  await page.screenshot({ path: `${out}/app-village-walk-${m}.png` });
  await page.waitForTimeout(8000);
  ok(/WritingSubject/.test(page.url()), m + ' tapping the workshop opens 글씨 공방 ' + page.url());

  // 2. 입구: 레벨 고르기 + 시작
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${out}/app-subject-${m}.png` });
  ok(await page.locator('.wnudge').count() === 4 && await page.locator('text=레벨을 골라 봐!').count() === 1, m + ' before picking: 레벨을 골라 봐! + the other cards nudge');
  await page.click('[data-level="2"]'); await page.waitForTimeout(300);
  ok(await page.locator('[aria-label="레벨 3 시작"]').count() === 1, m + ' picking level 3 changes the start button');
  ok(await page.locator('.wnudge').count() === 0 && await page.locator('[data-level="2"][aria-pressed="true"]').count() === 1 && await page.locator('text=골랐어!').count() === 1, m + ' only level 3 is marked 골랐어!, cards stop nudging');
  await page.click('[data-level="0"]'); await page.click('[data-start]'); await page.waitForTimeout(1300);
  ok(await page.locator('text=멋지게 써 보자!').count() === 1 && /WritingSubject/.test(page.url()), m + ' start: 멋지게 써 보자! scene first');
  await page.screenshot({ path: `${out}/app-go-${m}.png` });
  await page.waitForTimeout(3000);
  ok(/WritingProblem/.test(page.url()), m + ' start opens the problem');

  // 3. 레벨 1: 0~9 차례로 따라 쓰기. 4번째 문제(3)에서 일부러 길을 벗어남, 5번째(4)는 두 획
  for (let i = 0; i < 10; i++) {
    const d = i;
    ok(await idx(page) === i, `${m} L1 problem ${i + 1}`);
    if (d === 3) {
      const good = await strokePts(page, 0, 0, 0.3);
      const last = good[good.length - 1];
      const far = Array.from({ length: 14 }, (_, k) => [last[0] + k * 10, last[1] - k * 4]);
      await drawPts(page, [...good, ...far]); await page.waitForTimeout(200);
      ok(await phase(page) === 'oops', m + ' leaving the path → oops');
      ok(await page.locator('text=여기서 다시 출발!').count() >= 1, m + ' 펜토 says 여기서 다시 출발!');
      if (m === 'tablet') await page.screenshot({ path: `${out}/app-oops-${m}.png` });
      await page.waitForTimeout(400);
    }
    if (d === 4) {
      await drawPts(page, await strokePts(page, 0)); await page.waitForTimeout(150);
      ok(await cur(page) === 1 && await phase(page) !== 'done', m + ' 4: first stroke done, second stroke next');
      await page.screenshot({ path: `${out}/app-stroke2-${m}.png` });
      await drawPts(page, await strokePts(page, 1)); await page.waitForTimeout(150);
    } else await drawDigit(page);
    await page.waitForTimeout(250);
    ok(await phase(page) === 'done', `${m} digit ${d} written → done`);
    if (d === 2) await page.screenshot({ path: `${out}/app-done-${m}.png` });
    await page.waitForTimeout(2900);
  }
  await page.waitForTimeout(1200);
  ok(/WritingClear/.test(page.url()), m + ' 10 digits → level clear ' + page.url());
  ok(await page.locator('text=통과').count() >= 1, m + ' clear screen title');
  await page.screenshot({ path: `${out}/app-clear-${m}.png` });

  // 4. 도감: 10명 다 만남
  await page.click('text=숫자 친구 도감 보기'); await page.waitForTimeout(1200);
  ok(/WritingBook/.test(page.url()), m + ' clear → book');
  ok(await page.locator('[data-friend="7"][aria-label*="미끄럼이"]').count() === 1, m + ' book shows 미끄럼이 as met');
  await page.click('[data-friend="5"]'); await page.waitForTimeout(400);
  await page.screenshot({ path: `${out}/app-book-${m}.png` });
  await page.click('[data-go]'); await page.waitForTimeout(1200);
  ok(/WritingSubject/.test(page.url()), m + ' book → 입구');
  ok(await page.locator('[aria-label="레벨 2 시작"]').count() === 1, m + ' after clearing level 1 the entrance picks level 2');

  }
  if (part !== '1') {
  // 5. 레벨 3 혼자 쓰기: 막 긋기 → 다시, 바르게 → 딩동댕
  await open(page, 'WritingProblem?l=2&d=8');
  await page.screenshot({ path: `${out}/app-alone-${m}.png` });
  await drawPts(page, await toScreen(page, [[20, 20], [80, 20]])); await page.waitForTimeout(300);
  await drawPts(page, await toScreen(page, [[20, 130], [80, 130]])); await page.waitForTimeout(4000);
  ok(await phase(page) !== 'done', m + ' L3: two lines are not an 8');
  await drawDigit(page); await page.waitForTimeout(250);
  ok(await phase(page) === 'done', m + ' L3: a real 8 → done');

  // 5-2. 쓰다 멈춘 글씨는 그대로 남고, 다시 쓰기를 눌러야 지워짐
  const inks = () => page.evaluate(() => [...document.querySelectorAll('[data-wrbox] > g')].at(-1).childElementCount);
  await open(page, 'WritingProblem?l=2&d=8');
  await drawPts(page, await toScreen(page, [[20, 20], [50, 20]])); await page.waitForTimeout(300);
  ok(await inks() > 0, m + ' L3: a short line stays for a moment');
  await page.waitForTimeout(4900); ok(await inks() > 0, m + ' L3: ...and is not erased by itself');
  await page.click('[data-again]'); await page.waitForTimeout(300); ok(await inks() === 0 && await phase(page) === 'write', m + ' L3: 다시 쓰기 erases it');
  await drawDigit(page); await page.waitForTimeout(250); ok(await phase(page) === 'done', m + ' L3: and 8 can be written again');
  await open(page, 'WritingProblem?l=0&d=1');
  await drawPts(page, await strokePts(page, 0, 0, 0.5)); await page.waitForTimeout(300);
  ok(await inks() > 0, m + ' L1: half a stroke stays for a moment');
  await page.waitForTimeout(4900); ok(await inks() > 0, m + ' L1: ...and is not erased by itself');
  await page.click('[data-again]'); await page.waitForTimeout(300); ok(await inks() === 0, m + ' L1: 다시 쓰기 erases it');
  await drawDigit(page); await page.waitForTimeout(250); ok(await phase(page) === 'done', m + ' L1: and 1 can be written again');

  // 6. 레벨 4 세고 쓰기
  await open(page, 'WritingProblem?l=3&d=5');
  await page.screenshot({ path: `${out}/app-count-${m}.png` });
  await drawDigit(page); await page.waitForTimeout(250);
  ok(await phase(page) === 'done', m + ' L4: writing 5 → done');

  // 7. 레벨 5 두 자리 수: 한 칸씩
  await open(page, 'WritingProblem?l=4&d=14');
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${out}/app-two-${m}.png` });
  ok(await page.evaluate(() => document.querySelector('[data-wrbox]').dataset.digit) === '1', m + ' L5: first box is 1');
  await drawDigit(page); await page.waitForTimeout(300);
  ok(await page.evaluate(() => document.querySelector('[data-wrbox]').dataset.digit) === '4', m + ' L5: then the next box is 4');
  await drawDigit(page); await page.waitForTimeout(250);
  ok(await phase(page) === 'done', m + ' L5: 14 written → done');
  await page.screenshot({ path: `${out}/app-two-done-${m}.png` });

  // 8. 펜 고르기 기억
  await page.waitForTimeout(3000);
  await page.click('[aria-label="무지개 펜"]'); // 한 번만 눌러도 골라짐
  await page.waitForTimeout(500);
  await open(page, 'WritingProblem?l=0&d=1');
  await drawPts(page, await strokePts(page, 0, 0, 0.6)); await page.waitForTimeout(150);
  ok(await page.locator('[data-wrbox] path[stroke="url(#wrb)"]').count() > 0, m + ' the rainbow pen is remembered');
  }
  ok(errs.length === 0, m + ' no page errors ' + errs.join(' | '));
  await page.context().close();
}
await b.close(); console.log(fail ? `${fail} FAIL` : 'ALL PASS');
