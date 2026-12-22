// 앱 한글 화면의 그림(SVG)을 캔버스 시안 파일(.dc.html)로: 시안 틀은 기존 한글 시안에서 가져옴
import fs from 'fs';
import { launch, newPage, to } from './_hgutil.mjs';
const [route, name, title, tpl] = process.argv.slice(2);
const b = await launch();
for (const [pre, vp] of [['', { width: 1180, height: 820 }], ['Phone', { width: 844, height: 390 }]]) {
  const page = await newPage(b, vp);
  await to(page, route);
  const svg = await page.evaluate(() => { const s = document.querySelector('.hgr svg.wfade'); const c = s.cloneNode(true); c.removeAttribute('class'); c.setAttribute('style', 'position: absolute; left: 0; top: 0'); return c.outerHTML; });
  const t = fs.readFileSync(`../../design/screens/${pre}${tpl}.dc.html`, 'utf8');
  const a = t.indexOf('<svg'), z = t.lastIndexOf('</svg>') + 6;
  const out = (t.slice(0, a) + svg + t.slice(z)).replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`);
  fs.writeFileSync(`../../design/screens/${pre}${name}.dc.html`, out);
  console.log(pre + name, out.length);
}
await b.close();
