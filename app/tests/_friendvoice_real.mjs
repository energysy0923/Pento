// 친구 고르기 화면: 처음 인사 → 지우니/싹둑이/펜토 카드와 큰 캐릭터를 누를 때 자기소개 목소리
import { chromium } from 'playwright-core';
const base = process.env.BASE || 'http://localhost:5173';
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ignoreDefaultArgs: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'], args: ['--autoplay-policy=document-user-activation-required'] });
for (const [m, vp] of [['pad', { width: 1180, height: 820 }], ['phone', { width: 844, height: 390 }]]) {
  const ctx = await b.newContext({ viewport: vp, serviceWorkers: 'block' });
  await ctx.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false });
    window.__sfx = [];
    const st = AudioBufferSourceNode.prototype.start, sp = AudioBufferSourceNode.prototype.stop;
    AudioBufferSourceNode.prototype.start = function (...a) { window.__sfx.push('play ' + this.buffer?.duration?.toFixed(1)); return st.apply(this, a); };
    AudioBufferSourceNode.prototype.stop = function (...a) { window.__sfx.push('stop'); return sp.apply(this, a); };
  });
  const page = await ctx.newPage();
  const errs = []; page.on('pageerror', (e) => errs.push(e.message));
  await page.goto(base + '/');
  await page.waitForSelector('.dc-OnboardingBg, .dc-PhoneOnboardingBg', { timeout: 15000 });
  await page.waitForTimeout(2000);
  const log = async (tag) => { const s = await page.evaluate(() => window.__sfx.splice(0)); console.log(m, tag, s.join(', ')); };
  await log('start');
  for (const who of ['지우니', '싹둑이', '쫀쫀이', '재미', '펜토']) { await page.locator(`[aria-label="${who} 고르기"]`).click(); await page.waitForTimeout(500); await log(who + ' 카드'); }
  await page.locator(`[aria-label="지우니 고르기"]`).click(); await page.waitForTimeout(400); await page.evaluate(() => window.__sfx.splice(0));
  const big = await page.locator('.acro:not(.hide)').first().boundingBox();
  await page.mouse.click(big.x + big.width / 2, big.y + big.height / 2); await page.waitForTimeout(500); await log('큰 지우니');
  await page.locator('[aria-label="싹둑이 고르기"]').click(); await page.waitForTimeout(40); await page.locator('[aria-label="쫀쫀이 고르기"]').click(); await page.waitForTimeout(500); await log('싹둑이→쫀쫀이 빠르게(쫀쫀이만)');
  await page.locator('#nick, #nick-p').first().click(); await page.waitForTimeout(300); await log('말하는 중 이름 칸 누름(계속 말함)');
  await page.locator('[aria-label="지우니 고르기"]').click(); await page.waitForTimeout(400); await page.evaluate(() => window.__sfx.splice(0));
  await page.locator('.go').first().click(); await page.waitForTimeout(500); await log('이름 없이 다 했어요(멈춤)');
  await page.locator('#nick, #nick-p').first().fill('테스트'); await page.locator('.go').first().click(); await page.waitForTimeout(500); await log('다 했어요');
  await page.waitForTimeout(3800); await log('착지 뒤 쉬는 중(아직 말 없음)'); await page.waitForTimeout(800); await log('도착 말풍선(지우니 고고)');
  const bye = await page.evaluate(() => [...document.querySelectorAll('.bye .say')].map((e) => e.textContent).find((t) => t.trim())); console.log(m, '말풍선', bye);
  console.log(m, 'errors', errs.length, errs[0] || '');
  await ctx.close();
}
await b.close();
