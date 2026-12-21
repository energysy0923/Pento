// node tests/_montage.mjs <dir> <prefix> <from> <to> <out.png> [cols]
import { chromium } from 'playwright-core';
import fs from 'fs';
const [dir, pre, from, to, out, cols = 3] = process.argv.slice(2);
const log = Object.fromEntries(fs.readFileSync(`${dir}/${pre}-log.txt`, 'utf8').split('\n').map((l) => { const [i, t, h] = l.split('\t'); return [i, `${t}ms ${h}`]; }));
let html = `<body style="margin:0;background:#222;font:14px sans-serif;color:#fff;display:grid;grid-template-columns:repeat(${cols},1fr);gap:4px">`;
for (let i = +from; i <= +to; i++) { const f = `${dir}/${pre}-${String(i).padStart(3, '0')}.jpg`; if (!fs.existsSync(f)) continue; html += `<div><div>#${i} ${log[i] || ''}</div><img style="width:100%" src="data:image/jpeg;base64,${fs.readFileSync(f).toString('base64')}"></div>`; }
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
const p = await b.newPage({ viewport: { width: 1500, height: 800 } });
await p.setContent(html); await p.screenshot({ path: out, fullPage: true }); await b.close();
