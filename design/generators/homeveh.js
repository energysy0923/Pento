// Pull the departure vehicles (+ riders, final positions) out of the live Home.dc.html
const fs = require('fs');
const h = fs.readFileSync(process.argv[2], 'utf8');
const kf = (name) => { const i = h.indexOf('@keyframes ' + name + '{'); if (i < 0) return null; let d = 0, j = i; for (; j < h.length; j++) { if (h[j] == '{') d++; if (h[j] == '}') { d--; if (!d) break; } } const s = h.slice(i, j + 1); const last = s.slice(s.lastIndexOf('100%{')); const m = last.match(/translate\(([-\d.]+)px,\s*([-\d.]+)px\)\s*scale\(([-\d.]+)\)/); return m ? { tx: +m[1], ty: +m[2], sc: +m[3] } : null; };
const out = {};
const re = /<sc-if value="\{\{trip_(\w+)\}\}"[^>]*>([\s\S]*?)<\/sc-if>/g; let m;
while ((m = re.exec(h))) {
  const key = m[1], b = m[2], riders = [];
  const tr = /<div class="trd" style="left: ([-\d.]+)px; top: ([-\d.]+)px; animation: (\w+)[^"]*">([\s\S]*?)<\/div>(?=<div class="trd"|<div class="tveh")/g; let t;
  while ((t = tr.exec(b))) { const f = kf(t[3]) || { tx: 0, ty: 0, sc: 1 }; const inner = t[4]; const isPento = inner.includes('class="talk"'); let svg = null, w = 0, hh = 0; if (!isPento) { const sm = inner.match(/<svg[^>]*width="([\d.]+)" height="([\d.]+)"[^>]*>[\s\S]*<\/svg>/); svg = sm[0]; w = +sm[1]; hh = +sm[2]; } else { const sm = inner.match(/<svg class="body" width="([\d.]+)" height="([\d.]+)"/); w = +sm[1]; hh = +sm[2]; } riders.push({ x: +t[1] + f.tx, y: +t[2] + f.ty, sc: f.sc, pento: isPento, svg, w, h: hh }); }
  const vm = b.match(/<div class="tveh">(<svg[\s\S]*<\/svg>)<\/div>/);
  out[key] = { riders, veh: vm[1] };
}
fs.writeFileSync(process.argv[3], JSON.stringify(out));
for (const k in out) console.log(k, out[k].riders.map((r) => (r.pento ? 'P' : 'j') + ' ' + r.x + ',' + r.y + ' x' + r.sc + ' ' + r.w + 'x' + r.h).join(' | '), out[k].veh.length);
