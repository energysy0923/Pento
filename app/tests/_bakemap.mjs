// For each 셈 빵집 unit card: click it, pick level, bake, read the problem title/question. Usage: node tests/_bakemap.mjs [outdir]
import { chromium } from 'playwright-core';
const out = process.argv[2];
const base = process.env.BASE || 'http://localhost:5173';
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
const names = ['수 세기', '순서', '더하기 빼기', '모으기 가르기', '10 만들기', '10 넘는 셈'];
const errors = [];
for (const [m, vp] of [['pad', { width: 1180, height: 820 }], ['phone', { width: 844, height: 390 }]]) {
  const page = await (await b.newContext({ viewport: vp, serviceWorkers: 'block', reducedMotion: 'reduce' })).newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(base + '/'); await page.waitForTimeout(2500);
  await page.evaluate(async () => { const req = indexedDB.open('keyval-store', 1); req.onupgradeneeded = () => req.result.createObjectStore('keyval'); await new Promise((r) => (req.onsuccess = r)); const tx = req.result.transaction('keyval', 'readwrite'); tx.objectStore('keyval').put({ profiles: [{ id: 't', name: '테스트', char: 'scissors', createdAt: 0 }], currentId: 't' }, 'ssukssuk/v1'); await new Promise((r) => (tx.oncomplete = r)); });
  for (let t = 0; t < 6; t++) for (const l of [0, 2]) {
    await page.goto(base + '/#/Subject'); await page.reload(); await page.waitForTimeout(1500);
    const card = page.locator(`[aria-label="${names[t]}"]`).first(); await card.waitFor({ state: 'visible', timeout: 8000 }).catch(async () => { await page.screenshot({ path: `${out}/FAIL-${m}-t${t}-l${l}.png` }); console.log('not visible', m, t, l, page.url()); }); await card.click({ force: true, timeout: 5000 }).catch(() => {}); await page.waitForTimeout(300);
    await page.locator(`[aria-label="레벨 ${l + 1}"]`).first().click({ force: true }); await page.waitForTimeout(300);
    if (out && l === 0) await page.screenshot({ path: `${out}/${m}-subject-t${t}.png` });
    const go = page.getByText(/레벨 \d (다시 )?굽기/).first();
    await go.click({ force: true }); await page.waitForTimeout(1500);
    await page.waitForFunction(() => location.hash.startsWith('#/ProblemOp'), null, { timeout: 8000 }).catch(() => {});
    await page.waitForTimeout(1500);
    const txt = (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 140);
    if (out && l === 0) await page.screenshot({ path: `${out}/${m}-prob-t${t}.png` });
    console.log(m, `t${t}(${names[t]}) l${l}`, page.url().split('#')[1], '|', txt);
  }
}
console.log('errors', errors.length, errors.slice(0, 3).join(' | '));
await b.close();
