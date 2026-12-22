import { launch, newPage, to, VPS, SHOT } from './_hgutil.mjs';
const routes = process.argv.slice(2);
const b = await launch();
for (const [m, vp] of VPS) {
  const page = await newPage(b, vp);
  for (const r of routes) { await to(page, r); await page.screenshot({ path: `${SHOT}/${r.replace(/[^A-Za-z0-9ㄱ-ㅎ]/g, '_')}-${m}.png` }); }
  console.log(m, 'errors', page.errs.length, page.errs[0] || '');
}
await b.close();
