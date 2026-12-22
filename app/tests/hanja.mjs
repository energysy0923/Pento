// 한자 마을: 홈 → 한자 마을 지도 → 연못 → 한자 하나 ①변신 ②이름 ③찾기 ④쓰기(획 따라가기, 길 벗어남 → 다시, 두 번 쓰기) → 도장 쾅 → 도장첩
// → 하루 2자 → 만두 가게(낱말·합체, 틀리면 다시) → 다음 날 복습 → 숫자(연꽃)·요일(달력) 문제 → 홈 메모
import { chromium } from 'playwright-core';
const out = process.env.SHOT_OUT || 'C:/Users/JH/AppData/Local/Temp/claude/s/155249710016/scratchpad/hanja';
const BASE = process.env.BASE || 'http://localhost:5173';
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
let fail = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
const only = process.env.ONLY || '';
const day = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

async function seed(page, prog) {
  await page.goto(BASE + '/'); await page.waitForTimeout(700);
  await page.evaluate(async (prog) => { const req = indexedDB.open('keyval-store'); await new Promise((r) => (req.onsuccess = r)); const tx = req.result.transaction('keyval', 'readwrite'); const os = tx.objectStore('keyval'); os.put({ profiles: [{ id: 't', name: '테스트', char: 'glue', createdAt: 0 }], currentId: 't' }, 'ssukssuk/v1'); os.put(prog, 'ssukssuk/progress/t'); await new Promise((r) => (tx.oncomplete = r)); }, prog);
}
const saved = (page) => page.evaluate(async () => { const req = indexedDB.open('keyval-store'); await new Promise((r) => (req.onsuccess = r)); const tx = req.result.transaction('keyval'); const g = tx.objectStore('keyval').get('ssukssuk/progress/t'); await new Promise((r) => (g.onsuccess = r)); return g.result; });
const open = async (page, route) => { await page.goto(BASE + '/#/' + route); await page.reload(); await page.waitForTimeout(1600); };
const ds = (page) => page.evaluate(() => ({ ...document.querySelector('.hjr')?.dataset }));
const hit = (page, id) => page.locator(`[data-hit="${id}"]`).click();
const route = (page) => decodeURIComponent(page.url().split('#/')[1] || '').split('?')[0];

/** 획 k를 화면 좌표 점으로 */
const strokePts = (page, k) => page.evaluate((k) => {
  const g = document.querySelector('[data-wrbox]'); const S = JSON.parse(g.dataset.strokes);
  const svg = g.ownerSVGElement, m = g.getScreenCTM();
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', S[k]); g.appendChild(p);
  const L = p.getTotalLength(), o = [];
  for (let s = 0; s <= L + 0.01; s += 2) { const q = p.getPointAtLength(Math.min(L, s)); const pt = svg.createSVGPoint(); pt.x = q.x; pt.y = q.y; const r = pt.matrixTransform(m); o.push([r.x, r.y]); }
  p.remove(); return o;
}, k);
const toScreen = (page, pts) => page.evaluate((pts) => { const g = document.querySelector('[data-wrbox]'); const svg = g.ownerSVGElement, m = g.getScreenCTM(); return pts.map(([x, y]) => { const pt = svg.createSVGPoint(); pt.x = x; pt.y = y; const r = pt.matrixTransform(m); return [r.x, r.y]; }); }, pts);
async function drawPts(page, pts) {
  await page.mouse.move(pts[0][0], pts[0][1]); await page.mouse.down();
  for (const [x, y] of pts.slice(1)) await page.mouse.move(x, y);
  await page.mouse.up();
}
async function writeAll(page) {
  const n = await page.evaluate(() => JSON.parse(document.querySelector('[data-wrbox]').dataset.strokes).length);
  for (let k = 0; k < n; k++) { await drawPts(page, await strokePts(page, k)); await page.waitForTimeout(150); }
  return n;
}
/** 쓰기는 두 번: 다 쓰면 "한 번 더 써 볼까?" → 깨끗한 칸에서 한 번 더 */
async function writeTwice(page) {
  await writeAll(page); await page.waitForTimeout(300);
  const a = (await ds(page)).phase;
  await page.waitForFunction(() => { const d = document.querySelector('.hjr')?.dataset; return d?.phase === 'write' && d?.round === '1'; }, null, { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(200);
  await writeAll(page);
  return a;
}

for (const [m, vp] of [['tablet', { width: 1180, height: 820 }], ['phone', { width: 844, height: 390 }]]) {
  if (only && only !== m) continue;
  const page = await (await b.newContext({ viewport: vp, serviceWorkers: 'block' })).newPage();
  const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  await seed(page, { levels: {}, days: [] });

  // 1. 홈에서 한자 → 출발 → 한자 마을 지도 (곧 만나요 없이)
  if (m === 'tablet') {
    await open(page, 'Home');
    await page.locator('.subj').nth(3).click(); await page.waitForTimeout(400);
    ok((await page.textContent('body')).includes('한자 마을'), m + ' home: 한자 picked');
    await page.locator('.go').first().click();
    await page.waitForTimeout(21500);
    ok(route(page) === 'HanjaVillage', m + ' home trip goes to the 한자 마을 map: ' + route(page));
    ok(await page.locator('.soon').count() === 0, m + ' no 곧 만나요 card');
  } else await open(page, 'HanjaVillage');
  ok(await page.locator('.vhome').count() === 1, m + ' map has a home button');
  await page.screenshot({ path: `${out}/t-${m}-village.png` });
  await page.getByLabel('첫째 장소로 가기').click({ force: true });
  await page.waitForTimeout(3500);
  ok(route(page) === 'HanjaVillage' && await page.locator('.go-a').count() === 1, m + ' map: friends get off the boat and walk to the pond');
  await page.waitForTimeout(4200);
  ok(route(page) === 'HanjaPond', m + ' pond on the map opens 한자 연못: ' + route(page));

  // 2. 연못: 오늘의 한자 日
  let d = await ds(page);
  ok(d.next === '日' && d.sel === '日' && d.limit === '0', m + ' pond: today = 日 (picked) ' + JSON.stringify(d));
  await hit(page, 'go'); await page.waitForTimeout(1500);
  d = await ds(page);
  ok(route(page) === 'HanjaLesson' && d.step === '0' && d.ch === '日', m + ' ① 변신 ' + JSON.stringify(d));
  await hit(page, 'again'); await page.waitForTimeout(300);
  await hit(page, 'next'); await page.waitForTimeout(600);
  ok((await ds(page)).step === '1', m + ' ② 이름');
  await hit(page, 'mean'); await hit(page, 'sound'); await page.waitForTimeout(300);
  await page.screenshot({ path: `${out}/t-${m}-name.png` });
  await hit(page, 'next'); await page.waitForTimeout(600);
  d = await ds(page);
  ok(d.step === '2' && d.wn === '3' && d.wseen === '0', m + ' ③ 낱말 친구 ' + JSON.stringify(d));
  // 3장 다 눌러 봐야 다음
  await hit(page, 'next'); await page.waitForTimeout(300);
  ok((await ds(page)).step === '2', m + ' 낱말: next locked before all seen');
  await hit(page, 'w0'); await page.waitForTimeout(250); await hit(page, 'w0'); await page.waitForTimeout(250);
  d = await ds(page); ok(d.wseen === '1' && d.wcur === '0', m + ' 낱말: card 1 seen');
  await hit(page, 'w1'); await page.waitForTimeout(250);
  await hit(page, 'next'); await page.waitForTimeout(300);
  ok((await ds(page)).step === '2', m + ' 낱말: still locked at 2/3');
  await hit(page, 'w2'); await page.waitForTimeout(400);
  ok((await ds(page)).wseen === '3', m + ' 낱말: 3/3');
  await page.screenshot({ path: `${out}/t-${m}-words.png` });
  await hit(page, 'next'); await page.waitForTimeout(600);
  d = await ds(page);
  ok(d.step === '3' && d.kind === 'find', m + ' ④ 찾기');
  // 틀린 자리 먼저: 흔들리고 그대로 (답을 알려 주지 않음)
  const spots = [...d.spots];
  const bad = spots.findIndex((c) => c !== '日');
  await hit(page, 's' + bad); await page.waitForTimeout(400);
  d = await ds(page);
  ok(d.wrong === String(bad) && d.found === '0' && d.step === '3', m + ' wrong spot: shakes, nothing revealed');
  await page.screenshot({ path: `${out}/t-${m}-find-wrong.png` });
  for (const [i, c] of spots.entries()) if (c === '日') { await hit(page, 's' + i); await page.waitForTimeout(250); }
  ok((await ds(page)).found === '3', m + ' all 3 found');
  await page.waitForTimeout(1900);
  d = await ds(page);
  ok(d.step === '4', m + ' ⑤ 쓰기');
  // 길에서 벗어남 → 그 획만 지우고 다시
  const off = await toScreen(page, [[30, 14], [30, 24], [45, 30], [60, 34], [80, 36]]);
  await drawPts(page, off); await page.waitForTimeout(200);
  ok((await ds(page)).phase === 'oops', m + ' off the path → oops');
  await page.screenshot({ path: `${out}/t-${m}-write-oops.png` });
  await page.waitForTimeout(1800);
  // 두 번째 획을 먼저 그으면 시작이 안 됨 (순서대로)
  await drawPts(page, await strokePts(page, 1)); await page.waitForTimeout(200);
  ok(await page.evaluate(() => document.querySelector('[data-wrbox]').dataset.cur) === '0', m + ' stroke 2 first does not count (order)');
  await drawPts(page, await strokePts(page, 0)); await page.waitForTimeout(200);
  ok(await page.evaluate(() => document.querySelector('[data-wrbox]').dataset.cur) === '1', m + ' stroke 1 done');
  await page.screenshot({ path: `${out}/t-${m}-write.png` });
  for (let k = 1; k < 4; k++) { await drawPts(page, await strokePts(page, k)); await page.waitForTimeout(150); }
  d = await ds(page);
  ok(d.phase === 'again' && d.round === '0', m + ' 日 written once → 한 번 더 ' + JSON.stringify(d));
  await page.screenshot({ path: `${out}/t-${m}-write-again.png` });
  await page.waitForTimeout(1300);
  ok(route(page) === 'HanjaLesson', m + ' no stamp after the first time');
  await page.waitForTimeout(700);
  d = await ds(page);
  ok(d.phase === 'write' && d.round === '1' && await page.evaluate(() => document.querySelector('[data-wrbox]').dataset.cur) === '0', m + ' second time: clean paper ' + JSON.stringify(d));
  await writeAll(page); await page.waitForTimeout(200);
  ok((await ds(page)).phase === 'done', m + ' 日 written twice');
  await page.waitForTimeout(2400);
  ok(route(page) === 'HanjaStamp', m + ' stamp screen: ' + route(page));
  d = await ds(page);
  ok(d.ch === '日' && d.fresh === '1', m + ' 쾅! 日 (first time)');
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${out}/t-${m}-stamp.png` });
  let sv = await saved(page);
  ok(!!sv.hanja?.learned?.日, m + ' 日 saved');
  await hit(page, 'book'); await page.waitForTimeout(1200);
  d = await ds(page);
  ok(route(page) === 'HanjaStampBook' && d.have === '1' && d.tab === '0', m + ' 도장첩: 1 stamp ' + JSON.stringify(d));
  await hit(page, 't1'); await page.waitForTimeout(300);
  ok((await ds(page)).tab === '1', m + ' 도장첩 tab');
  await page.screenshot({ path: `${out}/t-${m}-book.png` });
  await hit(page, 'close'); await page.waitForTimeout(1200);
  ok(route(page) === 'HanjaPond' && (await ds(page)).next === '月', m + ' back to pond: next 月');

  // 3. 두 번째 한자 月 (쓰기만) → 하루 2자
  await open(page, 'HanjaLesson?c=月&s=4&u=0');
  await writeTwice(page); await page.waitForTimeout(2600);
  ok(route(page) === 'HanjaStamp', m + ' 月 → stamp');
  await hit(page, 'go'); await page.waitForTimeout(1200);
  d = await ds(page);
  ok(route(page) === 'HanjaPond' && d.limit === '0' && d.next === '山', m + ' no daily limit: next 山 ' + JSON.stringify(d));
  await hit(page, 'go'); await page.waitForTimeout(1200);
  ok(route(page) === 'HanjaLesson' && (await ds(page)).ch === '山', m + ' third new hanja opens');
  await open(page, 'HanjaPond'); await page.waitForTimeout(800);
  await hit(page, 'k0'); await page.waitForTimeout(800);
  d = await ds(page);
  ok(route(page) === 'HanjaPond' && d.sel === '日', m + ' tapping 日 only picks it (no start) ' + JSON.stringify(d));
  await hit(page, 'go'); await page.waitForTimeout(1200);
  ok(route(page) === 'HanjaLesson' && (await ds(page)).ch === '日', m + ' learned 日 can be practised again (출발)');

  // 4. 만두 가게
  await open(page, 'HanjaShop');
  d = await ds(page);
  ok(d.word === '1' && d.merge === '1', m + ' shop open: 낱말 + 합체(日+月) ' + JSON.stringify(d));
  await page.screenshot({ path: `${out}/t-${m}-shop.png` });
  await hit(page, 'm0'); await hit(page, 'go'); await page.waitForTimeout(1400);
  ok(route(page) === 'HanjaWord', m + ' 낱말 만두');
  for (let i = 0; i < 5; i++) {
    d = await ds(page);
    const ans = +d.ans, w = (ans + 1) % 4;
    if (i === 0) {
      await hit(page, 'c' + w); await page.waitForTimeout(300);
      const d2 = await ds(page);
      ok(d2.wrong === String(w) && d2.right === '-1' && d2.idx === '0', m + ' word: wrong → try again');
      await page.screenshot({ path: `${out}/t-${m}-word-wrong.png` });
    }
    await hit(page, 'c' + ans); await page.waitForTimeout(1900);
  }
  ok((await ds(page)).over === '1', m + ' 낱말 만두 all made');
  await page.screenshot({ path: `${out}/t-${m}-word-done.png` });
  await hit(page, 'go'); await page.waitForTimeout(1200);
  await hit(page, 'm1'); await hit(page, 'go'); await page.waitForTimeout(1400);
  d = await ds(page);
  ok(route(page) === 'HanjaMerge' && d.n === '1', m + ' 합체 만두: 1 open (日+月)');
  await hit(page, 'c' + ((+d.ans + 2) % 4)); await page.waitForTimeout(300);
  ok((await ds(page)).right === '-1', m + ' merge wrong: not revealed');
  await hit(page, 'c' + d.ans); await page.waitForTimeout(500);
  await page.screenshot({ path: `${out}/t-${m}-merge.png` });
  await page.waitForTimeout(1600);
  ok((await ds(page)).over === '1', m + ' 明 made');

  // 5. 다음 날: 어제 배운 한자 복습
  await seed(page, { levels: {}, days: [], hanja: { learned: { 日: { day: day(1), at: 1, n: 1 }, 月: { day: day(1), at: 2, n: 1 } } } });
  await open(page, 'HanjaPond'); await page.waitForTimeout(800);
  ok(route(page) === 'HanjaReview', m + ' next day: review first ' + route(page));
  await page.screenshot({ path: `${out}/t-${m}-review.png` });
  d = await ds(page);
  ok(d.n === '2', m + ' review 2 friends ' + JSON.stringify(d));
  for (let i = 0; i < +d.n; i++) {
    const e = await ds(page);
    if (i === 0) { await hit(page, 'c' + ((+e.ans + 1) % 4)); await page.waitForTimeout(300); ok((await ds(page)).right === '-1', m + ' review wrong: try again'); }
    await hit(page, 'c' + e.ans); await page.waitForTimeout(1900);
  }
  await page.waitForTimeout(600);
  ok(route(page) === 'HanjaPond' && (await ds(page)).next === '山', m + ' review done → pond (today: 山)');
  sv = await saved(page);
  ok(sv.hanja.reviewDay === day(0), m + ' review day saved');
  await page.reload(); await page.waitForTimeout(1600);
  ok(route(page) === 'HanjaPond', m + ' no second review today');

  // 6. 숫자(연꽃) / 요일(달력)
  await open(page, 'HanjaLesson?c=三&s=3&u=1');
  d = await ds(page);
  ok(d.kind === 'count', m + ' 三: lotus count');
  await hit(page, 'c' + ((+d.ans + 1) % 4)); await page.waitForTimeout(300);
  ok((await ds(page)).step === '3' && (await ds(page)).right === '-1', m + ' count wrong: stays');
  await hit(page, 'c' + d.ans); await page.waitForTimeout(1900);
  ok((await ds(page)).step === '4', m + ' count right → 쓰기');
  await open(page, 'HanjaLesson?c=金&s=3&u=4');
  d = await ds(page);
  ok(d.kind === 'week', m + ' 金: calendar');
  await hit(page, 'c' + ((+d.ans + 1) % 4)); await page.waitForTimeout(300);
  ok((await ds(page)).right === '-1', m + ' week wrong: stays');
  await hit(page, 'c' + d.ans); await page.waitForTimeout(1900);
  ok((await ds(page)).step === '4', m + ' week right → 쓰기');
  ok(await writeTwice(page) === 'again', m + ' 金 once → 한 번 더'); await page.waitForTimeout(300);
  ok((await ds(page)).phase === 'done', m + ' 金 (8획) written twice');

  // 7. 홈 메모: 지난번엔 金(쇠 금)까지
  if (m === 'tablet') {
    await page.waitForTimeout(2500);
    await open(page, 'Home');
    await page.locator('.subj').nth(3).click(); await page.waitForTimeout(500);
    const txt = await page.textContent('body');
    ok(txt.includes('金(쇠 금)'), m + ' home memo: 지난번엔 金(쇠 금)까지');
  }
  ok(!errs.length, m + ' no page errors ' + errs.join(' | '));
}
await b.close();
console.log(fail ? `${fail} FAILED` : 'ALL PASS');
process.exit(fail ? 1 : 0);
