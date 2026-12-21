// 앱 아이콘(icon.svg, favicon.svg, icon-180/192/512.png)을 광택 펜토로 만든다.
// node tools/make-icon.mjs  (app 폴더에서)
import fs from 'node:fs';
import { chromium } from 'playwright-core';

const src = fs.readFileSync('src/chars.ts', 'utf8');
const inner = JSON.parse(src.match(/"pento":\s*\{[\s\S]*?"inner":\s*("(?:[^"\\]|\\.)*")/)[1]);
// 아이콘은 정지 그림: 뜬 눈 + 웃는 입만 남긴다
const face = inner
  .replace(/<g class="e-smile"[\s\S]*?<\/g>/, '')
  .replace(/<path class="m-open"[^>]*\/>/, '')
  .replace(/<ellipse class="m-o"[^>]*\/>/, '')
  .replace(/<g class="m-tng">[\s\S]*?<\/g>/, '')
  .replace(/<path class="m-oops"[^>]*\/>/, '')
  .replace(/ class="[^"]*"/g, '');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs><radialGradient id="bg" cx="50%" cy="38%" r="70%"><stop offset="0" stop-color="#FFE08A"/><stop offset="1" stop-color="#FFC845"/></radialGradient></defs>
  <rect width="512" height="512" fill="url(#bg)"/>
  <ellipse cx="256" cy="452" rx="92" ry="16" fill="#E0A22A" opacity=".45"/>
  <g transform="translate(256 252) rotate(-6) scale(2.45) translate(-60 -86)">${face}</g>
</svg>
`;
fs.writeFileSync('public/icon.svg', svg);
fs.writeFileSync('public/favicon.svg', svg);

const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
for (const n of [180, 192, 512]) {
  const p = await b.newPage({ viewport: { width: n, height: n } });
  await p.setContent(`<html><body style="margin:0">${svg.replace('<svg ', `<svg width="${n}" height="${n}" `)}</body></html>`);
  await p.screenshot({ path: `public/icon-${n}.png` });
  await p.close();
}
await b.close();
console.log('icons written');
