// 퍼즐 탑 → 퍼즐 도감: 모은·못 모은·반짝이 조각, 조각 누르기, 없는 조각의 레벨로 가기, 통과 화면에서 열기, 뒤로 가기, 0개·30개
import { chromium } from 'playwright-core';
const out = process.env.SHOT_OUT || 'shots';
const BASE = process.env.BASE || 'http://localhost:5173';
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
let fail = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
const SOME = { '0:0': 0, '0:1': 1, '1:0': 0, '2:3': 0 }; // 단원:레벨 → 반짝이인지. 뒤에 있을수록 최근
const ALL = Object.fromEntries(Array.from({ length: 30 }, (_, i) => [`${Math.floor(i / 5)}:${i % 5}`, i % 7 === 0 ? 1 : 0]));
async function run(m, vp) {
  const page = await (await b.newContext({ viewport: vp, serviceWorkers: 'block' })).newPage();
  const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  const seed = (pieces) => page.evaluate(async (pieces) => {
    const req = indexedDB.open('keyval-store'); await new Promise((r) => (req.onsuccess = r));
    const tx = req.result.transaction('keyval', 'readwrite'), os = tx.objectStore('keyval');
    os.put({ profiles: [{ id: 't', name: '테스트', char: 'eraser', createdAt: 0 }], currentId: 't' }, 'ssukssuk/v1');
    const levels = {}; Object.entries(pieces).forEach(([k, s], i) => (levels['think:' + k] = { clears: 1, best: 9, shiny: !!s, at: i + 1 }));
    os.put({ levels, days: [] }, 'ssukssuk/progress/t'); await new Promise((r) => (tx.oncomplete = r));
  }, pieces);
  const open = async (r) => { await page.goto(BASE + '/#/' + r); await page.reload(); await page.waitForTimeout(1500); };
  const n = (s) => page.locator(s).count();
  const has = async (t) => (await page.evaluate(() => document.querySelector('.dc-root').textContent)).includes(t);
  const shot = (k) => page.screenshot({ path: `${out}/pb-${k}-${m}.png` });
  await page.goto(BASE + '/'); await page.waitForTimeout(800);

  await seed(SOME); await open('SubjectThink'); await shot('tower');
  ok(await has('모은 조각 4 / 30'), m + ' 퍼즐 탑 버튼에 모은 조각 4 / 30');
  const bx = await page.locator('a[aria-label="퍼즐 도감"]').boundingBox();
  ok(bx.height >= (m === 'phone' ? 38 : 60), m + ' 버튼 크기 ' + Math.round(bx.width) + 'x' + Math.round(bx.height));
  await page.click('a[aria-label="퍼즐 도감"]'); await page.waitForTimeout(1400); await shot('some');
  ok(/PuzzleBook/.test(page.url()), m + ' 버튼으로 도감 열림');
  ok(await n('[data-piece="own"]') === 4 && await n('[data-piece="hid"]') === 26, m + ' 모은 4 · 못 모은 26');
  ok(await n('[data-star]') === 1, m + ' 반짝이 별 1개');
  ok(await has('4 / 30 조각') && await has('공간 감각 레벨 4'), m + ' 개수와 가장 최근 조각');
  ok(!(await has('이 레벨 하러 가기')), m + ' 모은 조각에는 레벨 버튼 없음');
  await page.click('[data-pz="0:1"]'); await page.waitForTimeout(200); await shot('shiny');
  ok(await has('패턴 레벨 2') && await has('반짝반짝') && await n('[data-star]') === 2, m + ' 반짝이 조각 카드');
  await page.click('[data-pz="5:4"]'); await page.waitForTimeout(200); await shot('missing');
  ok(await has('시간 알기 레벨 5') && await has('이 레벨을 깨면 만나요'), m + ' 못 모은 조각 카드');
  await page.click('text=이 레벨 하러 가기'); await page.waitForTimeout(1800); await shot('play');
  ok(/ProblemThink/.test(page.url()), m + ' 그 레벨 문제로 감');
  ok(await has('시간 알기') && await has('레벨 5'), m + ' 문제 제목이 시간 알기 레벨 5');

  await open('PuzzleClear?u=1&l=0'); await page.waitForTimeout(1500); await shot('clear');
  await page.click('text=퍼즐 도감 보기'); await page.waitForTimeout(1200);
  ok(/PuzzleBook/.test(page.url()) && await has('비교와 분류 레벨 1'), m + ' 통과 화면 → 도감, 방금 조각이 골라짐');
  await page.click('a[aria-label="그만하고 돌아가기"]'); await page.waitForTimeout(1200);
  ok(/SubjectThink/.test(page.url()), m + ' 뒤로 → 퍼즐 탑');
  await page.click('a[aria-label="퍼즐 도감"]'); await page.waitForTimeout(1200);
  ok(await has('공간 감각 레벨 4'), m + ' 다시 열면 가장 최근 조각');
  await page.click('.go', { force: true }); await page.waitForTimeout(1200);
  ok(/SubjectThink/.test(page.url()), m + ' 퍼즐 탑으로 버튼');

  await seed({}); await open('PuzzleBook'); await shot('zero');
  ok(await n('[data-piece="hid"]') === 30 && await has('0 / 30 조각') && await has('아직 모은 조각이 없어요'), m + ' 0개');
  await seed(ALL); await open('PuzzleBook'); await shot('all');
  ok(await n('[data-piece="own"]') === 30 && await n('[data-piece="hid"]') === 0 && await has('30 / 30 조각'), m + ' 30개');
  ok(errs.length === 0, m + ' 화면 오류 없음 ' + errs.join(' | '));
}
const only = process.env.ONLY || '';
await Promise.all([['tablet', { width: 1180, height: 820 }], ['phone', { width: 844, height: 390 }]].filter(([m]) => !only || only === m).map(([m, vp]) => run(m, vp)));
await b.close(); console.log(fail ? `${fail} FAIL` : 'ALL PASS');
