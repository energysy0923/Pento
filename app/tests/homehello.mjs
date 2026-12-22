// 마을 고르기 첫 화면: 잠시 뒤 고른 친구가 '나와 함께 숫자 마을로 떠나볼까?~' (한 번만), 돌아온 마을 화면에서는 안 나옴
import { chromium } from 'playwright-core';
const BASE = 'http://localhost:5173', CHAR = process.env.CHAR || 'glue';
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
await page.evaluate(async (ch) => { const req = indexedDB.open('keyval-store'); await new Promise((r) => (req.onsuccess = r)); const tx = req.result.transaction('keyval', 'readwrite'); const os = tx.objectStore('keyval'); os.put({ profiles: [{ id: 't', name: '테스트', char: ch, createdAt: 0 }], currentId: 't' }, 'ssukssuk/v1'); await new Promise((r) => (tx.oncomplete = r)); }, CHAR);
const take = async () => (await page.evaluate(() => { const x = window.__played; window.__played = []; return x; })).filter((u) => u.includes('voice/')).map((u) => u.replace(/^.*?(voice\/)/, '$1'));
let fail = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
await page.goto(BASE + '/#/Home'); await page.reload(); await page.waitForTimeout(300); await page.mouse.click(3, 3); await page.waitForTimeout(3500);
let p = await take(); ok(p.join() === `voice/village-${CHAR}-ma.mp3`, '첫 화면: ' + p.join(' '));
await page.goto(BASE + '/#/Village'); await page.reload(); await page.waitForTimeout(300); await page.mouse.click(3, 3); await page.waitForTimeout(3500);
p = await take(); ok(!p.some((x) => x.includes('village-')), '돌아온 마을 화면: ' + p.join(' '));
ok(errs.length === 0, 'page errors ' + errs.join(' | '));
await b.close(); console.log(fail ? fail + ' FAIL' : 'ALL PASS');
