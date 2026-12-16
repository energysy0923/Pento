// Renders public/icon.svg to the PNG sizes app stores and home screens need.
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const svg = fs.readFileSync(new URL('../public/icon.svg', import.meta.url), 'utf8');
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
for (const n of [192, 512, 180]) {
  const p = await b.newPage({ viewport: { width: n, height: n } });
  await p.setContent(`<style>body{margin:0}</style><img src="data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}" width="${n}" height="${n}">`);
  await p.screenshot({ path: fileURLToPath(new URL(`../public/icon-${n}.png`, import.meta.url)) });
}
await b.close();
