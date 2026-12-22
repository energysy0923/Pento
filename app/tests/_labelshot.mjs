import { chromium } from 'playwright-core';
const dir = process.argv[2], out = process.argv[3];
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
for (const n of ['NumberVillage', 'WritingVillage', 'HanjaVillage', 'HangulVillage', 'EnglishVillage']) for (const p of ['', 'Phone']) {
  const vp = p ? { width: 844, height: 390 } : { width: 1180, height: 820 };
  const page = await (await b.newContext({ viewport: vp })).newPage();
  await page.goto('file:///' + dir + '/' + p + n + '.dc.html');
  await page.addStyleTag({ content: '*{animation:none!important;transition:none!important} .pb,.vboing{opacity:1!important;visibility:visible!important}' });
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${out}/${p}${n}.png` });
}
await b.close();
