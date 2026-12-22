// 빵집 문제 공통 목소리: 문제 문장 녹음 → 친구 힌트 차례로, 고른 빵이 달라도 '빵' 녹음
import { chromium } from 'playwright-core';
const BASE = 'http://localhost:5173', CHAR = process.env.CHAR || 'pento';
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
const ctx = await b.newContext({ viewport: process.env.PHONE ? { width: 844, height: 390 } : { width: 1180, height: 820 }, serviceWorkers: 'block' });
await ctx.addInitScript(() => {
  Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false });
  sessionStorage.setItem('pento-recover', String(Date.now()));
  window.__played = [];
  const ab2url = new WeakMap(), buf2url = new WeakMap(); const f0 = window.fetch;
  window.fetch = async (u, ...a) => { const r = await f0(u, ...a); const ab = r.arrayBuffer.bind(r); r.arrayBuffer = async () => { const x = await ab(); ab2url.set(x, String(u)); return x; }; return r; };
  const dec = BaseAudioContext.prototype.decodeAudioData;
  BaseAudioContext.prototype.decodeAudioData = function (a, ok, no) { const u = ab2url.get(a); return dec.call(this, a, (bf) => { if (u) buf2url.set(bf, u); ok?.(bf); }, no); };
  const st = AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start = function (...a) { window.__played.push(buf2url.get(this.buffer) || '?'); return st.apply(this, a); };
});
const page = await ctx.newPage(); const errs = []; page.on('pageerror', (e) => errs.push(e.message));
await page.goto(BASE + '/'); await page.waitForTimeout(800);
await page.evaluate(async (ch) => { const req = indexedDB.open('keyval-store'); await new Promise((r) => (req.onsuccess = r)); const tx = req.result.transaction('keyval', 'readwrite'); const os = tx.objectStore('keyval'); os.put({ profiles: [{ id: 't', name: '테스트', char: ch, createdAt: 0 }], currentId: 't' }, 'ssukssuk/v1'); os.put({ levels: {}, days: [] }, 'ssukssuk/progress/t'); await new Promise((r) => (tx.oncomplete = r)); }, CHAR);
const take = async () => (await page.evaluate(() => { const x = window.__played; window.__played = []; return x; })).filter((u) => u.includes('voice/')).map((u) => u.replace(/^.*?(voice\/)/, '$1'));
let fail = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
for (const [u, l, bread] of [[0, 0, 'donut'], [2, 4, 'sik'], [5, 2, 'croissant']]) {
  await page.goto(`${BASE}/#/ProblemOp?u=${u}&l=${l}&b=${bread}`); await page.reload(); await page.mouse.click(5, 5); await page.waitForTimeout(150);
  await page.goto(`${BASE}/#/ProblemOp?u=${u}&l=${l}&b=${bread}&x=1`); await page.waitForTimeout(11000);
  const p = (await take()).filter((x, i, a) => x !== a[i - 1]); const txt = (await page.evaluate(() => document.body.innerText)).split('\n').slice(0, 4).join(' / ');
  ok(p[0]?.startsWith('voice/common/bake-q') && (u === 0 && bread !== 'sik' || p[1]?.startsWith(`voice/num/${CHAR}-n`)), `${u}-${l} ${bread}: ${p.join(' ')}  [${txt}]`);
}
ok(errs.length === 0, 'page errors ' + errs.join(' | '));
await b.close(); console.log(fail ? fail + ' FAIL' : 'ALL PASS');
