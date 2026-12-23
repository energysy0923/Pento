// Subject screens: 셈 빵집 (연산) and 퍼즐 탑 (사고력), tablet + phone.
const fs = require('fs');
const path = require('path');
const C = require('./chars.js');
const TO = require('./toast.js');
const OUT = process.argv[2] || 'out';
const INK = '#1F2A44';
const S = (w = 3.5) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const r = (n) => Math.round(n * 10) / 10;

// ---------- shared bits ----------
const star = (x, y, s, on) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -10 L2.9 -3.6 L9.5 -3.1 L4.5 1.4 L6 8 L0 4.6 L-6 8 L-4.5 1.4 L-9.5 -3.1 L-2.9 -3.6 Z" fill="${on ? '#FFC845' : '#FFFFFF'}" ${S(2 / s)}/>`;
const lock = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><circle r="15" fill="#FFFFFF" ${S(3 / s)}/><path d="M-5 -2 V-6 A5 5 0 0 1 5 -6 V-2" fill="none" stroke="${INK}" stroke-width="${2.6 / s}"/><rect x="-7.5" y="-2" width="15" height="11" rx="2.5" fill="#FFC845" ${S(2.4 / s)}/></g>`;
const digit = (d, c, w = 17) => `<path d="${d}" stroke="${INK}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${c}" stroke-width="${w * 0.68}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const face = (ex, ey, d = 6.6) => `<g class="jeye"><circle cx="${ex - d / 2}" cy="${ey}" r="2.2" fill="${INK}"/><circle cx="${ex - d / 2 + .8}" cy="${ey - .8}" r=".75" fill="#fff"/></g><g class="jeye"><circle cx="${ex + d / 2}" cy="${ey}" r="2.2" fill="${INK}"/><circle cx="${ex + d / 2 + .8}" cy="${ey - .8}" r=".75" fill="#fff"/></g><path d="M${ex - 2.4} ${ey + 2.6} Q${ex} ${ey + 5.4} ${ex + 2.4} ${ey + 2.6}" stroke="${INK}" stroke-width="1.5" fill="none" stroke-linecap="round"/><ellipse cx="${ex - d / 2 - 3}" cy="${ey + 3}" rx="2" ry="1.2" fill="#FF8FA3" opacity=".85"/><ellipse cx="${ex + d / 2 + 3}" cy="${ey + 3}" rx="2" ry="1.2" fill="#FF8FA3" opacity=".85"/>`;
const bubble = (x, y, w, h, tail, txt, fs, color = INK) => `<g transform="translate(${x} ${y})"><rect x="0" y="0" width="${w}" height="${h}" rx="${h / 2}" fill="#FFFFFF" ${S(3.5)}/>${tail === 'left' ? `<path d="M2 ${h * 0.62} L-16 ${h * 0.78} L6 ${h * 0.36}" fill="#FFFFFF" ${S(3.5)}/><rect x="3" y="${h * 0.36}" width="9" height="${h * 0.3}" fill="#FFFFFF"/>` : `<path d="M${w * 0.3} ${h - 2} L${w * 0.22} ${h + 16} L${w * 0.42} ${h - 3}" fill="#FFFFFF" ${S(3.5)}/><rect x="${w * 0.27}" y="${h - 8}" width="${w * 0.13}" height="7" fill="#FFFFFF"/>`}<text x="${w / 2}" y="${h / 2 + fs * 0.36}" text-anchor="middle" font-size="${fs}" fill="${color}" class="h">${txt}</text></g>`;
const backBtn = (x, y, s) => `<a href="Home.dc.html" aria-label="숫자 마을로" class="press" style="position: absolute; left: ${x}px; top: ${y}px; width: ${s}px; height: ${s}px; box-sizing: border-box; display: flex; align-items: center; justify-content: center; background: #FFFFFF; border: 3px solid ${INK}; border-radius: ${s * 0.32}px; box-shadow: 0 4px 0 ${INK}"><svg width="${s * 0.46}" height="${s * 0.46}" viewBox="0 0 24 24" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></a>`;
const startBtn = (x, y, w, h, fs, bg, label) => `<a href="Problem.dc.html" class="h press go" style="position: absolute; left: ${x}px; top: ${y}px; width: ${w}px; height: ${h}px; box-sizing: border-box; display: flex; align-items: center; justify-content: center; gap: ${fs * 0.35}px; background: ${bg}; color: #FFFFFF; border: 3px solid ${INK}; border-radius: ${h * 0.34}px; box-shadow: 0 ${h * 0.08}px 0 ${INK}; font-size: ${fs}px; text-decoration: none; -webkit-text-stroke: 0"><svg width="${fs * 0.8}" height="${fs * 0.8}" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z" fill="#FFFFFF" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/></svg><span>${label}</span></a>`;
const pentoSvg = (w) => C.svg('pento', w, r(w * 170 / 120));

const CSS = `
body{margin:0}
.h{font-family:'Do Hyeon',sans-serif;font-weight:400}
${C.css.replace(/body\{margin:0\}\n?/, '').replace(/\.paper\{[^}]*\}\n?/, '').replace(/\.h\{[^}]*\}\n?/, '')}
.press{cursor:pointer;transition:transform .12s}.press:active{transform:translateY(3px)}
.go{animation:gopulse 1.8s ease-in-out infinite}@keyframes gopulse{0%,100%{transform:scale(1)}50%{transform:scale(1.04)}}
.it{cursor:pointer;outline:none}
.it .lift{transform-box:fill-box;transform-origin:50% 100%;transition:transform .25s cubic-bezier(.3,1.6,.5,1)}
.it .glow{opacity:0;transition:opacity .25s}
.it.on .glow{opacity:1;animation:glowp 2s ease-in-out infinite}
.it.on .lift{animation:liftb 2s ease-in-out infinite}
@keyframes glowp{0%,100%{opacity:.75}50%{opacity:1}}
@keyframes liftb{0%,100%{transform:translateY(-6px) scale(1.06)}50%{transform:translateY(-12px) scale(1.06)}}
.it.on .tag{fill:#FFF1A8}
.sel{opacity:0;transition:opacity .25s}.it.on .sel{opacity:1}.spk{transform-box:fill-box;transform-origin:50% 50%}.it.on .spk{animation:spk 1.5s ease-in-out infinite}@keyframes spk{0%,100%{transform:scale(.4) rotate(0);opacity:.4}50%{transform:scale(1.15) rotate(20deg);opacity:1}}
.it.on .btag{fill:#FF7A3D}.it.on .btt{fill:#FFFFFF}
.lv{cursor:pointer;outline:none}.lv.off{cursor:default}
.lv .ring{opacity:0}.lv.on .ring{opacity:1}
.lv.on .lvb{animation:lvbob 1.4s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}
@keyframes lvbob{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
.steam{animation:steam 2.4s ease-in-out infinite;opacity:0}.s2{animation-delay:.8s}.s3{animation-delay:1.6s}
@keyframes steam{0%{opacity:0;transform:translateY(6px)}30%{opacity:.8}100%{opacity:0;transform:translateY(-18px)}}
.qf{animation:qbob 2.2s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}
@keyframes qbob{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg) translateY(-6px)}}
.chef .body{animation:none}.chef{animation:bob 2.4s ease-in-out infinite}
.yay,.pop{opacity:0}.yay{transform-box:fill-box;transform-origin:50% 100%}.pop{transform-box:fill-box;transform-origin:50% 50%}
.baking .yay{animation:yay .5s cubic-bezier(.3,1.7,.5,1) .1s forwards,yaydance .55s ease-in-out .6s infinite}@keyframes yaydance{0%,100%{opacity:1;transform:translateY(0) rotate(-7deg) scale(1)}50%{opacity:1;transform:translateY(-8px) rotate(7deg) scale(1.12)}}@keyframes yay{0%{opacity:0;transform:scale(.3)}100%{opacity:1;transform:scale(1)}}
.baking .pop{animation:pop .7s ease-out infinite}@keyframes pop{0%{opacity:0;transform:scale(.2) rotate(0)}40%{opacity:1;transform:scale(1.2) rotate(30deg)}100%{opacity:0;transform:scale(.6) rotate(60deg)}}
.baking .ovart .tb,.baking .ovart .tbm,.baking .ovart .tbkn{animation:cheer .5s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}.baking .ovart .tbkn{animation-duration:.6s}.baking .ovart .tbl{animation:cheer .6s ease-in-out infinite}@keyframes cheer{0%,100%{transform:translateY(0) scale(1.06,.92)}45%{transform:translateY(-28%) scale(.95,1.07) rotate(-4deg)}60%{transform:translateY(-30%) scale(.97,1.05) rotate(4deg)}}
.baking .heat{opacity:1 !important}.baking .coil{stroke:#FFD27A}
.baking .chefw{animation:chefyay .55s ease-in-out infinite}.baking .chef{animation:none}@keyframes chefyay{0%,100%{transform:translateY(0) scale(1.06,.93) rotate(0)}30%{transform:translateY(-34px) scale(.96,1.06) rotate(-9deg)}55%{transform:translateY(-38px) scale(.96,1.06) rotate(9deg)}80%{transform:translateY(-6px) scale(1,1) rotate(0)}}
.bfade.baking{animation:bfade 1.5s ease-in 1.3s forwards}@keyframes bfade{to{opacity:1}}
.bubw{animation:bubw 2.4s ease-in-out infinite;transform-box:fill-box;transform-origin:0% 60%}@keyframes bubw{0%,100%{transform:translateY(0) rotate(0) scale(1)}25%{transform:translateY(-5px) rotate(-1.5deg) scale(1.03)}50%{transform:translateY(0) rotate(0) scale(1)}75%{transform:translateY(-3px) rotate(1deg) scale(1.015)}}
.chefw{animation:chefsw 4.8s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}@keyframes chefsw{0%,100%{transform:translateX(calc(var(--sw) * -1)) rotate(-4deg)}25%{transform:translateX(0) rotate(0)}50%{transform:translateX(var(--sw)) rotate(4deg)}75%{transform:translateX(0) rotate(0)}}
.dl .nb{fill:#FFFFFF}.dl.done .nb{fill:#F0BA68}.dl.off .nb{fill:#E9E2D6}.nt{fill:#1F2A44}.dl.off .nt{fill:#A89A86}.dl.on .nb{fill:#FFE14D}
.knob{transform-box:fill-box;transform-origin:50% 50%;transition:transform .55s cubic-bezier(.3,1.5,.5,1)}.heat{transition:opacity .5s;animation:flick 1.6s ease-in-out infinite}@keyframes flick{50%{filter:blur(18px) brightness(1.15)}}.therm{transition:stroke-dasharray .5s}
.gl{filter:drop-shadow(0 0 5px #FFF27A) drop-shadow(0 0 14px #FFD21F)}
${TO.CSS}
.coil{animation:coilg 1.8s ease-in-out infinite}@keyframes coilg{50%{stroke:#FFC06A}}
.ph{transform-box:fill-box;transform-origin:50% 100%;animation:phop 2s ease-in-out infinite}@keyframes phop{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}.fl.on .ph{animation-duration:.8s}.it.on .pl{transform:translateY(-6px)}.pl{transition:transform .25s cubic-bezier(.3,1.6,.5,1)}.fly{animation:fly 2.6s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 50%}@keyframes fly{0%,100%{transform:translate(0,0) rotate(0)}33%{transform:translate(8px,-10px) rotate(12deg)}66%{transform:translate(-7px,6px) rotate(-9deg)}}.vbulb{animation:glowp 1.6s ease-in-out infinite}
.pz{cursor:pointer;outline:none}.pz.idle{cursor:default;opacity:.6}.pz .pb{fill:#FFFFFF}.pz.done .pb{fill:var(--pc)}.pz.on .pb{fill:#FFE14D}.pz .ring{opacity:0}.pz.on .ring{opacity:1}.pnt{fill:#1F2A44}.pz.on .pzb{animation:lvbob 1.4s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}
.baking .pz .pzb{animation:cheer .5s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}.baking .pvart .ph{animation:cheer .5s ease-in-out infinite}.baking .qf{animation:none}
.flagw{transform-box:fill-box;transform-origin:0% 50%;animation:flagw 1.6s ease-in-out infinite}@keyframes flagw{50%{transform:scaleX(.85) skewY(-5deg)}}.cone{animation:glowp 2s ease-in-out infinite}
@media (prefers-reduced-motion: reduce){.fly,.ph,.pz.on .pzb,.flagw,.cone,.bubw,.chefw,.chef,.go,.it.on .lift,.it.on .glow,.lv.on .lvb,.steam,.qf,.body,.e-open,.leaf{animation:none}}
`;

const page = (title, W, H, inner, logic) => `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<title>${title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Do+Hyeon&family=Gowun+Dodum&display=swap">
<style>${CSS}</style>
</helmet>
<div style="position: relative; width: ${W}px; height: ${H}px; overflow: hidden; font-family: 'Gowun Dodum', sans-serif; color: ${INK}">
${inner}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":${W},"height":${H}}}'>
${logic}
</script>
</body>
</html>
`;

// ================= 셈 빵집 =================
// 단원 = 식빵 틀 하나. 진행도 = 식빵이 얼마나 부풀고 노릇해졌나 (0~5 레벨).
const DOUGH = ['#FFF3DC', '#FCE3B6', '#F7CF8E', '#F0BA68', '#E9A24C', '#DE8E38'];
const loaf = (p, sym, id) => {
  const hr = 8 + p * 9, T = -44 - hr;
  const top = `M-54 -36 L-54 ${T + 18} C-54 ${T - 4} -34 ${T - 6} -20 ${T + 3} C-10 ${T - 7} 10 ${T - 7} 20 ${T + 3} C34 ${T - 6} 54 ${T - 4} 54 ${T + 18} L54 -36 Z`;
  let s = `<path d="${top}" fill="${DOUGH[p]}" ${S()}/>`;
  if (p >= 2) s += `<path d="M-40 ${T + 10} C-38 ${T + 2} -30 ${T} -26 ${T + 4}" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity=".7"/>`;
  if (p === 0) s += `<path d="M-30 ${T + 12} h10 M6 ${T + 8} h8 M26 ${T + 14} h6" stroke="#E8D3AE" stroke-width="3" stroke-linecap="round"/>`;
  // loaf tin
  s += `<path d="M-62 -46 H62 L54 0 H-54 Z" fill="#AEB7C6" ${S()}/><path d="M-62 -46 H62" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
  s += `<rect x="-26" y="-38" width="52" height="30" rx="8" fill="#FFFFFF" ${S(2.5)}/><g transform="translate(0 -23)">${sym}</g>`;
  if (p === 5) s += `<g transform="translate(46 ${T - 2})"><circle r="13" fill="#FF6F91" ${S(2.5)}/><path d="M-5 0 L-1 4 L6 -4" fill="none" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  return s;
};
const SYM = [
  `<circle cx="-11" cy="0" r="4.2" fill="#FF8FA3" ${S(1.8)}/><circle cx="0" cy="0" r="4.2" fill="#FFC845" ${S(1.8)}/><circle cx="11" cy="0" r="4.2" fill="#5BC0EB" ${S(1.8)}/>`,
  `<text x="0" y="6.5" text-anchor="middle" font-size="18" class="h" fill="${INK}">123</text>`,
  `<path d="M-3 -9 A9 9 0 0 0 -3 9 Z" fill="#FFC845" ${S(1.8)}/><path d="M3 -9 A9 9 0 0 1 3 9 Z" fill="#FFC845" ${S(1.8)}/>`,
  `<path d="M0 -8 V8 M-8 0 H8" stroke="#E8573A" stroke-width="4.5" stroke-linecap="round"/>`,
  `<path d="M-8 0 H8" stroke="#3A6FE0" stroke-width="4.5" stroke-linecap="round"/>`,
];
const TOPICS_OP = [
  { name: '수 세기', short: '수 세기', d: [1, 1, 1, 1, 1] },
  { name: '수의 순서', short: '순서', d: [1, 1, 1, 1, 1] },
  { name: '가르기·모으기', short: '가르기', d: [1, 0, 1, 1, 0] },
  { name: '덧셈', short: '덧셈', d: [1, 0, 0, 1, 0] },
  { name: '뺄셈', short: '뺄셈', d: [0, 0, 0, 0, 0] },
  { name: '곱셈', short: '곱셈', d: [0, 0, 0, 0, 0] },
];

function bakery(dev) {
  const pad = dev === 'pad';
  const P = pad ? {
    W: 1180, H: 820, awn: 60, sc: 30,
    cab: [36, 128, 660, 612], k: 1, rows: [[150, 368, 584], [150, 368, 584]], base: [372, 640], tagW: 150, tagH: 40, tagFs: 22,
    pento: [740, 120, 112], bub: [866, 128, 274, 62, 26],
    oven: [724, 290, 422, 300], win: [744, 356, 174, 200], dial: [1032, 432, 37, 68, 18, 23],
    start: [752, 612, 370, 96, 40], back: [28, 74, 60], sign: [104, 72, 224, 64, 34], floor: 744,
  } : {
    W: 844, H: 390, awn: 34, sc: 18,
    cab: [16, 66, 446, 292], k: 0.52, rows: [[88, 238, 388], [88, 238, 388]], base: [178, 300], tagW: 104, tagH: 26, tagFs: 15,
    pento: [480, 44, 56], bub: [546, 46, 210, 40, 17],
    oven: [490, 128, 326, 178], win: [502, 162, 134, 130], dial: [727, 212, 21, 46, 11.5, 15],
    start: [506, 318, 296, 44, 22], back: [14, 40, 40], sign: [62, 36, 140, 44, 23], floor: 362,
  };
  const { W, H } = P;
  let g = '';
  g += `<rect width="${W}" height="${H}" fill="#FFF4E2"/>`;
  for (let x = 0; x < W; x += P.sc * 2) g += `<rect x="${x}" y="0" width="${P.sc}" height="${H}" fill="#FFE9CC" opacity=".7"/>`;
  g += `<rect x="0" y="${P.floor}" width="${W}" height="${H - P.floor}" fill="#D99A62"/><path d="M0 ${P.floor} H${W}" stroke="${INK}" stroke-width="4"/>`;
  for (let x = 40; x < W; x += 140) g += `<path d="M${x} ${P.floor + 10} V${H}" stroke="#B9794A" stroke-width="2.5"/>`;
  const aw = P.awn, n = Math.ceil(W / (aw * 1.1)), step = W / n;
  for (let i = 0; i < n; i++) { const x = i * step; g += `<path d="M${x} 0 H${x + step} V${aw * 0.62} A${step / 2} ${aw * 0.38} 0 0 1 ${x} ${aw * 0.62} Z" fill="${i % 2 ? '#FFFFFF' : '#FF8FA3'}" ${S(3)}/>`; }
  // display cabinet + shelves
  const [cx0, cy0, cw, ch] = P.cab;
  // 3D display cabinet: wood frame, recessed back wall, side walls in perspective
  const fr = 14 * (P.k + .2), ix = cx0 + fr, iy = cy0 + fr, iw = cw - fr * 2, ih = ch - fr * 2, d = pad ? 30 : 16;
  g += '<defs><linearGradient id="cbk' + dev + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F2D2A6"/><stop offset="1" stop-color="#F9E1BD"/></linearGradient><linearGradient id="shf' + dev + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C98B5A"/><stop offset="1" stop-color="#E2AA74"/></linearGradient></defs>';
  g += '<rect x="' + (cx0 + 6) + '" y="' + (cy0 + 10) + '" width="' + cw + '" height="' + ch + '" rx="' + (18 * (P.k + .3)) + '" fill="#7A4E2D" opacity=".35"/>';
  g += '<rect x="' + cx0 + '" y="' + cy0 + '" width="' + cw + '" height="' + ch + '" rx="' + (18 * (P.k + .3)) + '" fill="#B07A4F" ' + S(4) + '/>';
  g += '<path d="M' + (cx0 + 10) + ' ' + (cy0 + 6) + ' H' + (cx0 + cw - 10) + '" stroke="#CF9A6C" stroke-width="' + (pad ? 5 : 3) + '" stroke-linecap="round"/>';
  g += '<rect x="' + ix + '" y="' + iy + '" width="' + iw + '" height="' + ih + '" rx="' + (6 * (P.k + .3)) + '" fill="url(#cbk' + dev + ')" ' + S(3) + '/>';
  // side walls + ceiling (darker, receding)
  g += '<path d="M' + ix + ' ' + iy + ' L' + (ix + d) + ' ' + (iy + d) + ' V' + (iy + ih) + ' H' + ix + ' Z" fill="#E8BE8C"/>';
  g += '<path d="M' + (ix + iw) + ' ' + iy + ' L' + (ix + iw - d) + ' ' + (iy + d) + ' V' + (iy + ih) + ' H' + (ix + iw) + ' Z" fill="#E3B582"/>';
  g += '<path d="M' + ix + ' ' + iy + ' H' + (ix + iw) + ' L' + (ix + iw - d) + ' ' + (iy + d) + ' H' + (ix + d) + ' Z" fill="#DDAA74"/>';
  g += '<path d="M' + (ix + d) + ' ' + (iy + d) + ' H' + (ix + iw - d) + '" stroke="#C99260" stroke-width="2"/><path d="M' + (ix + d) + ' ' + (iy + d) + ' V' + (iy + ih) + ' M' + (ix + iw - d) + ' ' + (iy + d) + ' V' + (iy + ih) + '" stroke="#D9A66F" stroke-width="2"/>';
  g += '<rect x="' + ix + '" y="' + iy + '" width="' + iw + '" height="' + ih + '" rx="' + (6 * (P.k + .3)) + '" fill="none" ' + S(3) + '/>';
  const shelfT = 16 * (P.k + .25), sd = pad ? 46 : 24;
  g += '<defs><linearGradient id="spot' + dev + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF3A0" stop-opacity=".95"/><stop offset="1" stop-color="#FFE14D" stop-opacity=".25"/></linearGradient></defs>';
  g += '%%SPOTS%%'; let spots = '';
  P.base.forEach((b) => {
    // soft shadow on the back wall, top surface going back, thick front edge
    g += '<path d="M' + (ix + d) + ' ' + (b - sd + shelfT * 0.3) + ' H' + (ix + iw - d) + '" stroke="#C99260" stroke-width="' + (pad ? 10 : 6) + '" opacity=".35"/>';
    g += '<path d="M' + (cx0 + 6) + ' ' + b + ' L' + (ix + d - 4) + ' ' + (b - sd) + ' H' + (ix + iw - d + 4) + ' L' + (cx0 + cw - 6) + ' ' + b + ' Z" fill="url(#shf' + dev + ')" ' + S(3) + '/>';
    g += '<rect x="' + (cx0 + 6) + '" y="' + b + '" width="' + (cw - 12) + '" height="' + shelfT + '" rx="4" fill="#B97A48" ' + S(3) + '/><path d="M' + (cx0 + 12) + ' ' + (b + 4) + ' H' + (cx0 + cw - 12) + '" stroke="#D69A66" stroke-width="' + (pad ? 3 : 2) + '" stroke-linecap="round"/>';
  });
  const slots = [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2]];
  slots.forEach(([row, col], i) => {
    const x = P.rows[row][col], b = P.base[row], k = P.k, ty = b + shelfT + 6;
    if (i === 99) {
      g += `<g transform="translate(${x} ${b - sd * 0.42}) scale(${k})" opacity=".7"><path d="${TO.SL}" transform="scale(1.1)" fill="none" stroke="#B9A38A" stroke-width="4" stroke-dasharray="9 8"/>${lock(0, -55, 1.2)}</g>`;
      g += `<g transform="translate(${x} ${ty})"><rect x="${-P.tagW / 2}" y="0" width="${P.tagW}" height="${P.tagH}" rx="${P.tagH / 2}" fill="#FFFFFF" stroke="#B9A38A" stroke-width="2.5" stroke-dasharray="6 5"/><text x="0" y="${P.tagH * 0.68}" text-anchor="middle" font-size="${P.tagFs}" fill="#9A8B78" class="h">곧 열려요</text></g>`;
      return;
    }
    const t = TOPICS_OP[i];
    g += `<g class="{{cls_t${i}}}" role="button" tabindex="0" aria-label="${t.name}" onClick="{{pick_t${i}}}">`;
    g += `<rect x="${x - 95 * k}" y="${b - 130 * k}" width="${190 * k}" height="${130 * k + shelfT + P.tagH + 10}" fill="transparent"/>`;
    { // spotlight from the shelf above + light pool + twinkling sparkles
      const top = row === 0 ? iy + d * 0.8 : P.base[0] + shelfT, py = b - sd * 0.42, tw = 26 * k + (pad ? 6 : 3), bw = 104 * k + (pad ? 0 : 6);
      spots += '<g class="{{cls_t' + i + '}}"><g class="sel"><path d="M' + (x - tw) + ' ' + top + ' H' + (x + tw) + ' L' + (x + bw) + ' ' + (py + 6 * k) + ' H' + (x - bw) + ' Z" fill="url(#spot' + dev + ')"/><ellipse cx="' + x + '" cy="' + (py + 2 * k) + '" rx="' + (bw * 1.02) + '" ry="' + (20 * k) + '" fill="#FFF3A0" opacity=".75"/>';
      spots += '<rect x="' + (x - tw - 4) + '" y="' + (top - 2) + '" width="' + (tw * 2 + 8) + '" height="' + (pad ? 10 : 6) + '" rx="' + (pad ? 5 : 3) + '" fill="#FFE14D" ' + S(pad ? 3 : 2) + '/>';
      const star = (sx, sy, r, dl) => '<path class="spk" style="animation-delay: ' + dl + 's" d="M' + sx + ' ' + (sy - r) + ' Q' + sx + ' ' + sy + ' ' + (sx + r) + ' ' + sy + ' Q' + sx + ' ' + sy + ' ' + sx + ' ' + (sy + r) + ' Q' + sx + ' ' + sy + ' ' + (sx - r) + ' ' + sy + ' Q' + sx + ' ' + sy + ' ' + sx + ' ' + (sy - r) + ' Z" fill="#FFFFFF" stroke="#FFB020" stroke-width="' + (pad ? 2 : 1.4) + '"/>';
      spots += star(x - 82 * k, py - 96 * k, 11 * k + 2, 0) + star(x + 86 * k, py - 70 * k, 9 * k + 2, 0.5) + star(x - 70 * k, py - 30 * k, 7 * k + 2, 1) + '</g></g>'; }
    g += `<ellipse class="glow" cx="${x}" cy="${b - 50 * k}" rx="${84 * k}" ry="${66 * k}" fill="#FFE14D" style="filter: blur(${10 * k}px)"/>`;
    g += `<g transform="translate(${x} ${b - sd * 0.42}) scale(${k})"><ellipse cx="4" cy="14" rx="80" ry="14" fill="#8A5A33" opacity=".25"/><path d="M-76 -2 L-68 9 A68 14 0 0 0 68 9 L76 -2 Z" fill="#E6DCD0" ${S(3)}/><ellipse cx="0" cy="-2" rx="76" ry="16" fill="#FFFFFF" ${S(3)}/><ellipse cx="0" cy="-1" rx="54" ry="10" fill="#F6F1EA" stroke="#E6DCD0" stroke-width="2.5"/><g class="lift">${TO.ART[i]('a' + dev + i)}</g></g>`;
    g += `<g transform="translate(${x} ${ty})"><path d="M${-P.tagW * 0.3} -8 V4 M${P.tagW * 0.3} -8 V4" stroke="${INK}" stroke-width="2.5"/><rect class="tag btag" x="${-P.tagW / 2}" y="0" width="${P.tagW}" height="${P.tagH}" rx="${P.tagH / 2}" fill="#FFFFFF" ${S(3)}/><text x="0" y="${P.tagH * 0.7}" text-anchor="middle" font-size="${P.tagFs}" fill="${INK}" class="h btt">${t.short}</text><circle cx="${-P.tagW / 2 + 2}" cy="${P.tagH / 2}" r="${r(P.tagH * 0.5)}" fill="#FF8FA3" ${S(pad ? 3 : 2.2)}/><text x="${-P.tagW / 2 + 2}" y="${r(P.tagH / 2 + P.tagH * 0.21)}" text-anchor="middle" font-size="${r(P.tagH * 0.6)}" fill="#FFFFFF" stroke="${INK}" stroke-width="${pad ? 3 : 2.2}" paint-order="stroke" class="h">${i + 1}</text>` + (t.d.every(Boolean) ? `<g transform="translate(${P.tagW / 2 - 2} 2) scale(${pad ? 0.9 : 0.6})"><circle r="12" fill="#3DBE6B" ${S(2.5)}/><path d="M-5 0 L-1 4 L6 -4" fill="none" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></g>` : '') + `</g>`;
    g += `</g>`;
  });
  // sign
  const [sx, sy, sw, sh, sfs] = P.sign;
  g += `<path d="M${sx + sw * 0.25} ${sy - 18} V${sy} M${sx + sw * 0.75} ${sy - 18} V${sy}" stroke="${INK}" stroke-width="3"/><rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" rx="${sh * 0.3}" fill="#FF8FA3" ${S(3.5)}/><g transform="translate(${sx + sh * 0.6} ${sy + sh * 0.86}) scale(${sh / 140})">${TO.slice()}</g><text x="${sx + sh * 1.1 + (sw - sh * 1.1) / 2}" y="${sy + sh * 0.68}" text-anchor="middle" font-size="${sfs}" fill="#FFFFFF" class="h" stroke="${INK}" stroke-width="${sfs * 0.1}" paint-order="stroke">셈 빵집</text>`;
  // pento the baker
  const [px, py, pw] = P.pento, ph = pw * 170 / 120, hk = pw / 120;
  const hat = `<g transform="translate(${px} ${py}) scale(${hk})"><path d="M36 38 V22 C22 22 20 2 38 4 C42 -12 78 -12 82 4 C100 2 98 22 84 22 V38 Z" fill="#FFFFFF" ${S(3.5)}/><path d="M36 30 H84" stroke="${INK}" stroke-width="3"/><path d="M50 6 V20 M70 6 V20" stroke="#E6E1D6" stroke-width="3" stroke-linecap="round"/></g>`;
  g += `<g class="chefw" style="--sw: ${pad ? 18 : 9}px"><g class="chef"><foreignObject x="${px}" y="${py}" width="${pw}" height="${ph}" style="overflow: visible"><div xmlns="http://www.w3.org/1999/xhtml">${pentoSvg(pw)}</div></foreignObject>${hat}</g></g>`;
  const [bx, by, bw, bh, bfs] = P.bub;
  g += '<sc-if value="{{none}}" hint-placeholder-val="{{ true }}"><g class="bubw">' + bubble(bx, by, bw, bh, 'left', '{{say}}', bfs) + '</g></sc-if>';
  { // level guide card takes the bubble's place once a bread is picked
    const ch = pad ? 96 : 66, cy = by + bh / 2 - ch / 2, cfs = pad ? 17 : 11, dfs = pad ? 25 : 16, pw = pad ? 150 : 104, ph = pad ? 28 : 19;
    g += '<sc-if value="{{picked}}" hint-placeholder-val="{{ false }}"><g class="bubw">';
    g += '<rect x="' + bx + '" y="' + (cy + 4) + '" width="' + bw + '" height="' + ch + '" rx="' + (pad ? 20 : 13) + '" fill="' + INK + '" opacity=".18"/>';
    g += '<rect x="' + bx + '" y="' + cy + '" width="' + bw + '" height="' + ch + '" rx="' + (pad ? 20 : 13) + '" fill="#FFFFFF" ' + S(pad ? 3.5 : 2.5) + '/>';
    g += '<rect x="' + (bx + (pad ? 14 : 9)) + '" y="' + (cy + (pad ? 12 : 8)) + '" width="' + pw + '" height="' + ph + '" rx="' + ph / 2 + '" fill="#FF7A3D" ' + S(pad ? 2.5 : 1.8) + '/>';
    g += '<text x="' + (bx + (pad ? 14 : 9) + pw / 2) + '" y="' + (cy + (pad ? 12 : 8) + ph * 0.7) + '" text-anchor="middle" font-size="' + cfs + '" fill="#FFFFFF" class="h">{{lvTitle}}</text>';
    g += '<text x="' + (bx + (pad ? 16 : 10)) + '" y="' + (cy + ch - (pad ? 18 : 11)) + '" font-size="' + dfs + '" fill="' + INK + '" class="h">{{desc}}</text>';
    g += '</g></sc-if>'; }
  g = g.replace('%%SPOTS%%', spots);
  // oven
  const [ox, oy, ow, oh] = P.oven, [wx, wy, ww, wh] = P.win;
  g += `<rect x="${ox}" y="${oy}" width="${ow}" height="${oh}" rx="${pad ? 26 : 16}" fill="#8DD9C4" ${S(4)}/><path d="M${ox + 16} ${oy + 10} H${ox + ow - 16}" stroke="#C4F0E3" stroke-width="${pad ? 6 : 4}" stroke-linecap="round"/>`;
  g += `<rect x="${ox + ow * 0.08}" y="${oy + oh}" width="${pad ? 22 : 14}" height="${pad ? 12 : 8}" fill="${INK}"/><rect x="${ox + ow * 0.92 - (pad ? 22 : 14)}" y="${oy + oh}" width="${pad ? 22 : 14}" height="${pad ? 12 : 8}" fill="${INK}"/>`;
  // window: dark glass, warm glow that grows with the level, the chosen loaf inside
  g += `<rect x="${wx}" y="${wy}" width="${ww}" height="${wh}" rx="${pad ? 18 : 12}" fill="#3A2E3F" ${S(3.5)}/>`;
  g += `<clipPath id="ovc${dev}"><rect x="${wx + 2}" y="${wy + 2}" width="${ww - 4}" height="${wh - 4}" rx="${pad ? 16 : 10}"/></clipPath><g clip-path="url(#ovc${dev})">`;
  { const d = pad ? 24 : 15, bx = wx + d, by = wy + d * 0.8, bw = ww - d * 2, bh = wh - d * 1.9, fy = wy + wh;
    g += `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="#2A2030"/>`;
    g += `<path d="M${wx} ${wy} L${bx} ${by} V${by + bh} L${wx} ${fy} Z" fill="#463849"/><path d="M${wx + ww} ${wy} L${bx + bw} ${by} V${by + bh} L${wx + ww} ${fy} Z" fill="#3E3141"/>`;
    g += `<path d="M${wx} ${wy} H${wx + ww} L${bx + bw} ${by} H${bx} Z" fill="#524455"/><path d="M${wx} ${fy} L${bx} ${by + bh} H${bx + bw} L${wx + ww} ${fy} Z" fill="#33283A"/>`;
    g += `<path d="M${bx} ${by} V${by + bh} H${bx + bw} V${by}" fill="none" stroke="#5E4F62" stroke-width="1.5"/>`;
    // glowing heating coils on the ceiling
    const cy1 = wy + d * 0.45; g += `<path d="M${wx + d * 0.7} ${cy1} H${wx + ww - d * 0.7}" stroke="#FF7A3D" stroke-width="${pad ? 5 : 3.5}" stroke-linecap="round" class="coil"/><path d="M${bx + 6} ${by + 6} H${bx + bw - 6}" stroke="#FF9A5C" stroke-width="${pad ? 3.5 : 2.5}" stroke-linecap="round" opacity=".8" class="coil"/>`;
  }
  g += `<ellipse class="heat" cx="${wx + ww / 2}" cy="${wy + wh * 0.62}" rx="${ww * 0.62}" ry="${wh * 0.5}" fill="#FF9A3C" style="opacity: {{heat}}; filter: blur(${pad ? 18 : 10}px)"/>`;
  { const ty = wy + wh * 0.84, tf = ty + (pad ? 12 : 8), tb = ty - (pad ? 16 : 10), ix = pad ? 10 : 6, iz = pad ? 26 : 16;
    // tray top surface (front wide, back narrow), wires, front lip
    g += `<path d="M${wx + ix} ${tf} L${wx + iz} ${tb} H${wx + ww - iz} L${wx + ww - ix} ${tf} Z" fill="#9AA3AE" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`;
    for (let k = 1; k < 6; k++) { const t = k / 6; g += `<path d="M${wx + ix + (ww - ix * 2) * t} ${tf} L${wx + iz + (ww - iz * 2) * t} ${tb}" stroke="#C9D0D8" stroke-width="1.6"/>`; }
    g += `<path d="M${wx + (ix + iz) / 2} ${(tf + tb) / 2} H${wx + ww - (ix + iz) / 2}" stroke="#C9D0D8" stroke-width="1.6"/>`;
    g += `<rect x="${wx + ix}" y="${tf}" width="${ww - ix * 2}" height="${pad ? 8 : 5}" rx="2" fill="#77808C" stroke="${INK}" stroke-width="2.5"/>`;
  }
  const lk = pad ? 0.94 : 0.63;
  TOPICS_OP.forEach((t, i) => { g += `<sc-if value="{{in_t${i}}}" hint-placeholder-val="{{ false }}"><g class="ovart" transform="translate(${wx + ww / 2} ${wy + wh * 0.84 + (pad ? 2 : 1)}) scale(${lk * (i === 1 || i === 2 ? 0.8 : i === 5 ? 0.9 : 1)})">${TO.ART[i]('o' + dev + i)}</g></sc-if>`; });
  g += `<path d="M${wx + ww * 0.12} ${wy + 14} L${wx + ww * 0.32} ${wy + 14} L${wx + ww * 0.12} ${wy + wh * 0.34} Z" fill="#FFFFFF" opacity=".18"/></g>`;
  g += `<rect x="${wx + ww * 0.15}" y="${wy - (pad ? 14 : 9)}" width="${ww * 0.7}" height="${pad ? 10 : 7}" rx="${pad ? 5 : 3.5}" fill="#FFFFFF" ${S(3)}/>`;
  { // "야호!" + sparkles that pop when baking starts
    const cx = wx + ww / 2, cy = wy + (pad ? 34 : 22), f = pad ? 30 : 19;
    g += '<g class="yay"><text x="' + cx + '" y="' + cy + '" text-anchor="middle" font-size="' + f + '" fill="#FFE14D" stroke="' + INK + '" stroke-width="' + (pad ? 5 : 3.5) + '" paint-order="stroke" class="h">야호!</text></g>';
    [[-0.38, 0.32, 0], [0.4, 0.26, 0.15], [-0.3, 0.6, 0.3], [0.36, 0.56, 0.45], [0, 0.42, 0.6]].forEach(([dx2, dy2, dl]) => { const sx = cx + ww * dx2, sy = wy + wh * dy2, r = pad ? 9 : 6;
      g += '<path class="pop" style="animation-delay: ' + dl + 's" d="M' + sx + ' ' + (sy - r) + ' Q' + sx + ' ' + sy + ' ' + (sx + r) + ' ' + sy + ' Q' + sx + ' ' + sy + ' ' + sx + ' ' + (sy + r) + ' Q' + sx + ' ' + sy + ' ' + (sx - r) + ' ' + sy + ' Q' + sx + ' ' + sy + ' ' + sx + ' ' + (sy - r) + ' Z" fill="#FFF3A0" stroke="#FFB020" stroke-width="1.5"/>'; }); }
  // temperature dial: levels 1–5 around the knob
  const [dx, dy, dr, nr, cr, nfs] = P.dial;
  { const R = nr + cr + (pad ? 9 : 7); g += `<circle cx="${dx}" cy="${dy}" r="${R}" fill="none" stroke="#FFFFFF" stroke-width="${pad ? 10 : 6}" stroke-linecap="round" opacity=".55"/>`; }
  // heat arc colour scale behind the numbers
  const ang = (l) => -144 + l * 72;
  for (let l = 0; l < 5; l++) {
    const a = ang(l) * Math.PI / 180, x = dx + nr * Math.sin(a), y = dy - nr * Math.cos(a);
    g += `<g class="{{cls_l${l}}}" role="button" tabindex="0" aria-label="레벨 ${l + 1}" onClick="{{pick_l${l}}}">`;
    g += `<circle class="ring" cx="${r(x)}" cy="${r(y)}" r="${cr + 8}" fill="#FFE14D" style="filter: blur(4px)"/>`;
    g += `<circle class="nb" cx="${r(x)}" cy="${r(y)}" r="${cr}" ${S(3)}/>`;
    g += `<text x="${r(x)}" y="${r(y + nfs * 0.36)}" text-anchor="middle" font-size="${nfs}" class="h nt">${l + 1}</text>`;
    g += `<sc-if value="{{done_l${l}}}" hint-placeholder-val="{{ ${l === 0 || l === 3} }}"><g transform="translate(${r(x + cr * 0.78)} ${r(y - cr * 0.78)}) scale(${pad ? 0.72 : 0.5})"><circle r="12" fill="#FF6F91" ${S(3)}/><path d="M-5 0 L-1 4 L6 -4" fill="none" stroke="#FFFFFF" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></g></sc-if>`;
    g += `</g>`;
  }
  g += `<g class="knob" style="transform: rotate({{knob}}deg)"><circle cx="${dx}" cy="${dy}" r="${dr}" fill="#FFFFFF" ${S(4)}/><circle cx="${dx}" cy="${dy}" r="${dr * 0.72}" fill="#FFE9EE" stroke="${INK}" stroke-width="2.5"/><rect x="${dx - dr * 0.13}" y="${dy - dr * 0.95}" width="${dr * 0.26}" height="${dr * 0.8}" rx="${dr * 0.13}" fill="#E8573A" ${S(2.5)}/></g>`;
  // little thermometer under the dial
  const thy = dy + nr + cr + (pad ? 9 : 7) + (pad ? 24 : 12);
  g += `<g transform="translate(${dx} ${thy})"><path d="M${-nr * 0.55} 0 H${nr * 0.55}" stroke="#FFFFFF" stroke-width="${pad ? 12 : 8}" stroke-linecap="round"/><path class="therm" d="M${-nr * 0.55} 0 H${nr * 0.55}" stroke="#FF6B3D" stroke-width="${pad ? 7 : 4.5}" stroke-linecap="round" pathLength="100" style="stroke-dasharray: {{therm}} 100"/></g>`;
  const svg = `<svg class="{{bakeCls}}" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="position: absolute; left: 0; top: 0">${g}</svg>`;
  const [stx, sty, stw, sth, stfs] = P.start;
  const btn = startBtn(stx, sty, stw, sth, stfs, '#E8573A', '{{goLabel}}').replace('style="position: absolute;', 'style="{{goStyle}} position: absolute;').replace('<a href="Problem.dc.html" class="h press go"', '<div role="button" tabindex="0" onClick="{{bake}}" class="h press go"').replace(/<\/a>$/, '</div>');
  const inner = svg + backBtn(...P.back) + btn + '<a id="go-prob" href="' + (pad ? 'ProblemOp.dc.html' : 'PhoneProblemOp.dc.html') + '" aria-hidden="true" tabindex="-1" style="display: none"></a><div class="bfade {{bakeCls}}" style="position: absolute; left: 0; top: 0; width: ' + W + 'px; height: ' + H + 'px; background: #FFF4E2; opacity: 0; pointer-events: none"></div>';
  const logic = `class Component extends DCLogic {
  renderVals() {
    const st = this.state || {};
    const T = ${JSON.stringify(TOPICS_OP.map((t) => [t.name, t.d]))};
    const DESC = [
      ['1~10까지 세어 보기', '1~20까지 세어 보기', '1~50까지 세어 보기', '1~100까지 세어 보기', '1~1000까지 세어 보기'],
      ['1~10 순서 알기', '1~20 앞뒤 수 찾기', '1~50 사이의 수', '1~100 순서 잇기', '1~1000 큰 수 순서'],
      ['5까지 가르기·모으기', '10까지 가르기·모으기', '10 만들기', '20까지 가르기·모으기', '여러 번 가르기'],
      ['합이 10까지인 덧셈', '합이 20까지인 덧셈', '두 자리 + 한 자리', '두 자리 + 두 자리', '받아올림 있는 덧셈'],
      ['10 안에서 빼기', '20 안에서 빼기', '두 자리 − 한 자리', '두 자리 − 두 자리', '받아내림 있는 뺄셈'],
      ['같은 수 묶어 세기', '2단·5단 곱셈', '3단·4단 곱셈', '6단~9단 곱셈', '곱셈구구 섞어 풀기'],
    ];
    const SH = ['수 세기', '순서', '가르기', '덧셈', '뺄셈', '곱셈'];
    const t = st.t == null ? null : st.t;   // nothing picked yet when the screen opens
    const none = t === null;
    const D = none ? [0, 0, 0, 0, 0] : T[t][1];   // which levels are already baked (any order)
    const first = D.indexOf(0);
    const l = none ? null : st.l == null ? (first < 0 ? 0 : first) : st.l;
    const v = none
      ? { none: true, picked: false, lvTitle: '', desc: '', say: '어떤 빵을 구워 볼까?', goLabel: '식빵을 골라 줘!', goStyle: 'opacity: .5; pointer-events: none;', knob: 0, heat: '0', therm: 0 }
      : { none: false, picked: true, lvTitle: SH[t] + ' · 레벨 ' + (l + 1), desc: DESC[t][l], say: '', goLabel: '레벨 ' + (l + 1) + (D[l] ? ' 다시 굽기' : ' 굽기'), goStyle: '', knob: -144 + l * 72, heat: (0.35 + l * 0.15).toFixed(2), therm: 12 + l * 22 };
    T.forEach((_, i) => { v['cls_t' + i] = 'it' + (i === t ? ' on' : ''); v['pick_t' + i] = () => this.setState({ t: i, l: null }); v['in_t' + i] = i === t; });
    for (let i = 0; i < 5; i++) {
      v['cls_l' + i] = 'lv dl' + (i === l ? ' on' : '') + (D[i] ? ' done' : '');
      v['pick_l' + i] = () => this.setState({ l: i });
      v['done_l' + i] = !!D[i];
    }
    v.bakeCls = st.baking ? 'baking' : '';
    v.bake = () => {
      if (none || st.baking) return;
      const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.setState({ baking: true });
      clearTimeout(this._nav); this._nav = setTimeout(() => { const a = document.getElementById('go-prob'); if (a) a.click(); }, reduce ? 300 : 2900);
    };
    return v;
  }
}`;
  return page('과목 화면 · 셈 빵집 (연산)', W, H, inner, logic);
}

// ================= 퍼즐 탑 =================
// 층 = 사고력 단원 하나. 오른쪽 퍼즐 판: 미리 보기 창 + 레벨 조각 5개 (아무 순서로나 도전).
const TOPICS_TH = [
  { name: '패턴', c: '#FFC845', sd: '#D9A21F', d: [1, 1, 1, 1, 1] },
  { name: '비교와 분류', c: '#FF8A6B', sd: '#D9654A', d: [1, 0, 1, 0, 0] },
  { name: '공간 감각', c: '#5BC0EB', sd: '#3797C2', d: [0, 0, 0, 0, 0] },
  { name: '논리 퍼즐', c: '#A6D84A', sd: '#7FB42A', d: [0, 0, 0, 0, 0] },
  { name: '시계 읽기', c: '#FF9EC4', sd: '#E0779F', d: [0, 0, 0, 0, 0] },
  { name: '시간 알기', c: '#B79CF0', sd: '#9278D6', d: [0, 0, 0, 0, 0] },
];
// tiny face for shapes: eyes + smile + blush, k = size
const mf = (x, y, k) => `<circle cx="${r(x - 3.2 * k)}" cy="${r(y)}" r="${r(1.5 * k)}" fill="${INK}"/><circle cx="${r(x + 3.2 * k)}" cy="${r(y)}" r="${r(1.5 * k)}" fill="${INK}"/><path d="M${r(x - 2 * k)} ${r(y + 2 * k)} Q${r(x)} ${r(y + 4.2 * k)} ${r(x + 2 * k)} ${r(y + 2 * k)}" stroke="${INK}" stroke-width="${r(1.2 * k)}" fill="none" stroke-linecap="round"/><ellipse cx="${r(x - 5.6 * k)}" cy="${r(y + 2 * k)}" rx="${r(1.5 * k)}" ry="${r(0.9 * k)}" fill="#FF8FA3" opacity=".8"/><ellipse cx="${r(x + 5.6 * k)}" cy="${r(y + 2 * k)}" rx="${r(1.5 * k)}" ry="${r(0.9 * k)}" fill="#FF8FA3" opacity=".8"/>`;
const hop = (inner, dl) => `<g class="ph" style="animation-delay: ${dl}s">${inner}</g>`;
const shp = {
  circ: (x, y, s, c) => `<circle cx="${r(x)}" cy="${r(y)}" r="${r(10 * s)}" fill="${c}" ${S(2.5)}/>` + mf(x, y - s, s * 0.85),
  tri: (x, y, s, c) => `<path d="M${r(x)} ${r(y - 12 * s)} L${r(x + 11 * s)} ${r(y + 9 * s)} L${r(x - 11 * s)} ${r(y + 9 * s)} Z" fill="${c}" ${S(2.5)}/>` + mf(x, y + 2.5 * s, s * 0.7),
};
const ICON_TH = [
  // 패턴: ● ▲ ● ▲ ?  (each one hops in turn)
  (s) => hop(shp.circ(-50 * s, 0, s, '#FF8FA3'), 0) + hop(shp.tri(-25 * s, 0, s, '#5BC0EB'), 0.15) + hop(shp.circ(0, 0, s, '#FF8FA3'), 0.3) + hop(shp.tri(25 * s, 0, s, '#5BC0EB'), 0.45) + hop(`<rect x="${r(39 * s)}" y="${r(-13 * s)}" width="${r(24 * s)}" height="${r(26 * s)}" rx="${r(5 * s)}" fill="#FFFFFF" stroke="${INK}" stroke-width="2.5" stroke-dasharray="4 3"/><text x="${r(51 * s)}" y="${r(7.5 * s)}" text-anchor="middle" font-size="${r(19 * s)}" class="h" fill="${INK}">?</text>`, 0.6),
  // 비교와 분류: two baskets, round friends in one and pointy friends in the other
  (s) => [[-32, ['circ', '#FF8FA3'], ['circ', '#FFC845']], [32, ['tri', '#5BC0EB'], ['tri', '#A6D84A']]].map(([bx, a, b], j) =>
    hop(shp[a[0]]((bx - 10) * s, -9 * s, s * 0.8, a[1]) + shp[b[0]]((bx + 10) * s, -9 * s, s * 0.8, b[1]), j * 0.3) +
    `<path d="M${r((bx - 27) * s)} ${r(-1 * s)} H${r((bx + 27) * s)} L${r((bx + 21) * s)} ${r(19 * s)} H${r((bx - 21) * s)} Z" fill="#E7C089" ${S(2.5)}/><path d="M${r((bx - 24) * s)} ${r(6 * s)} H${r((bx + 24) * s)} M${r((bx - 22) * s)} ${r(12.5 * s)} H${r((bx + 22) * s)}" stroke="#C99A5E" stroke-width="1.6"/>`).join(''),
  // 공간 감각: a stack of cube friends
  (s) => { const cube = (x, y, dl) => hop(`<g transform="translate(${r(x)} ${r(y)}) scale(${s})"><path d="M0 -14 L13 -7 L0 0 L-13 -7 Z" fill="#FFFFFF" ${S(2.2 / s)}/><path d="M-13 -7 L0 0 V15 L-13 8 Z" fill="#8EC5FF" ${S(2.2 / s)}/><path d="M13 -7 L0 0 V15 L13 8 Z" fill="#5B8DEF" ${S(2.2 / s)}/>${mf(-6.5, 3.5, 0.55)}</g>`, dl);
    return cube(-26 * s, 12 * s, 0) + cube(0, 12 * s, 0.1) + cube(26 * s, 12 * s, 0.2) + cube(-13 * s, -6 * s, 0.3) + cube(13 * s, -6 * s, 0.4) + cube(0, -24 * s, 0.5); },
  // 논리 퍼즐: tubes with ball friends
  (s) => [[-30, ['#FF8FA3', '#5BC0EB', '#FF8FA3']], [0, ['#5BC0EB', '#FF8FA3']], [30, ['#5BC0EB']]].map(([x, bs], j) => `<path d="M${r((x - 11) * s)} ${r(-30 * s)} V${r(16 * s)} A${r(11 * s)} ${r(11 * s)} 0 0 0 ${r((x + 11) * s)} ${r(16 * s)} V${r(-30 * s)}" fill="#FFFFFF" ${S(2.5)}/>` + hop(bs.map((c, k) => `<circle cx="${r(x * s)}" cy="${r((17 - k * 15.5) * s)}" r="${r(7 * s)}" fill="${c}" stroke="${INK}" stroke-width="2"/>` + mf(x * s, (16.5 - k * 15.5) * s, s * 0.55)).join(''), j * 0.25)).join(''),
  // 시계 읽기: a smiling alarm clock pointing at 3 o'clock, little bells wiggling
  (s) => hop(`<path d="M${r(-18 * s)} ${r(-22 * s)} L${r(-25 * s)} ${r(-29 * s)}" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M${r(18 * s)} ${r(-22 * s)} L${r(25 * s)} ${r(-29 * s)}" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><circle cx="${r(-24 * s)}" cy="${r(-26 * s)}" r="${r(8 * s)}" fill="#FFC845" ${S(2.5)}/><circle cx="${r(24 * s)}" cy="${r(-26 * s)}" r="${r(8 * s)}" fill="#FFC845" ${S(2.5)}/><circle cx="0" cy="0" r="${r(27 * s)}" fill="#FF9EC4" ${S(2.8)}/><circle cx="0" cy="0" r="${r(21 * s)}" fill="#FFFFFF" stroke="${INK}" stroke-width="2"/>` + [0, 90, 180, 270].map((a) => `<path d="M0 ${r(-19 * s)} V${r(-15.5 * s)}" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" transform="rotate(${a})"/>`).join('') + `<path d="M0 0 V${r(-13 * s)} M0 0 H${r(10 * s)}" stroke="#E8573A" stroke-width="3" stroke-linecap="round"/><circle r="${r(2.4 * s)}" fill="${INK}"/>` + mf(-6 * s, 7 * s, s * 0.55) + `<path d="M${r(-14 * s)} ${r(25 * s)} l${r(-4 * s)} ${r(6 * s)} M${r(14 * s)} ${r(25 * s)} l${r(4 * s)} ${r(6 * s)}" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`, 0),
  // 시간 알기: a calendar friend with the sun (오전) and the moon (오후)
  (s) => `<g transform="translate(${r(-44 * s)} ${r(-12 * s)})"><circle r="${r(9 * s)}" fill="#FFC845" ${S(2.5)}/>${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M0 ${r(-12 * s)} V${r(-16 * s)}" stroke="#FFB020" stroke-width="2.5" stroke-linecap="round" transform="rotate(${a})"/>`).join('')}</g><path transform="translate(${r(44 * s)} ${r(-12 * s)})" d="M${r(3 * s)} ${r(-10 * s)} A${r(10 * s)} ${r(10 * s)} 0 1 0 ${r(9 * s)} ${r(5 * s)} A${r(8 * s)} ${r(8 * s)} 0 0 1 ${r(3 * s)} ${r(-10 * s)} Z" fill="#FFE58A" ${S(2.5)}/>` + hop(`<rect x="${r(-25 * s)}" y="${r(-22 * s)}" width="${r(50 * s)}" height="${r(48 * s)}" rx="${r(6 * s)}" fill="#FFFFFF" ${S(2.8)}/><path d="M${r(-25 * s)} ${r(-10 * s)} V${r(-16 * s)} a${r(6 * s)} ${r(6 * s)} 0 0 1 ${r(6 * s)} ${r(-6 * s)} H${r(19 * s)} a${r(6 * s)} ${r(6 * s)} 0 0 1 ${r(6 * s)} ${r(6 * s)} V${r(-10 * s)} Z" fill="#FF6B5B" ${S(2.8)}/><path d="M${r(-13 * s)} ${r(-27 * s)} V${r(-17 * s)} M${r(13 * s)} ${r(-27 * s)} V${r(-17 * s)}" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/><text x="0" y="${r(10 * s)}" text-anchor="middle" font-size="${r(22 * s)}" class="h" fill="${INK}">12</text>` + mf(0, 17 * s, s * 0.55), 0.2),
];
const ICON_K = [1, 1, 0.82, 0.86, 1, 1];
// a puzzle piece outline (unit 100 box, knob on right and top)
const PZ = 'M0 0 H38 A12 12 0 1 1 62 0 H100 V38 A12 12 0 1 1 100 62 V100 H0 Z';
const piece = (x, y, s, fill, extra = '') => `<path transform="translate(${x} ${y}) scale(${s})" d="${PZ}" fill="${fill}" ${extra || S(3.5 / s)}/>`;
const qFriend = (h) => { const w = h * 40 / 48; return `<svg width="${w}" height="${h}" viewBox="0 0 40 48" overflow="visible">${digit('M10 14 C10 3 32 3 32 14 C32 23 21 23 21 31', '#8DCB4F')}<circle cx="21" cy="43" r="6.5" fill="#8DCB4F" stroke="${INK}" stroke-width="3"/>${face(21, 9)}</svg>`; };
const spark = (sx, sy, rr, dl, cls, sw) => `<path class="${cls}" style="animation-delay: ${dl}s" d="M${r(sx)} ${r(sy - rr)} Q${r(sx)} ${r(sy)} ${r(sx + rr)} ${r(sy)} Q${r(sx)} ${r(sy)} ${r(sx)} ${r(sy + rr)} Q${r(sx)} ${r(sy)} ${r(sx - rr)} ${r(sy)} Q${r(sx)} ${r(sy)} ${r(sx)} ${r(sy - rr)} Z" fill="#FFF3A0" stroke="#FFB020" stroke-width="${sw}"/>`;
const check = (x, y, k, c) => `<g transform="translate(${r(x)} ${r(y)}) scale(${k})"><circle r="12" fill="${c}" ${S(2.5)}/><path d="M-5 0 L-1 4 L6 -4" fill="none" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></g>`;

function tower(dev) {
  const pad = dev === 'pad';
  const P = pad ? {
    W: 1180, H: 820, gar: 60, floor: 744,
    pzt: [66, 744, 200, 160, 17], pwn: [22, 80], badge: 16, iconS: 1.12, tag: [150, 40, 23],
    q: [740, 112, 112], bub: [866, 128, 274, 62, 26],
    panel: [724, 290, 422, 300], pwin: [744, 330, 178, 240], pvS: 1.25, pz: 62, pzc: [1034, 440],
    start: [752, 612, 370, 96, 40], back: [28, 74, 60], sign: [104, 72, 224, 64, 34],
  } : {
    W: 844, H: 390, gar: 34, floor: 362,
    pzt: [28, 362, 136, 86, 10], pwn: [12, 40], badge: 10, iconS: 0.58, tag: [108, 24, 14],
    q: [488, 40, 64], bub: [546, 46, 210, 40, 17],
    panel: [490, 128, 326, 178], pwin: [502, 142, 134, 150], pvS: 0.95, pz: 44, pzc: [726, 218],
    start: [506, 318, 296, 44, 22], back: [14, 40, 40], sign: [62, 36, 140, 44, 23],
  };
  const { W, H } = P;
  let g = '';
  // wall with faint puzzle pattern, floor
  g += `<defs><pattern id="pz${dev}" width="80" height="80" patternUnits="userSpaceOnUse"><path d="M0 0 H30 A10 10 0 1 1 50 0 H80 M0 40 H80" fill="none" stroke="#DED3FB" stroke-width="2"/><path d="M40 0 V20 A10 10 0 1 0 40 40 V80" fill="none" stroke="#DED3FB" stroke-width="2"/></pattern>`;
  g += `<linearGradient id="wlit${dev}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF3A0" stop-opacity=".95"/><stop offset="1" stop-color="#FFE14D" stop-opacity=".35"/></linearGradient>`;
  g += `<linearGradient id="cone${dev}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF3A0" stop-opacity=".9"/><stop offset="1" stop-color="#FFE14D" stop-opacity=".15"/></linearGradient></defs>`;
  g += `<rect width="${W}" height="${H}" fill="#F1ECFF"/><rect width="${W}" height="${H}" fill="url(#pz${dev})"/>`;
  g += `<rect x="0" y="${P.floor}" width="${W}" height="${H - P.floor}" fill="#B7A6E6"/><path d="M0 ${P.floor} H${W}" stroke="${INK}" stroke-width="4"/>`;
  for (let x = 60; x < W; x += 140) g += `<path d="M${x} ${P.floor + 10} V${H}" stroke="#A190D6" stroke-width="2.5"/>`;
  // pennant garland across the top
  { const ga = P.gar, half = W / 2, yy = (x) => 6 + ga * 0.34 * Math.sin(Math.PI * ((x % half) / half));
    let d = `M0 ${yy(0)}`; for (let x = 8; x <= W; x += 8) d += ` L${x} ${r(yy(x === W ? W - 0.01 : x))}`;
    g += `<path d="${d}" fill="none" stroke="${INK}" stroke-width="2.5"/>`;
    const PC = ['#FFC845', '#FF8A6B', '#5BC0EB', '#A6D84A', '#B79CF0'], pw = ga * 0.62, step = ga * 0.95;
    for (let i = 0, x = step / 2; x < W - pw / 2; i++, x += step) { const y = yy(x); g += `<path d="M${r(x - pw / 2)} ${r(y)} L${r(x + pw / 2)} ${r(y)} L${r(x)} ${r(y + ga * 0.62)} Z" fill="${PC[i % 5]}" ${S(2.5)}/>`; } }
  // ---------- the tower: big jigsaw pieces like the one in 숫자 마을 ----------
  const [x0, yb, pw, ph, kn] = P.pzt, rows = [[x0, yb - ph, [0, 1, 2]], [x0 + pw / 2, yb - ph * 2, [3, 4]], [x0 + pw, yb - ph * 3, [5]]];
  const cen = x0 + pw * 1.5, sk = pad ? 1 : 0.58;
  g += `<ellipse cx="${cen}" cy="${yb + 4}" rx="${pw * 1.7}" ry="${pad ? 12 : 6}" fill="#8F7CCB" opacity=".45"/>`;
  { // top: flag on the crowning piece, a piece flying in, idea bulb
    const tt = yb - ph * 3, sc = pad ? 0.5 : 0.28;
    g += `<g transform="translate(${cen} ${tt + 2}) scale(${sk})"><path d="M0 0 V-62" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><g class="flagw"><path d="M2 -60 Q24 -68 40 -54 Q24 -40 2 -46 Z" fill="#A6D84A" ${S(3)}/></g></g>`;
    { // five puzzle pieces drifting in the empty space around the tower top
      const FP = pad ? [[108, 214, 0.42, -18, '#B79CF0'], [204, 330, 0.32, 14, '#FFC845'], [548, 206, 0.38, 22, '#5BC0EB'], [644, 326, 0.3, -12, '#FF9EC4'], [470, 150, 0.28, 8, '#A6D84A']]
        : [[66, 118, 0.22, -18, '#B79CF0'], [128, 168, 0.17, 14, '#FFC845'], [340, 112, 0.2, 22, '#5BC0EB'], [408, 164, 0.16, -12, '#FF9EC4'], [292, 78, 0.15, 8, '#A6D84A']];
      FP.forEach(([fx, fy, fs2, rot, c], k) => { g += `<g class="fly" style="animation-duration: ${(2.6 + k * 0.45).toFixed(2)}s; animation-delay: -${(k * 0.7).toFixed(1)}s"><g transform="translate(${fx} ${fy}) rotate(${rot}) scale(${fs2})"><path d="${PZ}" transform="translate(-50 -50)" fill="${c}" ${S(3.2 / fs2)}/></g></g>`; }); }

  }
  const at = [];
  rows.forEach(([rx, ry, ids]) => ids.forEach((id, k) => { at[id] = [rx + k * pw, ry]; }));
  // pieces
  at.forEach(([x, y], i) => {
    const t = TOPICS_TH[i];
    g += `<g class="{{cls_t${i}}}" role="button" tabindex="0" aria-label="${t.name}" onClick="{{pick_t${i}}}"><g class="pl">`;
    g += `<rect x="${x}" y="${y}" width="${pw}" height="${ph}" rx="${pad ? 6 : 4}" fill="${t.c}" ${S(pad ? 3.5 : 2.5)}/>`;
    g += `<path d="M${x + 8} ${y + (pad ? 7 : 4)} H${x + pw - 8}" stroke="#FFFFFF" stroke-width="${pad ? 4 : 2.5}" stroke-linecap="round" opacity=".45"/><rect x="${x + 2}" y="${y + ph - (pad ? 10 : 6)}" width="${pw - 4}" height="${pad ? 8 : 4.5}" fill="${t.sd}" opacity=".5"/>`;
    const [wi, wh] = P.pwn, wx = x + wi, wy = y + (pad ? 16 : 8), ww = pw - wi * 2, dd = pad ? 9 : 5;
    g += `<rect x="${wx}" y="${wy}" width="${ww}" height="${wh}" rx="${pad ? 12 : 7}" fill="#FFFFFF" ${S(pad ? 3 : 2.2)}/>`;
    g += `<path d="M${wx + 2} ${wy + 2} L${wx + dd} ${wy + dd} V${wy + wh - dd} L${wx + 2} ${wy + wh - 2} Z" fill="#E9E1FF"/><path d="M${wx + ww - 2} ${wy + 2} L${wx + ww - dd} ${wy + dd} V${wy + wh - dd} L${wx + ww - 2} ${wy + wh - 2} Z" fill="#E2D8FB"/><path d="M${wx + 2} ${wy + wh - 2} L${wx + dd} ${wy + wh - dd} H${wx + ww - dd} L${wx + ww - 2} ${wy + wh - 2} Z" fill="#D8CCF6"/>`;
    g += `<rect class="sel" x="${wx + 2}" y="${wy + 2}" width="${ww - 4}" height="${wh - 4}" rx="${pad ? 10 : 6}" fill="url(#wlit${dev})"/>`;
    g += `<g transform="translate(${wx + ww / 2} ${wy + wh / 2 + (pad ? 2 : 1)})">${ICON_TH[i](P.iconS * ICON_K[i])}</g>`;
    const [tgw, tgh, tfs] = P.tag, tcx = x + pw / 2, tgy = wy + wh + (pad ? 10 : 5);
    g += `<rect class="btag" x="${r(tcx - tgw / 2)}" y="${r(tgy)}" width="${tgw}" height="${tgh}" rx="${tgh / 2}" fill="#FFFFFF" ${S(pad ? 3 : 2.2)}/><text class="h btt" x="${r(tcx + tgh * 0.18)}" y="${r(tgy + tgh * 0.7)}" text-anchor="middle" font-size="${tfs}" fill="${INK}">${t.name}</text>`;
    g += `<circle cx="${r(tcx - tgw / 2 + 2)}" cy="${r(tgy + tgh / 2)}" r="${r(tgh * 0.5)}" fill="#8E7CF0" ${S(pad ? 3 : 2.2)}/><text x="${r(tcx - tgw / 2 + 2)}" y="${r(tgy + tgh / 2 + tgh * 0.21)}" text-anchor="middle" font-size="${r(tgh * 0.6)}" fill="#FFFFFF" stroke="${INK}" stroke-width="${pad ? 3 : 2.2}" paint-order="stroke" class="h">${i + 1}</text>`;
    if (t.d.every(Boolean)) g += check(tcx + tgw / 2 - 2, tgy + 2, pad ? 0.85 : 0.55, '#3DBE6B');
    g += `<g class="sel">${spark(tcx - tgw / 2 - (pad ? 10 : 6), tgy + (pad ? 2 : 1), pad ? 9 : 5, 0, 'spk', pad ? 2 : 1.4)}${spark(tcx + tgw / 2 + (pad ? 8 : 5), tgy + tgh - (pad ? 2 : 1), pad ? 7 : 4, 0.5, 'spk', pad ? 2 : 1.4)}${spark(wx + ww - (pad ? 12 : 7), wy + (pad ? 12 : 7), pad ? 7 : 4, 1, 'spk', pad ? 2 : 1.4)}</g>`;
    g += `</g></g>`;
  });
  // knobs over the seams (drawn after every piece so they sit on top), each moves with its owner
  const knob = (owner, cx, cy, dir, vert) => { const c = TOPICS_TH[owner].c, o = kn * 0.55, pw2 = kn * 0.67, ph2 = kn * 1.22;
    const circ = vert ? `<circle cx="${r(cx)}" cy="${r(cy + dir * o)}" r="${kn}" fill="${c}" ${S(pad ? 3.5 : 2.5)}/><rect x="${r(cx - ph2 / 2)}" y="${r(dir > 0 ? cy - pw2 : cy)}" width="${r(ph2)}" height="${r(pw2)}" fill="${c}"/>`
      : `<circle cx="${r(cx + dir * o)}" cy="${r(cy)}" r="${kn}" fill="${c}" ${S(pad ? 3.5 : 2.5)}/><rect x="${r(dir > 0 ? cx - pw2 : cx)}" y="${r(cy - ph2 / 2)}" width="${r(pw2)}" height="${r(ph2)}" fill="${c}"/>`;
    return `<g class="{{cls_t${owner}}}" onClick="{{pick_t${owner}}}"><g class="pl">${circ}</g></g>`; };
  g += knob(0, at[1][0], at[0][1] + ph * 0.45, 1) + knob(2, at[2][0], at[0][1] + ph * 0.55, -1) + knob(3, at[4][0], at[3][1] + ph * 0.5, 1);
  g += knob(3, at[3][0] + pw * 0.3, at[3][1] + ph, 1, true) + knob(1, at[1][0] + pw * 0.75, at[1][1], -1, true) + knob(4, at[4][0] + pw * 0.8, at[4][1] + ph, 1, true) + knob(5, at[5][0] + pw * 0.25, at[5][1] + ph, 1, true) + knob(4, at[5][0] + pw * 0.75, at[5][1] + ph, -1, true);
  // sign
  const [sx, sy, sw, sh, sfs] = P.sign;
  g += `<path d="M${sx + sw * 0.25} ${sy - 18} V${sy} M${sx + sw * 0.75} ${sy - 18} V${sy}" stroke="${INK}" stroke-width="3"/><rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" rx="${sh * 0.3}" fill="#8E7CF0" ${S(3.5)}/>${piece(sx + sh * 0.22, sy + sh * 0.24, sh * 0.0052, '#FFC845')}<text x="${sx + sh * 1.1 + (sw - sh * 1.1) / 2}" y="${sy + sh * 0.68}" text-anchor="middle" font-size="${sfs}" fill="#FFFFFF" class="h" stroke="${INK}" stroke-width="${sfs * 0.1}" paint-order="stroke">퍼즐 탑</text>`;
  // ? friend holding a piece: sways side to side, cheers on start
  const [qx, qy, qw] = P.q, qh = qw * 170 / 120;
  g += `<g class="chefw" style="--sw: ${pad ? 16 : 8}px"><g class="chef"><foreignObject x="${qx}" y="${qy}" width="${qw}" height="${qh}" style="overflow: visible"><div xmlns="http://www.w3.org/1999/xhtml">${pentoSvg(qw)}</div></foreignObject></g></g>`;
  const [bx, by, bw, bh, bfs] = P.bub;
  g += '<sc-if value="{{none}}" hint-placeholder-val="{{ true }}"><g class="bubw">' + bubble(bx, by, bw, bh, 'left', '{{say}}', bfs) + '</g></sc-if>';
  { // level guide card replaces the bubble once a floor is picked
    const ch = pad ? 96 : 66, cy = by + bh / 2 - ch / 2, cfs = pad ? 17 : 11, dfs = pad ? 25 : 16, pw = pad ? 190 : 130, ph = pad ? 28 : 19;
    g += '<sc-if value="{{picked}}" hint-placeholder-val="{{ false }}"><g class="bubw">';
    g += '<rect x="' + bx + '" y="' + (cy + 4) + '" width="' + bw + '" height="' + ch + '" rx="' + (pad ? 20 : 13) + '" fill="' + INK + '" opacity=".18"/>';
    g += '<rect x="' + bx + '" y="' + cy + '" width="' + bw + '" height="' + ch + '" rx="' + (pad ? 20 : 13) + '" fill="#FFFFFF" ' + S(pad ? 3.5 : 2.5) + '/>';
    g += '<rect x="' + (bx + (pad ? 14 : 9)) + '" y="' + (cy + (pad ? 12 : 8)) + '" width="' + pw + '" height="' + ph + '" rx="' + ph / 2 + '" fill="#8E7CF0" ' + S(pad ? 2.5 : 1.8) + '/>';
    g += '<text x="' + (bx + (pad ? 14 : 9) + pw / 2) + '" y="' + (cy + (pad ? 12 : 8) + ph * 0.7) + '" text-anchor="middle" font-size="' + cfs + '" fill="#FFFFFF" class="h">{{lvTitle}}</text>';
    g += '<text x="' + (bx + (pad ? 16 : 10)) + '" y="' + (cy + ch - (pad ? 18 : 11)) + '" font-size="' + dfs + '" fill="' + INK + '" class="h">{{desc}}</text>';
    g += '</g></sc-if>'; }
  // ---------- puzzle board: preview window + five level pieces ----------
  const [ox, oy, ow, oh] = P.panel, [wx, wy, ww, wh] = P.pwin;
  g += `<rect x="${ox + 6}" y="${oy + 8}" width="${ow}" height="${oh}" rx="${pad ? 26 : 16}" fill="${INK}" opacity=".15"/>`;
  g += `<rect x="${ox}" y="${oy}" width="${ow}" height="${oh}" rx="${pad ? 26 : 16}" fill="#C3B4FF" ${S(4)}/><path d="M${ox + 16} ${oy + 10} H${ox + ow - 16}" stroke="#E3DBFF" stroke-width="${pad ? 6 : 4}" stroke-linecap="round"/>`;
  [[ox + 14, oy + 14], [ox + ow - 14, oy + 14], [ox + 14, oy + oh - 14], [ox + ow - 14, oy + oh - 14]].forEach(([x, y]) => { g += `<circle cx="${x}" cy="${y}" r="${pad ? 4.5 : 3}" fill="#9C8AE8" stroke="${INK}" stroke-width="1.5"/>`; });
  // preview window: a little lit stage
  g += `<rect x="${wx}" y="${wy}" width="${ww}" height="${wh}" rx="${pad ? 18 : 12}" fill="#FFFFFF" ${S(3.5)}/>`;
  g += `<clipPath id="pvc${dev}"><rect x="${wx + 2}" y="${wy + 2}" width="${ww - 4}" height="${wh - 4}" rx="${pad ? 16 : 10}"/></clipPath><g clip-path="url(#pvc${dev})">`;
  { const d = pad ? 22 : 14, ix = wx + d, iy = wy + d * 0.8, iw = ww - d * 2, ih = wh - d * 1.9, fy = wy + wh;
    g += `<rect x="${ix}" y="${iy}" width="${iw}" height="${ih}" fill="#F4F0FF"/>`;
    g += `<path d="M${wx} ${wy} L${ix} ${iy} V${iy + ih} L${wx} ${fy} Z" fill="#E6DDFF"/><path d="M${wx + ww} ${wy} L${ix + iw} ${iy} V${iy + ih} L${wx + ww} ${fy} Z" fill="#DFD5FC"/>`;
    g += `<path d="M${wx} ${wy} H${wx + ww} L${ix + iw} ${iy} H${ix} Z" fill="#ECE6FF"/><path d="M${wx} ${fy} L${ix} ${iy + ih} H${ix + iw} L${wx + ww} ${fy} Z" fill="#D3C6F5"/>`;
    g += `<path d="M${ix} ${iy} V${iy + ih} H${ix + iw} V${iy}" fill="none" stroke="#CFC2F5" stroke-width="1.5"/>`;
    // spotlight cone when something is picked
    g += `<sc-if value="{{picked}}" hint-placeholder-val="{{ false }}"><path class="cone" d="M${wx + ww * 0.36} ${wy} H${wx + ww * 0.64} L${wx + ww * 0.92} ${wy + wh * 0.84} H${wx + ww * 0.08} Z" fill="url(#cone${dev})"/></sc-if>`;
    // round stage
    const sy0 = wy + wh * 0.8, srx = ww * 0.4, sry = pad ? 14 : 9, sth = pad ? 10 : 6;
    g += `<path d="M${wx + ww / 2 - srx} ${sy0} V${sy0 + sth} A${srx} ${sry} 0 0 0 ${wx + ww / 2 + srx} ${sy0 + sth} V${sy0} Z" fill="#B7A6E6" ${S(2.5)}/><ellipse cx="${wx + ww / 2}" cy="${sy0}" rx="${srx}" ry="${sry}" fill="#FFFFFF" ${S(2.5)}/>`;
    const acy = sy0 - (pad ? 46 : 30);
    TOPICS_TH.forEach((t, i) => { g += `<sc-if value="{{in_t${i}}}" hint-placeholder-val="{{ false }}"><g class="pvart" transform="translate(${wx + ww / 2} ${acy})">${ICON_TH[i](P.pvS * ICON_K[i])}</g></sc-if>`; });
    const qk = pad ? 0.62 : 0.42;
    g += `<sc-if value="{{none}}" hint-placeholder-val="{{ true }}"><g class="ph"><g transform="translate(${r(wx + ww / 2 - 50 * qk)} ${r(acy - 50 * qk)}) scale(${qk})"><path d="${PZ}" fill="#FFFFFF" stroke="#9C8AE8" stroke-width="${3 / qk * 0.7}" stroke-dasharray="9 7" stroke-linejoin="round"/><text x="50" y="68" text-anchor="middle" font-size="52" class="h" fill="#9C8AE8">?</text></g></g></sc-if>`;
    g += `<path d="M${wx + ww * 0.1} ${wy + 12} L${wx + ww * 0.3} ${wy + 12} L${wx + ww * 0.1} ${wy + wh * 0.3} Z" fill="#FFFFFF" opacity=".5"/>`;
  }
  g += `</g>`;
  { // "야호!" + sparkles that pop when the challenge starts
    const cx = wx + ww / 2, cy = wy + (pad ? 38 : 24), f = pad ? 30 : 19;
    g += '<g class="yay"><text x="' + cx + '" y="' + cy + '" text-anchor="middle" font-size="' + f + '" fill="#FFE14D" stroke="' + INK + '" stroke-width="' + (pad ? 5 : 3.5) + '" paint-order="stroke" class="h">야호!</text></g>';
    [[-0.36, 0.3, 0], [0.38, 0.24, 0.15], [-0.3, 0.58, 0.3], [0.34, 0.54, 0.45], [0, 0.44, 0.6]].forEach(([a, b, dl]) => { g += spark(cx + ww * a, wy + wh * b, pad ? 9 : 6, dl, 'pop', 1.5); }); }
  // five level pieces: 3 on top, 2 below, any order
  const LC = ['#FF9EC4', '#FFB070', '#FFD84D', '#7FD3A0', '#7FB8FF'], ps = P.pz, gp = pad ? 4 : 3, [pcx, pcy] = P.pzc;
  const pos = [0, 1, 2].map((k) => [pcx - (ps * 3 + gp * 2) / 2 + k * (ps + gp), pcy - ps - gp / 2 + ps * 0.06]).concat([0, 1].map((k) => [pcx - (ps * 2 + gp) / 2 + k * (ps + gp), pcy + gp / 2 + ps * 0.06]));
  pos.forEach(([x, y], l) => {
    const sc = ps / 100;
    g += `<g class="{{cls_l${l}}}" role="button" tabindex="0" aria-label="레벨 ${l + 1}" onClick="{{pick_l${l}}}" style="--pc: ${LC[l]}">`;
    g += `<rect class="ring" x="${r(x - 8)}" y="${r(y - 8 - ps * 0.12)}" width="${r(ps * 1.12 + 16)}" height="${r(ps * 1.12 + 16)}" rx="16" fill="#FFE14D" style="filter: blur(7px)"/>`;
    g += `<g class="pzb" style="animation-delay: ${l * 0.08}s"><path class="pb" transform="translate(${r(x)} ${r(y)}) scale(${sc})" d="${PZ}" ${S(3 / sc)}/>`;
    g += `<text x="${r(x + ps / 2)}" y="${r(y + ps * 0.68)}" text-anchor="middle" font-size="${r(ps * 0.52)}" class="h pnt">${l + 1}</text>`;
    g += `<sc-if value="{{done_l${l}}}" hint-placeholder-val="{{ ${l === 0 || l === 2} }}">${check(x + ps * 0.86, y + ps * 0.14, pad ? 0.7 : 0.5, '#FF6F91')}</sc-if></g>`;
    g += `</g>`;
  });
  const svg = `<svg class="{{bakeCls}}" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="position: absolute; left: 0; top: 0">${g}</svg>`;
  const [stx, sty, stw, sth, stfs] = P.start;
  const btn = startBtn(stx, sty, stw, sth, stfs, '#34B67A', '{{goLabel}}').replace('style="position: absolute;', 'style="{{goStyle}} position: absolute;').replace('<a href="Problem.dc.html" class="h press go"', '<div role="button" tabindex="0" onClick="{{bake}}" class="h press go"').replace(/<\/a>$/, '</div>');
  const inner = svg + backBtn(...P.back) + btn + '<a id="go-prob" href="' + (pad ? 'ProblemThink.dc.html' : 'PhoneProblemThink.dc.html') + '" aria-hidden="true" tabindex="-1" style="display: none"></a><div class="bfade {{bakeCls}}" style="position: absolute; left: 0; top: 0; width: ' + W + 'px; height: ' + H + 'px; background: #F1ECFF; opacity: 0; pointer-events: none"></div>';
  const logic = `class Component extends DCLogic {
  renderVals() {
    const st = this.state || {};
    const T = ${JSON.stringify(TOPICS_TH.map((t) => [t.name, t.d]))};
    const DESC = [
      ['두 가지 모양 되풀이', '세 가지 모양 되풀이', '색과 모양이 함께 바뀌는 규칙', '수가 커지는 규칙', '나만의 규칙 만들기'],
      ['길이·크기 비교하기', '무게·넓이 비교하기', '한 가지 기준으로 나누기', '두 가지 기준으로 나누기', '나누고 세어 보기'],
      ['위·아래·왼쪽·오른쪽 알기', '모양 조각 맞추기', '쌓기나무 세어 보기', '돌리고 뒤집어 보기', '거울에 비친 모양 찾기'],
      ['모양이 나타내는 수 찾기', '무거운 순서 알아내기', '조건에 맞는 친구 찾기', '화살표 따라 길 찾기', '모양이 나타내는 수 찾기 2'],
      ['몇 시 읽기', '몇 시 30분 읽기', '5분 단위로 읽기', '1분 단위로 읽기', '걸린 시간 알기'],
      ['아침·낮·저녁·밤 알기', '몇 시간 뒤 알기', '몇 시간 전, 30분 뒤 알기', '걸린 시간 비교하기', '요일 알기'],
    ];
    const t = st.t == null ? null : st.t;   // nothing picked when the screen opens
    const none = t === null;
    const D = none ? [0, 0, 0, 0, 0] : T[t][1];   // cleared levels, any order
    const first = D.indexOf(0);
    const l = none ? null : st.l == null ? (first < 0 ? 0 : first) : st.l;
    const v = none
      ? { none: true, picked: false, lvTitle: '', desc: '', say: '어떤 퍼즐을 풀어 볼까?', goLabel: '퍼즐을 골라 줘!', goStyle: 'opacity: .5; pointer-events: none;' }
      : { none: false, picked: true, lvTitle: T[t][0] + ' · 레벨 ' + (l + 1), desc: DESC[t][l], say: '', goLabel: '레벨 ' + (l + 1) + (D[l] ? ' 다시 시작' : ' 시작'), goStyle: '' };
    T.forEach((_, i) => { v['cls_t' + i] = 'it fl' + (i === t ? ' on' : ''); v['pick_t' + i] = () => this.setState({ t: i, l: null }); v['in_t' + i] = i === t; });
    for (let i = 0; i < 5; i++) {
      v['cls_l' + i] = 'pz' + (i === l ? ' on' : '') + (D[i] ? ' done' : '') + (none ? ' idle' : '');
      v['pick_l' + i] = () => { if (!none) this.setState({ l: i }); };
      v['done_l' + i] = !!D[i];
    }
    v.bakeCls = st.baking ? 'baking' : '';
    v.bake = () => {
      if (none || st.baking) return;
      const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.setState({ baking: true });
      clearTimeout(this._nav); this._nav = setTimeout(() => { const a = document.getElementById('go-prob'); if (a) a.click(); }, reduce ? 300 : 2900);
    };
    return v;
  }
}`;
  return page('과목 화면 · 퍼즐 탑 (사고력)', W, H, inner, logic);
}

fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'Subject.dc.html'), bakery('pad'));
fs.writeFileSync(path.join(OUT, 'PhoneSubject.dc.html'), bakery('phone'));
fs.writeFileSync(path.join(OUT, 'SubjectThink.dc.html'), tower('pad'));
fs.writeFileSync(path.join(OUT, 'PhoneSubjectThink.dc.html'), tower('phone'));
module.exports = { bakery, tower };
console.log('ok');
