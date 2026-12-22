// 숫자 마을 도착 → 셈 빵집 들어갔다가 뒤로 → 마을로 돌아올 때 엉뚱한 목소리(좋아 준비! 등)가 안 나는지
import { chromium } from 'playwright-core';
const base = process.env.BASE || 'http://localhost:5173';
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
const names = { '1.44': '좋아 준비(재미)', '1.35': '우리도 같이가', '1.64': '숫자 마을로 출발(재미)', '1.27': '도착했어(재미)', '1.30': '어디로 갈까(재미)', '1.40': '또로롱' };
for (const [m, vp] of [['pad', { width: 1180, height: 820 }], ['phone', { width: 844, height: 390 }]]) {
  const ctx = await b.newContext({ viewport: vp, serviceWorkers: 'block' });
  await ctx.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false });
    window.__sfx = [];
    const st = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...a) { window.__sfx.push([performance.now(), this.buffer?.duration?.toFixed(2)]); return st.apply(this, a); };
  });
  const page = await ctx.newPage();
  const errs = []; page.on('pageerror', (e) => errs.push(e.message));
  await page.goto(base + '/');
  await page.waitForSelector('.dc-OnboardingBg, .dc-PhoneOnboardingBg', { timeout: 15000 }); await page.waitForTimeout(500);
  await page.locator('[aria-label="재미 고르기"]').click();
  await page.locator('#nick, #nick-p').first().fill('테스트'); await page.locator('.go').first().click();
  await page.waitForSelector('button.subj', { timeout: 20000 }); await page.waitForTimeout(1000);
  const log = async (tag) => { const r = await page.evaluate(() => { const x = window.__sfx.map(([t, d]) => [((t - window.__t0) / 1000).toFixed(1), d]); window.__sfx = []; return x; }); console.log(m, tag, r.map(([t, d]) => `${t}s ${names[d] || d}`).join(' | ')); };
  await page.evaluate(() => { window.__sfx = []; window.__t0 = performance.now(); });
  await page.locator('.go').first().click(); await page.waitForTimeout(29000); await log('출발~도착');
  await page.evaluate(() => { window.__t0 = performance.now(); });
  await page.locator('#vpOp').first().click({ force: true }); await page.waitForTimeout(11000);
  console.log(m, '지금 화면', await page.evaluate(() => location.hash));
  await log('빵집 들어감');
  await page.evaluate(() => { window.__t0 = performance.now(); });
  if (process.env.VIA === 'village') await page.evaluate(() => { location.hash = '/Village'; }); else await page.goBack(); await page.waitForTimeout(12000); await page.screenshot({ path: 'C:/Users/JH/AppData/Local/Temp/claude/s/155249710016/scratchpad/ruler/back-' + m + '.png' });
  console.log(m, '돌아온 화면', await page.evaluate(() => location.hash));
  await log('뒤로 → 마을');
  console.log(m, 'errors', errs.length, errs[0] || '');
  await ctx.close();
}
await b.close();
