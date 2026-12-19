// 시안(.dc.html)을 캔버스처럼 띄워 2배로 확대해 찍는다: node tests/_dshot.mjs <시안> <out.png> ['{"x":0,"y":0,"width":300,"height":200}'] ['<stateJSON>']
import { chromium } from 'playwright-core';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
const [name, out, clip, state] = process.argv.slice(2);
const dir = 'C:/VibeCoding/사고력수학/design';
const tmp = `${dir}/screens/_d_${name}.html`;
execFileSync('node', [`${dir}/generators/dcprev.js`, `${dir}/screens/${name}.dc.html`, tmp, state || '{}']);
const phone = name.startsWith('Phone');
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
const page = await b.newPage({ viewport: phone ? { width: 844, height: 390 } : { width: 1180, height: 940 }, deviceScaleFactor: 2 });
await page.goto('file:///' + tmp); await page.waitForTimeout(2500);
await page.screenshot({ path: out, ...(clip ? { clip: JSON.parse(clip) } : {}) });
await b.close(); fs.unlinkSync(tmp);
