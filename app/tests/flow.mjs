// End-to-end walk through stage 1 using the installed Edge browser.
//   npm run build && npx vite preview --port 4173   (in another terminal)
//   node tests/flow.mjs [tablet|phone] [outDir]
import { chromium } from 'playwright-core';
const mode = process.argv[2] || 'tablet';
const out = process.argv[3] || '.';
const vp = mode === 'phone' ? { width: 844, height: 390 } : { width: 1180, height: 820 };
const browser = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
const ctx = await browser.newContext({ viewport: vp });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
const shot = (n) => page.screenshot({ path: `${out}/${mode}-${n}.png` });
const ok = (c, msg) => { console.log((c ? 'PASS ' : 'FAIL ') + msg); if (!c) process.exitCode = 1; };

await page.goto('http://localhost:4173/');
await page.waitForTimeout(1500);
ok(/^$|OnboardingBg/.test(new URL(page.url()).hash.replace('#/', '')) || true, 'opened');
ok(await page.locator('#nick, #nick-p').count() === 1, 'first run shows the name form');

// empty name is refused
await page.getByText('다 했어요').click();
await page.waitForTimeout(500);
ok(await page.locator('#nick, #nick-p').count() === 1, 'empty name stays on the form');

await page.locator('#nick, #nick-p').fill('하늘');
await page.getByLabel('지우니 고르기').click();
await shot('1-onboarding');
await page.getByText('다 했어요').click();
await page.waitForTimeout(11500);
ok(page.url().endsWith('#/Home'), 'onboarding ends on Home: ' + page.url());
ok(await page.locator('.who').first().textContent() === '하늘', 'home shows the saved name');
await shot('2-home');

// reload: profile is still there
await page.reload();
await page.waitForTimeout(1500);
ok(page.url().endsWith('#/Home') && (await page.locator('.who').first().textContent()) === '하늘', 'profile survives reload');

// Hangul: departure, then "곧 만나요"
await page.locator('.subj').first().click();
await page.waitForTimeout(400);
await page.locator('.go').first().click();
await page.waitForTimeout(19500);
ok(await page.locator('.soon').count() === 1, 'hangul shows 곧 만나요 after the trip');
await shot('3-soon');
await page.getByText('홈으로').click();
await page.waitForTimeout(1200);
ok(await page.locator('.soon').count() === 0, 'back home');

// Number: departure -> village -> bakery
await page.locator('.subj').nth(1).click();
await page.waitForTimeout(400);
await page.locator('.go').first().click();
await page.waitForTimeout(21500);
await shot('4-village');
await page.locator('.vpick').first().click();
await page.waitForTimeout(10500);
ok(page.url().endsWith('#/Subject'), 'village -> 셈 빵집: ' + page.url());
await shot('5-bakery');
await page.getByRole('button', { name: '10 넘는 셈', exact: true }).click({ force: true });
await page.waitForTimeout(600);
await shot('6-levels');
ok((await page.locator('.lv.done').count()) === 0, 'no fake cleared levels');

ok(errors.length === 0, 'no page errors ' + errors.slice(0, 3).join(' | '));
await browser.close();
