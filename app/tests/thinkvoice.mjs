// 퍼즐 탑 문제 읽어 주기: 레벨마다 화면에 뜬 문제와 재생된 공통 녹음의 문장이 같은지, 이어서 친구 힌트가 나오는지
//   U=0,1 node tests/thinkvoice.mjs   (단원을 나눠서 나란히), PHONE=1 휴대폰, CHAR=… 친구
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

const csrc = fs.readFileSync(new URL('../src/voice/commonLines.ts', import.meta.url), 'utf8').split('COMMON_PUZZLE_Q')[1];
const Q = Object.fromEntries([...csrc.matchAll(/"([^"]+)": '([^']+)'/g)].map((m) => [m[2], m[1]]));
const all = async () => (await page.evaluate(() => { const x = window.__played; window.__played = []; return x; })).filter((u) => u.includes('voice/')).map((u) => u.split('/').pop());
const shown = () => page.evaluate(() => document.querySelector('.gprob').textContent);
const strip = (s) => key(s).replace(/물음표/g, '');
const match = async (tag) => { const s = await all(), q = s.filter((f) => f.startsWith('puzzle-q')); const t = strip(await shown()); ok(q.length === 1 && t.includes(strip(Q[q[0]])), `${tag}: ${q.map((f) => f + ' ' + Q[f]).join(' / ') || '소리 없음 ' + s}`); return s; };
await page.goto(BASE + '/#/Village'); await page.reload(); await page.waitForTimeout(900); await page.mouse.click(5, 5); // 첫 터치: 소리 켜기
for (const u of (process.env.U || '0,1,2,3,4,5').split(',').map(Number)) for (let l = 0; l < 5; l++) {
  await page.evaluate(() => { location.hash = '#/SubjectThink'; }); await page.waitForTimeout(500); await all();
  await page.evaluate(([u, l]) => { location.hash = `#/ProblemThink?u=${u}&l=${l}`; }, [u, l]); await page.waitForSelector('.gprob', { timeout: 15000 }); await page.waitForTimeout(2300);
  await match(`단원 ${u + 1} 레벨 ${l + 1}`);
  if (l !== 2) continue;
  await page.waitForTimeout(6800); const h = await all(); ok(h.length === 1 && h[0].startsWith(CHAR + '-n'), `  이어서 친구 힌트: ${h}`);
  const a = await page.getAttribute('.gprob', 'data-answer'); await page.click(`[data-choice="${a}"]`); await page.waitForTimeout(700); await all();
  const before = await shown(); for (let i = 0; i < 20 && (await shown()) === before; i++) await page.waitForTimeout(250);
  await page.waitForTimeout(2300); const s2 = await match('  다음 문제'); void s2;
}
ok(!errs.length, 'page errors ' + errs);
await b.close(); console.log(fail ? fail + ' FAIL' : 'ALL PASS'); process.exit(fail ? 1 : 0);
