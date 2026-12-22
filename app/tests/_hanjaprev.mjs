// 한자 시안 보드들을 1배로 찍는다: node tests/_hanjaprev.mjs [필터]
import { chromium } from 'playwright-core';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
const dir = 'C:/VibeCoding/사고력수학/design';
const out = 'C:/Users/JH/AppData/Local/Temp/claude/s/155249710016/scratchpad/hanja/prev';
const f = process.argv[2] || '';
const names = fs.readdirSync(`${dir}/screens`).filter((n) => /Hanja(?!Village)/.test(n) && n.endsWith('.dc.html') && n.includes(f)).map((n) => n.replace('.dc.html', ''));
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
for (const name of names) {
  const tmp = `${out}/${name}.html`;
  execFileSync('node', [`${dir}/generators/dcprev.js`, `${dir}/screens/${name}.dc.html`, tmp, '{}']);
  const phone = name.startsWith('Phone');
  const page = await b.newPage({ viewport: phone ? { width: 844, height: 390 } : { width: 1180, height: 820 } });
  await page.goto('file:///' + tmp); await page.waitForTimeout(1800);
  await page.screenshot({ path: `${out}/${name}.png` });
  await page.close();
}
console.log(names.length);
await b.close();
