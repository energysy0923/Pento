// 숫자 마을 녹음 목소리(voice/num.ts): 장면마다 어떤 녹음 파일이 나오는지 기록하고 화면 대사와 맞는지 확인
//   node tests/numvoice.mjs            (pad, 고른 친구 펜토)
//   CHAR=eraser node tests/numvoice.mjs (지우니 목소리)
//   CHAR=ruler node tests/numvoice.mjs  (재미: 녹음이 아직 없으니 해설 줄만 펜토 목소리로 나와야 함)
import fs from 'node:fs';
import { chromium } from 'playwright-core';
const BASE = process.env.BASE || 'http://localhost:5173';
const CHAR = process.env.CHAR || 'pento';
const SIZE = process.env.PHONE ? { width: 844, height: 390 } : { width: 1180, height: 820 };

// 대사 → 기대 파일 (voice/numLines.ts를 그대로 읽음)
const src = fs.readFileSync(new URL('../src/voice/numLines.ts', import.meta.url), 'utf8');
const LINES = Object.fromEntries([...src.matchAll(/^\s+"([^"]+)": '([fnd]\d+)',/gm)].map((m) => [m[1], m[2]]));
const HAS = [...src.matchAll(/^  (\w+): "all",/gm)].map((m) => m[1]); // 녹음이 다 있는 친구
const NARR = src.match(/NUM_NARRATOR = '(\w+)'/)[1];
const key = (s) => s.normalize('NFC').replace(/[^0-9A-Za-z가-힣ㄱ-ㅎㅏ-ㅣ]/g, '');
const fileOf = (t) => { const c = LINES[key(t)]; if (!c) return 'NO-LINE:' + t; if (HAS.includes(CHAR)) return `voice/num/${CHAR}-${c}.mp3`; return c[0] !== 'f' ? `voice/num/${NARR}-${c}.mp3` : null; };

const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
const ctx = await b.newContext({ viewport: SIZE, serviceWorkers: 'block' });
await ctx.addInitScript(() => {
  Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false }); // 소리 켜기
  sessionStorage.setItem('pento-recover', String(Date.now())); // 소리를 켜도 테스트 프로필을 지우지 않게 (App.tsx '처음부터' 건너뜀)
  window.__played = [];
  const ab2url = new WeakMap(), buf2url = new WeakMap();
  const f0 = window.fetch;
  window.fetch = async (u, ...a) => { const r = await f0(u, ...a); const ab = r.arrayBuffer.bind(r); r.arrayBuffer = async () => { const x = await ab(); ab2url.set(x, String(u)); return x; }; return r; };
  const dec = BaseAudioContext.prototype.decodeAudioData;
  BaseAudioContext.prototype.decodeAudioData = function (a, ok, no) { const u = ab2url.get(a); return dec.call(this, a, (bf) => { if (u) buf2url.set(bf, u); ok?.(bf); }, no); };
  const st = AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start = function (...a) { window.__played.push(buf2url.get(this.buffer) || '?'); return st.apply(this, a); };
});
const page = await ctx.newPage();
const errs = []; page.on('pageerror', (e) => errs.push(e.message));
await page.goto(BASE + '/'); await page.waitForTimeout(800);
await page.evaluate(async (ch) => {
  const req = indexedDB.open('keyval-store'); await new Promise((r) => (req.onsuccess = r));
  const tx = req.result.transaction('keyval', 'readwrite'); const os = tx.objectStore('keyval');
  os.put({ profiles: [{ id: 't', name: '테스트', char: ch, createdAt: 0 }], currentId: 't' }, 'ssukssuk/v1');
  os.put({ levels: { 'op:0:0': { clears: 1, best: 10, at: 1 }, 'op:0:4': { clears: 1, best: 9, at: 1 } }, days: [], met: { 2: 0, 7: 1 } }, 'ssukssuk/progress/t');
  await new Promise((r) => (tx.oncomplete = r));
}, CHAR);

let fail = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
const take = async () => { const p = await page.evaluate(() => { const x = window.__played; window.__played = []; return x; }); return p.filter((u) => u.includes('voice/num/')).map((u) => u.replace(/^.*?(voice\/num\/)/, '$1')); };
const open = async (hash, wait = 1500) => { await page.goto(BASE + '/#/' + hash); await page.reload(); await page.waitForTimeout(wait); await take(); };
const expect = (got, texts, name) => {
  const want = texts.map(fileOf).filter(Boolean);
  ok(JSON.stringify(got) === JSON.stringify(want), `${name}: ${got.join(' ')}${JSON.stringify(got) === JSON.stringify(want) ? '' : '  (기대 ' + want.join(' ') + ')'}`);
};

// 1. 숫자 마을에서 장소 고르기 (돌아온 마을 화면)
for (const [label, line] of [['연산 셈 빵집', '빵집으로 셈하러 가자!'], ['사고력 생각 탑', '퍼즐탑으로 가보자!'], ['쓰기 글씨 공방', '쓰기 공방으로 가자!']]) {
  await open('Village', 3500);
  await page.locator(`[aria-label="${label}"]`).first().click({ force: true }); await page.waitForTimeout(1500);
  expect(await take(), [line], '장소 고르기 ' + label);
}

// 2. 셈 빵집에서 굽기 → 맛있게 구워져라!
await open('Subject', 2000);
await page.click('button[aria-label="수 세기"]'); await page.waitForTimeout(300); await page.click('button[aria-label="레벨 1"]', { force: true }); await page.waitForTimeout(300); await take();
await page.locator('.go').first().click({ force: true }); await page.waitForTimeout(800);
expect(await take(), ['맛있게 구워져라!'], '빵 굽기 버튼');

// 3. 셈 빵집 문제: 힌트 → 틀림(아깝다 + 힌트 다시) → 맞음(딩동댕)
for (const [route, nm] of [['ProblemOp?u=0&l=0', '셈 빵집 문제'], ['ProblemOp?u=2&l=1', '셈 빵집 더하기 문제'], ['ProblemThink?u=0&l=0', '퍼즐탑 문제']]) {
  await page.goto(BASE + '/#/' + route); await page.reload(); await page.waitForTimeout(300); await take();
  await page.waitForTimeout(route.startsWith('ProblemOp') ? 9500 : 1600); // 빵집은 문제 문장(공통 목소리) 다음에 힌트
  const hint = await page.evaluate(() => [...document.querySelectorAll('.bubw text')].map((t) => t.textContent).pop());
  expect(await take(), LINES[key(hint)] ? [hint] : [], // 녹음 전인 힌트(빵을 하나씩 세어 봐!)는 조용
    `${nm} 힌트 "${hint}"`);
  const ans = Number(await page.locator('[data-answer]').getAttribute('data-answer'));
  await page.locator(`[data-choice="${ans === 0 ? 1 : 0}"]`).click(); await page.waitForTimeout(4500);
  expect(await take(), ['아깝다! 다시 골라 볼까?', ...(LINES[key(hint)] ? [hint] : [])], nm + ' 틀림');
  await page.locator(`[data-choice="${ans}"]`).click(); await page.waitForTimeout(1500);
  expect(await take(), ['딩동댕! 맞았어!'], nm + ' 맞음');
}

// 4. 레벨 통과 오븐: 어떤 친구가 나올까 → 오븐을 눌러 봐 → (누르면) 짠 → 레벨 통과 → 식빵 친구가 나왔어 → 와! 새 빵 친구다 → 다음엔 누가 나올까?
await page.goto(BASE + '/#/BakeClear?u=0&l=0'); await page.reload(); await page.waitForTimeout(200); await take();
await page.waitForTimeout(9000);
expect(await take(), ['레벨 통과!', '어떤 친구가 나올까?', '땡!', '오븐을 눌러 봐!'], '오븐 기다리기');
await page.locator('[aria-label="오븐 열기"]').click(); await page.waitForTimeout(9000);
expect(await take(), ['짠!', '식빵 친구가 나왔어!', '와! 새 빵 친구다!', '다음엔 누가 나올까?'], '오븐 열기');

// 5. 빵 진열장: 고른 빵으로 문제 풀기
await open('BreadShelf', 2000);
await page.click('[aria-label="도넛"]', { force: true }); await page.waitForTimeout(400); await take();
await page.click('button[aria-label="이 빵으로 문제 풀기"]', { force: true }); await page.waitForTimeout(1500);
expect(await take(), ['이제 문제에 도넛이 나와!'], '진열장 빵 고르기');

// 6. 퍼즐탑 시작 → 야호!, 퍼즐 레벨 통과
await open('SubjectThink', 2000);
await page.click('[aria-label="패턴"]', { force: true }); await page.waitForTimeout(300); await page.click('[aria-label="레벨 1"]', { force: true }); await page.waitForTimeout(300); await take();
await page.locator('.go').first().click({ force: true }); await page.waitForTimeout(800);
expect(await take(), ['야호!'], '퍼즐탑 시작 버튼');
await page.goto(BASE + '/#/PuzzleClear?u=0&l=0'); await page.reload(); await page.waitForTimeout(200); await take(); await page.waitForTimeout(4000);
expect(await take(), ['레벨 통과!', '퍼즐 조각 쏙!'], '퍼즐 레벨 통과');

// 7. 쓰기 공방: 문제 말, 레벨 통과, 숫자 친구 한 마디
for (const [l, d, q] of [[0, 3, '숫자 3을 따라 써 봐!'], [1, 9, '숫자 9를 화살표대로 써 봐!'], [3, 5, '빵이 몇 개일까? 세어 보고 숫자로 써 봐!']]) {
  await page.goto(BASE + `/#/WritingProblem?l=${l}&d=${d}`); await page.reload(); await page.waitForTimeout(200); await take(); await page.waitForTimeout(1500);
  expect(await take(), [q], '쓰기 문제 ' + q);
}
await page.goto(BASE + '/#/WritingClear?l=0'); await page.reload(); await page.waitForTimeout(200); await take(); await page.waitForTimeout(3500);
expect(await take(), ['레벨 통과!', '숫자 친구들이 반가워해!'], '쓰기 레벨 통과');
await open('WritingBook', 1500);
await page.locator('[data-friend="7"]').click(); await page.waitForTimeout(2200);
expect(await take(), ['슝~ 미끄럼 타자!'], '숫자 친구 도감 7 미끄럼이');
await page.locator('[data-friend="4"]').click(); await page.waitForTimeout(1500);
expect(await take(), [], '아직 못 만난 숫자 친구 4');

// 8. 한자 마을에서 같은 말이 나와도 숫자 마을 녹음은 안 나옴
await open('HanjaPond', 2500);
ok((await take()).length === 0, '한자 연못에서는 숫자 마을 녹음 없음');

ok(errs.length === 0, 'page errors ' + errs.join(' | '));
await b.close();
console.log(fail ? `${fail} FAIL` : 'ALL PASS');
