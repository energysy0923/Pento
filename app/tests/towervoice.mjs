// 퍼즐 탑 입구 말·레벨 안내·시작, 빵집 입구 말이 고른 친구 목소리로 나오는지. U=0,1,2로 단원 나누기, CHAR=… 친구, PHONE=1 휴대폰
import fs from 'node:fs';
import { chromium } from 'playwright-core';
const BASE = process.env.BASE || 'http://localhost:5173';
const CHAR = process.env.CHAR || 'pento';
const SIZE = process.env.PHONE ? { width: 844, height: 390 } : { width: 1180, height: 820 };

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

const got = async () => (await take()).map((u) => u.split('/').pop().replace('.mp3', ''));
const is = async (name, ...w) => { const g = await got(); const want = w.map((x) => CHAR + '-' + x); ok(JSON.stringify(g) === JSON.stringify(want), `${CHAR} ${name}: ${g}${JSON.stringify(g) === JSON.stringify(want) ? '' : ' (기대 ' + want + ')'}`); };
const code = (t) => LINES[key(t)];
await page.goto(BASE + '/#/Village'); await page.reload(); await page.waitForTimeout(900); await page.mouse.click(5, 5); // 첫 터치: 소리 켜기
await page.evaluate(() => { location.hash = '#/SubjectThink'; }); await page.waitForFunction(() => document.body.innerText.includes('어떤 퍼즐을 풀어 볼까'), null, { timeout: 15000 }); await page.waitForTimeout(3000); // 말풍선이 뜬 뒤부터
await is('퍼즐 탑 입구', code('어떤 퍼즐을 풀어 볼까?'));
const P = ['패턴', '비교와 분류', '공간 감각', '논리 퍼즐', '시계 읽기', '시간 알기'];
for (const u of (process.env.U || '0,1,2,3,4,5').split(',').map(Number)) {
  await page.click(`[aria-label="${P[u]}"]`); await page.waitForTimeout(3300); await is(P[u] + ' 고르기', `pl${u}0a`, `pl${u}0b`);
  for (let l = 1; l < 5; l++) { await page.click(`[aria-label="레벨 ${l + 1}"]`); await page.waitForTimeout(3300); await is(`${P[u]} 레벨 ${l + 1}`, `pl${u}${l}a`, `pl${u}${l}b`); }
}
await page.locator('text=/레벨 5 시작/').first().click({ force: true }); await page.waitForTimeout(1000); await is('시작', code('야호!'));
await page.waitForTimeout(3000);
if (!process.env.U || process.env.U.startsWith('0')) {
  await page.evaluate(async () => { const r = indexedDB.open('keyval-store'); await new Promise((q) => (r.onsuccess = q)); const tx = r.result.transaction('keyval', 'readwrite'); tx.objectStore('keyval').put({ levels: {}, days: [], met: {} }, 'ssukssuk/progress/t'); await new Promise((q) => (tx.oncomplete = q)); });
  await page.evaluate(() => { location.hash = '#/Village'; }); await page.reload(); await page.waitForTimeout(900); await page.mouse.click(5, 5); await take();
  await page.evaluate(() => { location.hash = '#/Subject'; }); await page.waitForTimeout(3300); await is('빵집 입구', code('어떤 빵을 구워 볼까?'));
}
ok(!errs.length, 'page errors ' + errs);
await b.close(); console.log(fail ? fail + ' FAIL' : 'ALL PASS'); process.exit(fail ? 1 : 0);
