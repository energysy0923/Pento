// 한글 마을 검사 도우미: 프로필을 만들고 원하는 화면으로
import { chromium } from 'playwright-core';
export const base = process.env.BASE || 'http://localhost:5173';
export const SHOT = 'C:/Users/JH/AppData/Local/Temp/claude/s/155249710016/scratchpad/hg';
export const VPS = [['pad', { width: 1180, height: 820 }], ['phone', { width: 844, height: 390 }]];
export async function launch() { return chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' }); }
export async function newPage(b, vp, opts = {}) {
  const ctx = await b.newContext({ viewport: vp, serviceWorkers: 'block', reducedMotion: opts.motion ? 'no-preference' : 'reduce' });
  const page = await ctx.newPage();
  page.errs = []; page.on('pageerror', (e) => page.errs.push(e.message));
  await page.goto(base + '/');
  await page.waitForSelector('.dc-OnboardingBg, .dc-PhoneOnboardingBg', { timeout: 15000 });
  await page.waitForTimeout(500);
  await page.locator('#nick, #nick-p').first().fill('테스트');
  await page.locator('.go').first().click();
  await page.waitForSelector('button.subj', { timeout: 20000 });
  return page;
}
export async function to(page, route, reload = true) { await page.evaluate((r) => { location.hash = '#/' + r; }, route); if (reload) await page.reload(); await page.waitForTimeout(1200); }
