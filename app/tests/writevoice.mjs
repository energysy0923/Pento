// 글씨 공방 추가 녹음(2026-12-23): 상황마다 맞는 목소리가 나는지. CHAR=ruler로 친구, PHONE=1로 휴대폰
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

const take = async () => { const p = await page.evaluate(() => { const x = window.__played; window.__played = []; return x; }); return p.filter((u) => u.includes('voice/num/')).map((u) => u.replace(/^.*?(voice\/num\/)/, '$1')); };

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
const C = process.env.CHAR || 'pento', tag = (process.env.PHONE ? 'phone ' : 'pad ') + C;
const open = async (h, ms = 1500) => { await page.goto(BASE + '/#/' + h); await page.reload(); await page.waitForTimeout(ms); };
// 문제 화면: 새로 연 페이지는 첫 터치 전까지 소리가 막혀 있어, 펜을 한 번 눌러 소리를 켜고 문제 읽기가 끝난 뒤부터 봄
const openQ = async (h) => { await open(h, 1500); await page.click('[data-pen=\'0\']'); await page.waitForTimeout(4200); await take(); };
let bad = 0;
const has = async (what, ...codes) => { const s = (await take()).map((x) => x.split('/').pop()); const miss = codes.filter((c) => !s.includes(`${C}-${c}.mp3`)); if (miss.length) bad++; console.log(miss.length ? 'FAIL' : 'PASS', tag, what, s.join(' '), miss.length ? '빠짐: ' + miss : ''); };
await open('WritingSubject', 1000); await take(); await page.waitForTimeout(2600); await has('입구: 왼쪽에서 레벨을 골라 볼까?', 'f37');
for (const l of [0, 1, 2, 3, 4]) { await page.click(`[data-level="${l}"]`); await page.waitForTimeout(l === 4 ? 3200 : 2800); await has('레벨 ' + (l + 1) + ' 고르기', `wl${l}a`, `wl${l}b`); }
await page.click('[data-start]'); await page.waitForTimeout(1200); await has('시작: 야호! 멋지게 써 보자!', 'f31');
await openQ('WritingProblem?l=0&d=1');
const at0 = await strokePts(page, 0); await drawPts(page, [at0.at(-1), [at0.at(-1)[0] + 3, at0.at(-1)[1]]]); await page.waitForTimeout(900); await has('출발점이 아닌 곳: 초록 점에서 출발해 볼까?', 'f35');
await page.waitForTimeout(2000); const g = await strokePts(page, 0, 0, 0.3), e = g.at(-1);
await drawPts(page, [...g, ...Array.from({ length: 14 }, (_, k) => [e[0] + k * 10, e[1]])]); await page.waitForTimeout(900); await has('길에서 벗어남: 여기서 다시 출발!', 'f33');
const wrong = async () => { await drawPts(page, (await strokePts(page, 0)).map(([x, y], k, a2) => [a2[0][0] + (k % 2 ? 60 : -60), a2[0][1] + k * 1.2])); await page.waitForTimeout(900); };
await openQ('WritingProblem?l=2&d=1'); await wrong(); await has('혼자 쓰기 틀림: 다시 써 볼까?', 'f32');
await openQ('WritingProblem?l=3&d=1'); await wrong(); await has('세고 쓰기 틀림: 다시 세어 볼까?', 'f34');
await openQ('WritingProblem?l=4&d=14'); await drawDigit(page); await page.waitForTimeout(900); await has('수 기차 첫 칸: 좋아! 이제 옆 칸이야!', 'f36');
if (errs.length) { bad++; console.log('FAIL', tag, errs); }
await b.close(); console.log(bad ? bad + ' FAIL' : 'ALL PASS'); process.exit(bad ? 1 : 0);
