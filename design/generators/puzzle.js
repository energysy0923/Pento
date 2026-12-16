const fs = require('fs'); const f = 'gen/village.js'; let s = fs.readFileSync(f, 'utf8'); const L = s.split('\n');
const chk = (i, t) => { if (!L[i - 1].includes(t)) throw new Error('line ' + i); };
chk(94, 'rect x="-62" y="-84"'); chk(95, 'cy="-130" r="48"'); chk(96, 'M-50 -176'); chk(97, 'translate(26 -214)'); chk(98, 'M0 -250 V-300'); chk(99, 'translate(-62 -248)'); chk(100, 'translate(0 -60)');
// a tower built only from puzzle pieces: rows of 3, 3, 2, and a missing top piece that flies in
L[93] = String.raw`    {
      const P = 56, kn = 9, cols = ['#5BC0EB', '#FFC845', '#FF8A6B', '#A6D84A', '#B79CF0', '#FF9EC4'];
      const rows = [[-1.5 * P, 0, ['#5BC0EB', '#FF8A6B', '#A6D84A']], [-1.5 * P, -P, ['#FFC845', '#B79CF0', '#FF9EC4']], [-P, -2 * P, ['#FF8A6B', '#5BC0EB']]];
      let pcs = '', knobs = '';
      // knob: owner piece colour bulging across a seam; a patch hides the seam inside the neck
      const knobH = (sx, cy, c, dir) => '<circle cx="' + (sx + dir * 5) + '" cy="' + cy + '" r="' + kn + '" fill="' + c + '" ' + S(3.5) + '/><rect x="' + (dir > 0 ? sx - 6 : sx) + '" y="' + (cy - 5.5) + '" width="6" height="11" fill="' + c + '"/>';
      const knobV = (cx, sy, c, dir) => '<circle cx="' + cx + '" cy="' + (sy + dir * 5) + '" r="' + kn + '" fill="' + c + '" ' + S(3.5) + '/><rect x="' + (cx - 5.5) + '" y="' + (dir > 0 ? sy - 6 : sy) + '" width="11" height="6" fill="' + c + '"/>';
      rows.forEach(([x0, yb, cs], r) => cs.forEach((c, i) => { pcs += '<rect x="' + (x0 + i * P) + '" y="' + (yb - P) + '" width="' + P + '" height="' + P + '" rx="4" fill="' + c + '" ' + S(3.5) + '/>'; }));
      rows.forEach(([x0, yb, cs], r) => cs.forEach((c, i) => {
        if (i < cs.length - 1) knobs += knobH(x0 + (i + 1) * P, yb - P / 2, (i + r) % 2 ? cs[i + 1] : c, (i + r) % 2 ? -1 : 1);
        const up = rows[r + 1]; if (up) { const ux = x0 + i * P + P / 2; const j = Math.round((ux - P / 2 - up[0]) / P); if (j >= 0 && j < up[2].length && (i + r) % 2 === 0) knobs += knobV(ux, yb - P, c, -1); }
      }));
      t += pcs + knobs;
      t += '<path d="M-22 0 V-30 a22 22 0 0 1 44 0 V0" fill="#3B2618"/><path class="vdoor" d="M-22 0 V-30 a22 22 0 0 1 44 0 V0" fill="#8B5A3C" ' + S(3.5) + '/><circle cx="12" cy="-14" r="3.5" fill="#FFC845"/>';
    }`;
const top = 'M-22 -22 H-7.5 a7.5 7.5 0 0 0 0 0 a7.5 7.5 0 1 1 15 0 H22 V22 H7.5 a7.5 7.5 0 1 0 -15 0 H-22 Z';
L[94] = "    t += `<path transform=\"translate(0 -196) scale(1.27)\" d=\"" + top + "\" fill=\"none\" stroke=\"${INK}\" stroke-width=\"3\" stroke-dasharray=\"6 5\" opacity=\".45\"/><g transform=\"translate(0 -196) scale(1.27)\"><path class=\"vpz\" d=\"" + top + "\" fill=\"#FFC845\" ${S(3.5)}/></g>`;";
L[95] = ''; L[96] = '';
L[97] = L[97].replace(/M0 -250 V-300/, 'M0 -224 V-274').replace(/M2 -298 Q24 -306 40 -292 Q24 -278 2 -284 Z/, 'M2 -272 Q24 -280 40 -266 Q24 -252 2 -258 Z').replace(/y="-284"/g, 'y="-258"');
L[98] = L[98].replace('translate(-62 -248)', 'translate(-76 -210)');
L[99] = L[99].replace('translate(0 -60)', 'translate(0 -84)');
s = L.join('\n');
s = s.replace('class="vhi" transform="translate(-96 -96)"', 'class="vhi" transform="translate(-100 -40)"');
fs.writeFileSync(f, s); console.log('ok');
