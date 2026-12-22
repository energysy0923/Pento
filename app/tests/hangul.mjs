// 한글 마을: 홈 → 한글 마을 지도 → 낱말 우체국(준비 운동: 시작·자동·한 장씩·밀기·다시 자동 → 확인 4문제 → 낱말 맞추기 5문제 → 우표 모음첩)
// → 글자 텃밭(ㄱ ①변신 ②이름 ③찾기 ④쓰기 두 번 → 열매 바구니) → 가나다라(씨앗+물) → 홈 메모. 틀리면 흔들기만 (답은 안 알려 줌)
import { chromium } from 'playwright-core';
const out = process.env.SHOT_OUT || 'C:/Users/JH/AppData/Local/Temp/claude/s/155249710016/scratchpad/hg';
const BASE = process.env.BASE || 'http://localhost:5173';
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
let fail = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
const only = process.env.ONLY || '';

async function seed(page, prog) {
  await page.goto(BASE + '/'); await page.waitForTimeout(700);
  await page.evaluate(async (prog) => { const req = indexedDB.open('keyval-store'); await new Promise((r) => (req.onsuccess = r)); const tx = req.result.transaction('keyval', 'readwrite'); const os = tx.objectStore('keyval'); os.put({ profiles: [{ id: 't', name: '테스트', char: 'scissors', createdAt: 0 }], currentId: 't' }, 'ssukssuk/v1'); os.put(prog, 'ssukssuk/progress/t'); await new Promise((r) => (tx.oncomplete = r)); }, prog);
}
const saved = (page) => page.evaluate(async () => { const req = indexedDB.open('keyval-store'); await new Promise((r) => (req.onsuccess = r)); const tx = req.result.transaction('keyval'); const g = tx.objectStore('keyval').get('ssukssuk/progress/t'); await new Promise((r) => (g.onsuccess = r)); return g.result; });
const open = async (page, route) => { await page.goto(BASE + '/#/' + route); await page.reload(); await page.waitForTimeout(1600); };
const ds = (page) => page.evaluate(() => ({ ...document.querySelector('.hgr')?.dataset }));
const hit = (page, id) => page.locator(`[data-hit="${id}"]`).click();
const route = (page) => decodeURIComponent(page.url().split('#/')[1] || '').split('?')[0];
const waitRoute = (page, r, ms = 15000) => page.waitForFunction((r) => decodeURIComponent(location.hash.slice(2)).split('?')[0] === r && document.querySelector('.hgr, .dc-root'), r, { timeout: ms }).then(() => page.waitForTimeout(700)).catch(() => {});

const strokePts = (page, k) => page.evaluate((k) => {
  const g = document.querySelector('[data-wrbox]'); const S = JSON.parse(g.dataset.strokes);
  const svg = g.ownerSVGElement, m = g.getScreenCTM();
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', S[k]); g.appendChild(p);
  const L = p.getTotalLength(), o = [];
  for (let s = 0; s <= L + 0.01; s += 2) { const q = p.getPointAtLength(Math.min(L, s)); const pt = svg.createSVGPoint(); pt.x = q.x; pt.y = q.y; const r = pt.matrixTransform(m); o.push([r.x, r.y]); }
  p.remove(); return o;
}, k);
const toScreen = (page, pts) => page.evaluate((pts) => { const g = document.querySelector('[data-wrbox]'); const svg = g.ownerSVGElement, m = g.getScreenCTM(); return pts.map(([x, y]) => { const pt = svg.createSVGPoint(); pt.x = x; pt.y = y; const r = pt.matrixTransform(m); return [r.x, r.y]; }); }, pts);
async function drawPts(page, pts) { await page.mouse.move(pts[0][0], pts[0][1]); await page.mouse.down(); for (const [x, y] of pts.slice(1)) await page.mouse.move(x, y); await page.mouse.up(); }
async function writeAll(page) {
  const n = await page.evaluate(() => JSON.parse(document.querySelector('[data-wrbox]').dataset.strokes).length);
  for (let k = 0; k < n; k++) { await drawPts(page, await strokePts(page, k)); await page.waitForTimeout(150); }
}
/** 고르기 문제 n개: 첫 문제는 틀린 것 먼저 (흔들고 그대로) */
async function quiz(page, m, name, n) {
  for (let i = 0; i < n; i++) {
    let d = await ds(page);
    ok(d.n === String(i), `${m} ${name} ${i + 1}/${n}`);
    const ans = +d.ans;
    if (i === 0) {
      const w = (ans + 1) % 4;
      await hit(page, 'c' + w); await page.waitForTimeout(350);
      d = await ds(page);
      ok(d.wrong === String(w) && d.right === '-1' && await page.locator('[data-hit="next"]').count() === 0, `${m} ${name}: wrong → shakes, no answer, no next`);
      await page.screenshot({ path: `${out}/f-${m}-${name}-wrong.png` });
    }
    await hit(page, 'c' + ans); await page.waitForTimeout(350);
    ok((await ds(page)).right === String(ans), `${m} ${name}: right`);
    if (i === 0) await page.screenshot({ path: `${out}/f-${m}-${name}-right.png` });
    await hit(page, 'next'); await page.waitForTimeout(700);
  }
}

for (const [m, vp] of [['tablet', { width: 1180, height: 820 }], ['phone', { width: 844, height: 390 }]]) {
  if (only && only !== m) continue;
  const page = await (await b.newContext({ viewport: vp, serviceWorkers: 'block' })).newPage();
  const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  await seed(page, { levels: {}, days: [] });

  // 1. 홈에서 한글 → 출발 → 한글 마을 지도
  await open(page, 'Home');
  const subs = await page.locator('.subj').allTextContents();
  const ki = subs.findIndex((t) => t.includes('한글'));
  await page.locator('.subj').nth(ki).click(); await page.waitForTimeout(400);
  await page.locator('.go').first().click();
  await waitRoute(page, 'HangulVillage', 30000);
  ok(route(page) === 'HangulVillage', m + ' home trip goes to the 한글 마을 map: ' + route(page));
  ok(await page.locator('.soon').count() === 0, m + ' no 곧 만나요 card');
  await page.waitForTimeout(2500);
  await page.screenshot({ path: `${out}/f-${m}-village.png` });

  // 2. 우체국 (오른쪽)
  await page.getByLabel('둘째 장소로 가기').click({ force: true });
  await waitRoute(page, 'HangulPost');
  let d = await ds(page);
  ok(route(page) === 'HangulPost' && d.warm === '0', m + ' 우체국 opens from the map ' + JSON.stringify(d));
  await page.screenshot({ path: `${out}/f-${m}-post.png` });
  await hit(page, 'warm'); await waitRoute(page, 'HangulWarmup');
  d = await ds(page);
  ok(d.phase === 'start' && d.n === '8' && d.news === '3', m + ' 준비 운동: first card + 시작 ' + JSON.stringify(d));
  await hit(page, 'start'); await page.waitForTimeout(300);
  ok((await ds(page)).phase === 'auto', m + ' 시작 → auto');
  await page.waitForTimeout(5200);
  d = await ds(page);
  ok(d.phase === 'auto' && +d.i >= 2, m + ' auto: cards move on by themselves (i=' + d.i + ')');
  await page.screenshot({ path: `${out}/f-${m}-warm-auto.png` });
  await hit(page, 'card'); await page.waitForTimeout(300);
  const i0 = +(await ds(page)).i;
  ok((await ds(page)).phase === 'manual', m + ' tap → 한 장씩');
  await page.waitForTimeout(1500);
  ok(+(await ds(page)).i === i0, m + ' manual: no auto move');
  await hit(page, 'next'); await page.waitForTimeout(300);
  ok(+(await ds(page)).i === i0 + 1, m + ' manual: next');
  await hit(page, 'prev'); await page.waitForTimeout(300);
  ok(+(await ds(page)).i === i0, m + ' manual: prev');
  const W = vp.width, H = vp.height;
  await page.mouse.move(W * 0.7, H * 0.55); await page.mouse.down(); await page.mouse.move(W * 0.5, H * 0.55, { steps: 5 }); await page.mouse.move(W * 0.3, H * 0.56, { steps: 5 }); await page.mouse.up(); await page.waitForTimeout(300);
  ok(+(await ds(page)).i === i0 + 1, m + ' manual: swipe left → next');
  await page.screenshot({ path: `${out}/f-${m}-warm-manual.png` });
  await hit(page, 'auto'); await page.waitForTimeout(300);
  ok((await ds(page)).phase === 'auto', m + ' 다시 자동');
  await page.waitForFunction(() => document.querySelector('.hgr')?.dataset.phase === 'end', null, { timeout: 20000 }).catch(() => {});
  ok((await ds(page)).phase === 'end', m + ' 끝: 한 번 더 / 확인');
  await page.screenshot({ path: `${out}/f-${m}-warm-end.png` });
  let sv = await saved(page);
  ok(Object.keys(sv.hangul?.seen || {}).length === 8 && !!sv.hangul?.warmDay, m + ' seen words saved');
  await hit(page, 'again'); await page.waitForTimeout(300);
  d = await ds(page); ok(d.phase === 'auto' && d.i === '0', m + ' 한 번 더 볼까 → from the start');
  await hit(page, 'pause'); await page.waitForTimeout(200);
  for (let k = 0; k < 8; k++) { await hit(page, 'next'); await page.waitForTimeout(120); }
  ok((await ds(page)).phase === 'end', m + ' manual to the end');
  await hit(page, 'check'); await waitRoute(page, 'HangulWarmupCheck');
  ok(route(page) === 'HangulWarmupCheck', m + ' 확인하러 가자');
  await quiz(page, m, 'check', 4);
  await waitRoute(page, 'HangulWordFill');
  ok(route(page) === 'HangulWordFill', m + ' → 낱말 맞추기');
  await quiz(page, m, 'fill', 5);
  await waitRoute(page, 'HangulStampBook');
  d = await ds(page);
  ok(route(page) === 'HangulStampBook' && d.have === '5' && d.fresh === '5', m + ' 우표 5장 ' + JSON.stringify(d));
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${out}/f-${m}-stamps.png` });
  await hit(page, 't1'); await page.waitForTimeout(300);
  ok((await ds(page)).tab === '1', m + ' 모음첩 tab');
  await hit(page, 'more'); await waitRoute(page, 'HangulPost');
  ok(route(page) === 'HangulPost' && (await ds(page)).warm === '1' && (await ds(page)).stamps === '5', m + ' back to 우체국: 준비 운동 done today');
  await hit(page, 'close'); await waitRoute(page, 'HangulVillage');

  // 3. 텃밭 (왼쪽)
  await page.waitForTimeout(1500);
  await page.getByLabel('첫째 장소로 가기').click({ force: true });
  await waitRoute(page, 'HangulGarden');
  d = await ds(page);
  ok(route(page) === 'HangulGarden' && d.today === 'ㄱ' && d.pick === 'ㄱ' && d.syl === '0', m + ' 텃밭: today ㄱ ' + JSON.stringify(d));
  await hit(page, 'f2'); await page.waitForTimeout(300);
  ok((await ds(page)).sel === '0', m + ' 가나다라 밭 locked before a 자음');
  await page.screenshot({ path: `${out}/f-${m}-garden.png` });
  await hit(page, 'go'); await waitRoute(page, 'HangulLesson');
  d = await ds(page);
  ok(d.step === '0' && d.ch === 'ㄱ', m + ' ① 변신');
  await page.waitForTimeout(6800); await page.screenshot({ path: `${out}/f-${m}-morph.png` });
  await hit(page, 'again'); await hit(page, 'next'); await page.waitForTimeout(500);
  ok((await ds(page)).step === '1', m + ' ② 이름');
  await hit(page, 'name'); await hit(page, 'sound'); await hit(page, 'w0'); await page.waitForTimeout(300);
  await page.screenshot({ path: `${out}/f-${m}-name.png` });
  await hit(page, 'next'); await page.waitForTimeout(500);
  d = await ds(page);
  ok(d.step === '2' && await page.locator('[data-hit="next"]').count() === 0, m + ' ③ 찾기 (next hidden until all found) ' + JSON.stringify(d));
  const cards = d.cards.split(','), has = (w) => [...w].some((s) => Math.floor((s.charCodeAt(0) - 0xac00) / 588) === 0);
  const bad = cards.findIndex((w) => !has(w));
  await hit(page, 's' + bad); await page.waitForTimeout(350);
  d = await ds(page);
  ok(d.wrong === String(bad) && d.found === '0', m + ' 찾기 wrong: shakes, nothing revealed');
  await page.screenshot({ path: `${out}/f-${m}-find-wrong.png` });
  for (const [i, w] of cards.entries()) if (has(w)) { await hit(page, 's' + i); await page.waitForTimeout(200); }
  d = await ds(page);
  ok(d.found === d.total, m + ' 찾기: all found ' + d.found);
  await page.screenshot({ path: `${out}/f-${m}-find.png` });
  await hit(page, 'next'); await page.waitForTimeout(600);
  ok((await ds(page)).step === '3', m + ' ④ 쓰기');
  await drawPts(page, await toScreen(page, [[24, 24], [24, 50], [40, 70], [60, 84]])); await page.waitForTimeout(200);
  ok((await ds(page)).phase === 'oops', m + ' off the path → oops');
  await page.screenshot({ path: `${out}/f-${m}-write-oops.png` });
  await page.waitForTimeout(1800);
  await writeAll(page); await page.waitForTimeout(200);
  ok((await ds(page)).phase === 'again', m + ' ㄱ once → 한 번 더');
  await page.waitForFunction(() => { const x = document.querySelector('.hgr')?.dataset; return x?.phase === 'write' && x?.round === '1'; }, null, { timeout: 8000 }).catch(() => {});
  await writeAll(page); await page.waitForTimeout(200);
  ok((await ds(page)).phase === 'done', m + ' ㄱ written twice');
  await page.screenshot({ path: `${out}/f-${m}-write-done.png` });
  await waitRoute(page, 'HangulBasket');
  d = await ds(page);
  ok(route(page) === 'HangulBasket' && d.fresh === 'ㄱ' && d.n === '1', m + ' 열매 바구니: ㄱ 쏙 ' + JSON.stringify(d));
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${out}/f-${m}-basket.png` });
  sv = await saved(page);
  ok(!!sv.hangul?.cons?.ㄱ, m + ' ㄱ saved');
  await hit(page, 'more'); await waitRoute(page, 'HangulGarden');
  d = await ds(page);
  ok(d.today === 'ㄴ' && d.learned === '1' && d.syl === '1', m + ' 텃밭: next ㄴ, 가나다라 open ' + JSON.stringify(d));

  // 4. 가나다라
  await hit(page, 'f2'); await page.waitForTimeout(300);
  ok((await ds(page)).sel === '2', m + ' 가나다라 밭 picked');
  await page.screenshot({ path: `${out}/f-${m}-garden-syl.png` });
  await hit(page, 'go'); await waitRoute(page, 'HangulCombine');
  ok(route(page) === 'HangulCombine' && (await ds(page)).cons === 'ㄱ', m + ' 가나다라: ㄱ 씨앗');
  await quiz(page, m, 'combine', 4);
  await waitRoute(page, 'HangulBasket');
  sv = await saved(page);
  ok(route(page) === 'HangulBasket' && !!sv.hangul?.syl?.가, m + ' 가 harvested, basket');
  await hit(page, 'close'); await waitRoute(page, 'HangulGarden');
  await hit(page, 'close'); await waitRoute(page, 'HangulVillage');
  ok(route(page) === 'HangulVillage', m + ' garden → village');

  // 5. 홈 메모
  await open(page, 'Home');
  await page.locator('.subj').nth(ki).click(); await page.waitForTimeout(500);
  ok((await page.textContent('body')).includes('자음 ㄱ'), m + ' home memo: 자음 ㄱ');
  ok(errs.length === 0, m + ' no page errors ' + errs.slice(0, 2).join(' | '));
  await page.context().close();
}
await b.close();
console.log(fail ? `${fail} FAILED` : 'ALL PASS');
process.exit(fail ? 1 : 0);
