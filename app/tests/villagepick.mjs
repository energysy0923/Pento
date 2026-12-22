// 숫자 마을 장소 고르기: 터치(포커스 없이 눌림)로도 말풍선이 뜨고 고른 친구 목소리가 끝까지 나옴
//   (iPad·폰은 SVG 그림을 눌러도 focus가 안 감 → 예전엔 말이 안 나왔음)
import { chromium } from 'playwright-core';
const BASE = process.env.BASE || 'http://localhost:5173', CHAR = process.env.CHAR || 'scissors';
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
const ctx = await b.newContext({ viewport: process.env.PHONE ? { width: 844, height: 390 } : { width: 1180, height: 820 }, serviceWorkers: 'block', hasTouch: true });
await ctx.addInitScript(() => {
  Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false });
  sessionStorage.setItem('pento-recover', String(Date.now()));
  window.__ev = [];
  const ab2url = new WeakMap(), buf2url = new WeakMap(); const f0 = window.fetch;
  window.fetch = async (u, ...a) => { const r = await f0(u, ...a); const ab = r.arrayBuffer.bind(r); r.arrayBuffer = async () => { const x = await ab(); ab2url.set(x, String(u)); return x; }; return r; };
  const dec = BaseAudioContext.prototype.decodeAudioData;
  BaseAudioContext.prototype.decodeAudioData = function (a, ok, no) { const u = ab2url.get(a); return dec.call(this, a, (bf) => { if (u) buf2url.set(bf, u); ok?.(bf); }, no); };
  const nm = (x) => (buf2url.get(x.buffer) || '?').replace(/^.*voice\//, '');
  const st = AudioBufferSourceNode.prototype.start, sp = AudioBufferSourceNode.prototype.stop;
  AudioBufferSourceNode.prototype.start = function (...a) { const u = nm(this); window.__ev.push(['start', u]); this.addEventListener('ended', () => window.__ev.push(['end', u])); return st.apply(this, a); };
  AudioBufferSourceNode.prototype.stop = function (...a) { window.__ev.push(['STOP', nm(this)]); return sp.apply(this, a); };
  // 터치 기기처럼: 눌러도 focus가 안 가게
  HTMLElement.prototype.focus = SVGElement.prototype.focus = function () {};
  document.addEventListener('mousedown', (e) => e.preventDefault(), true);
});
const page = await ctx.newPage(); const errs = []; page.on('pageerror', (e) => errs.push(e.message));
await page.goto(BASE + '/'); await page.waitForTimeout(process.env.BASE ? 4000 : 800);
await page.evaluate(async (ch) => { const req = indexedDB.open('keyval-store'); req.onupgradeneeded = () => req.result.createObjectStore('keyval'); await new Promise((r) => (req.onsuccess = r)); const tx = req.result.transaction('keyval', 'readwrite'); const os = tx.objectStore('keyval'); os.put({ profiles: [{ id: 't', name: '테스트', char: ch, createdAt: 0 }], currentId: 't' }, 'ssukssuk/v1'); await new Promise((r) => (tx.oncomplete = r)); }, CHAR);
let fail = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
for (const [label, code, vw] of [['연산 셈 빵집', 'f0', 'vw-op'], ['사고력 생각 탑', 'f1', 'vw-th'], ['쓰기 글씨 공방', 'f2', 'vw-wr']]) {
  await page.goto(BASE + '/#/Village'); await page.reload(); await page.waitForTimeout(3500);
  await page.evaluate(() => (window.__ev = []));
  await page.locator(`[aria-label="${label}"]`).first().tap({ force: true }); await page.waitForTimeout(700);
  const op = await page.evaluate((vw) => { const e = document.querySelector('.' + vw + ' .vsay'); return e ? getComputedStyle(e).opacity : 'none'; }, vw);
  await page.waitForTimeout(2500);
  const ev = (await page.evaluate(() => window.__ev)).filter((e) => e[1].startsWith('num/'));
  const want = `num/${CHAR}-${code}.mp3`;
  ok(Number(op) > 0.5 && ev.some((e) => e[0] === 'start' && e[1] === want) && ev.some((e) => e[0] === 'end' && e[1] === want) && !ev.some((e) => e[0] === 'STOP'), `${label}: 말풍선 ${op}, ${ev.map((e) => e.join(' ')).join(', ')}`);
}
ok(errs.length === 0, 'page errors ' + errs.join(' | '));
await b.close(); console.log(fail ? fail + ' FAIL' : 'ALL PASS');
