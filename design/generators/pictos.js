const fs = require('fs'); const f = 'gen/village.js'; let s = fs.readFileSync(f, 'utf8'); const L = s.split('\n');
const chk = (i, t) => { if (!L[i - 1].includes(t)) throw new Error('line ' + i + ' ' + t); };
chk(69, "<ellipse cx=\"44\""); chk(70, "<path d=\"M66"); chk(71, "<circle cx=\"112\""); chk(75, "셈 빵집</text>"); chk(76, "cx=\"${w / 2 - 62}\"");
chk(79, "greeter: a round bun"); chk(80, "class=\"vwave\""); chk(93, "r=\"18\" fill=\"#DFF3FF\""); chk(96, "class=\"vflag\""); chk(99, "animation-delay: .4s");
// window: breads drop in one by one, each with its count number
L[68] = "    const bun = (cx, cy, sc = 1) => `<g transform=\"translate(${cx} ${cy}) scale(${sc})\"><ellipse rx=\"13\" ry=\"10\" fill=\"#F2B45A\" ${S(3)}/><path d=\"M-6 -3 l3 -5 M2 -3 l3 -5\" stroke=\"${INK}\" stroke-width=\"2.2\" stroke-linecap=\"round\"/></g>`;\n" +
  "    b += [44, 76, 108].map((bx, i) => `<g class=\"vdrop\" style=\"animation-delay: ${i * 0.9}s\">${bun(bx, -(h - 87))}<g transform=\"translate(${bx} -${h - 62})\"><circle r=\"11\" fill=\"#FFFFFF\" ${S(2.5)}/><text y=\"6\" text-anchor=\"middle\" font-size=\"17\" fill=\"#E8573A\" class=\"h\">${i + 1}</text></g></g>`).join('');";
L[69] = ""; L[70] = "";
// roof sign: a picture sum, 1 bun + 2 buns = 3 buns
L[74] = "    { const sy = -(h + 67); const op = (x, c) => `<text x=\"${x}\" y=\"${sy + 10}\" text-anchor=\"middle\" font-size=\"32\" fill=\"#E8573A\" class=\"h\">${c}</text>`;\n" +
  "      b += `<rect x=\"-4\" y=\"-${h + 92}\" width=\"${w + 8}\" height=\"50\" rx=\"14\" fill=\"#FFFFFF\" ${S()}/>` + bun(26, sy) + op(52, '+') + bun(78, sy) + bun(104, sy) + op(130, '=') + bun(156, sy) + bun(182, sy) + bun(208, sy); }";
L[75] = "";
// bun friend holds a little bun
L[79] = L[79].replace('<g class="varm">', '<g transform="translate(-24 8) scale(.7)"><ellipse rx="13" ry="10" fill="#E9A04B" stroke="#24304A" stroke-width="3"/></g><g class="varm">');
// tower window: a puzzle slot that a piece flies into
const pz = 'M-11 -11 H-4 a4.5 4.5 0 0 1 8 0 H11 V-4 a4.5 4.5 0 0 1 0 8 V11 H-11 Z';
L[92] = "    t += `<circle cx=\"0\" cy=\"-130\" r=\"48\" fill=\"#FFC845\" ${S()}/><circle cx=\"0\" cy=\"-130\" r=\"22\" fill=\"#DFF3FF\" ${S(3.5)}/><path transform=\"translate(0 -130)\" d=\"" + pz + "\" fill=\"#24304A\" opacity=\".22\"/><g transform=\"translate(0 -130)\"><path class=\"vpz\" d=\"" + pz + "\" fill=\"#8E57C8\" ${S(3)}/></g>`;";
// flag: "?" turns into "!", and a bulb lights up beside the roof
L[95] = L[95].replace('<text x="20" y="-284" text-anchor="middle" font-size="16" fill="${INK}" class="h">?</text>', '<text class="vq" x="20" y="-284" text-anchor="middle" font-size="16" fill="${INK}" class="h">?</text><text class="vex" x="20" y="-284" text-anchor="middle" font-size="16" fill="#E8573A">!</text>') +
  "\n    t += `<g transform=\"translate(-62 -248)\"><g class=\"vbulb\">${[0, 60, 120, 180, 240, 300].map((a) => `<path d=\"M0 -20 V-27\" stroke=\"#FFC845\" stroke-width=\"3.5\" stroke-linecap=\"round\" transform=\"rotate(${a})\"/>`).join('')}</g><circle r=\"13\" class=\"vbulbg\" fill=\"#FFF6C2\" ${S(3)}/><rect x=\"-6\" y=\"11\" width=\"12\" height=\"8\" rx=\"2\" fill=\"#B9C3D3\" ${S(2.5)}/></g>`;";
// ? friend holds a puzzle piece
L[98] = L[98].replace('${eye(-3, -33, 1.6)}${eye(5, -33, 1.6)}', '${eye(-3, -33, 1.6)}${eye(5, -33, 1.6)}<path transform="translate(-14 -14) scale(.6)" d="' + pz + '" fill="#8E57C8" stroke="#24304A" stroke-width="4"/>');
s = L.join('\n');
s = s.replace('.vdoor{', '.vdrop{animation:vdrop 4.5s ease-out infinite both}@keyframes vdrop{0%{transform:translateY(-34px);opacity:0}8%{transform:translateY(0);opacity:1}12%{transform:translateY(-4px)}16%,78%{transform:translateY(0);opacity:1}90%,100%{opacity:0}}\n' +
  '.vpz{animation:vpz 4s ease-in-out infinite}@keyframes vpz{0%{transform:translate(70px,-40px) rotate(40deg);opacity:0}10%{opacity:1}40%,80%{transform:translate(0,0) rotate(0);opacity:1}95%,100%{transform:translate(0,0);opacity:0}}\n' +
  '.vq{animation:vq 4s step-end infinite}.vex{opacity:0;animation:vex 4s step-end infinite}@keyframes vq{0%{opacity:1}40%{opacity:0}90%{opacity:1}}@keyframes vex{0%{opacity:0}40%{opacity:1}90%{opacity:0}}\n' +
  '.vbulb{opacity:0;animation:vex 4s step-end infinite}.vbulbg{animation:vbg 4s step-end infinite}@keyframes vbg{0%{fill:#FFF6C2}40%{fill:#FFD84D}90%{fill:#FFF6C2}}\n.vdoor{');
s = s.replace('.vbob,.vptr{animation:none}', '.vbob,.vptr,.vdrop,.vpz,.vq,.vex,.vbulb,.vbulbg{animation:none}');
fs.writeFileSync(f, s); console.log('ok');
