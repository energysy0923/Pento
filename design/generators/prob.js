// Problem screens: 연산 (셈 빵집) and 사고력 (퍼즐 탑), tablet + phone.
const fs = require('fs');
const path = require('path');
const C = require('./chars.js');
const TO = require('./toast.js');
const OUT = process.argv[2] || 'out';
const INK = '#1F2A44';
const S = (w = 3.5) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const r = (n) => Math.round(n * 10) / 10;
const pentoSvg = (w) => C.svg('pento', w, r(w * 170 / 120));
const PZ = 'M0 0 H38 A12 12 0 1 1 62 0 H100 V38 A12 12 0 1 1 100 62 V100 H0 Z';
const spark = (sx, sy, rr, dl, cls, sw = 1.6, fill = '#FFF3A0') => `<path class="${cls}" style="animation-delay: ${dl}s" d="M${r(sx)} ${r(sy - rr)} Q${r(sx)} ${r(sy)} ${r(sx + rr)} ${r(sy)} Q${r(sx)} ${r(sy)} ${r(sx)} ${r(sy + rr)} Q${r(sx)} ${r(sy)} ${r(sx - rr)} ${r(sy)} Q${r(sx)} ${r(sy)} ${r(sx)} ${r(sy - rr)} Z" fill="${fill}" stroke="#FFB020" stroke-width="${sw}"/>`;
const mf = (x, y, k) => `<circle cx="${r(x - 3.2 * k)}" cy="${r(y)}" r="${r(1.5 * k)}" fill="${INK}"/><circle cx="${r(x + 3.2 * k)}" cy="${r(y)}" r="${r(1.5 * k)}" fill="${INK}"/><path d="M${r(x - 2 * k)} ${r(y + 2 * k)} Q${r(x)} ${r(y + 4.2 * k)} ${r(x + 2 * k)} ${r(y + 2 * k)}" stroke="${INK}" stroke-width="${r(1.2 * k)}" fill="none" stroke-linecap="round"/><ellipse cx="${r(x - 5.6 * k)}" cy="${r(y + 2 * k)}" rx="${r(1.5 * k)}" ry="${r(0.9 * k)}" fill="#FF8FA3" opacity=".8"/><ellipse cx="${r(x + 5.6 * k)}" cy="${r(y + 2 * k)}" rx="${r(1.5 * k)}" ry="${r(0.9 * k)}" fill="#FF8FA3" opacity=".8"/>`;
const shp = {
  circ: (x, y, s, c) => `<circle cx="${r(x)}" cy="${r(y)}" r="${r(10 * s)}" fill="${c}" ${S(2.5 + s * 0.4)}/>` + mf(x, y - s, s * 0.85),
  tri: (x, y, s, c) => `<path d="M${r(x)} ${r(y - 12 * s)} L${r(x + 11 * s)} ${r(y + 9 * s)} L${r(x - 11 * s)} ${r(y + 9 * s)} Z" fill="${c}" ${S(2.5 + s * 0.4)}/>` + mf(x, y + 2.5 * s, s * 0.7),
};

const CSS = `
body{margin:0}
.h{font-family:'Do Hyeon',sans-serif;font-weight:400}
${C.css.replace(/body\{margin:0\}\n?/, '').replace(/\.paper\{[^}]*\}\n?/, '').replace(/\.h\{[^}]*\}\n?/, '')}
${TO.CSS}
.press{cursor:pointer;transition:transform .12s}.press:active{transform:translateY(3px)}
.go{animation:gopulse 1.8s ease-in-out infinite}@keyframes gopulse{0%,100%{transform:scale(1)}50%{transform:scale(1.04)}}
.bubw{animation:bubw 2.4s ease-in-out infinite;transform-box:fill-box;transform-origin:0% 60%}@keyframes bubw{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-4px) rotate(-1.2deg)}}
.chefw{animation:chefsw 4.8s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}@keyframes chefsw{0%,100%{transform:translateX(calc(var(--sw) * -1)) rotate(-4deg)}25%{transform:translateX(0) rotate(0)}50%{transform:translateX(var(--sw)) rotate(4deg)}75%{transform:translateX(0) rotate(0)}}
.chef .body{animation:none}.chef{animation:bob 2.4s ease-in-out infinite}
.still .tb{animation:none}
.cur{animation:curb 1.2s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}@keyframes curb{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
.halo{animation:halo 1.6s ease-in-out infinite}@keyframes halo{0%,100%{opacity:.55}50%{opacity:1}}
.ph{transform-box:fill-box;transform-origin:50% 100%;animation:phop 1.6s ease-in-out infinite}@keyframes phop{0%,60%,100%{transform:translateY(0)}30%{transform:translateY(-6px)}}
.qm{animation:qm 1.4s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 50%}@keyframes qm{0%,100%{transform:scale(1)}50%{transform:scale(1.12) rotate(-6deg)}}
.fly{animation:fly 3s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 50%}@keyframes fly{0%,100%{transform:translate(0,0) rotate(0)}50%{transform:translate(6px,-8px) rotate(10deg)}}
.ink{stroke-dasharray:1;stroke-dashoffset:0;animation:inkd 1.1s ease-out .3s both}@keyframes inkd{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
.ch .cb{fill:#FFFFFF;transition:fill .2s}.ch.on .cb{fill:#FFE14D}.ch.right .cb{fill:#B8EBC8}.ch.no .cb{fill:#FFD9C7}.cg{transform-box:fill-box;transform-origin:50% 100%;transition:transform .2s}.ch.on .cg{animation:chb 1.2s ease-in-out infinite}@keyframes chb{0%,100%{transform:translateY(-4px)}50%{transform:translateY(-9px)}}.ch.no .cg{animation:shake .45s ease-in-out 2}@keyframes shake{0%,100%{transform:translateX(0)}25%{transform:translateX(-7px) rotate(-4deg)}75%{transform:translateX(7px) rotate(4deg)}}.slotin{animation:okpop .35s cubic-bezier(.3,1.7,.5,1) both;transform-box:fill-box;transform-origin:50% 50%}.cheer .slotin{animation:cheer .5s ease-in-out infinite}
.tool{cursor:pointer}.tool .tb0{fill:#FFFFFF}.tool.on .tb0{fill:#FFE14D}
.hintw{opacity:.55}
.spk{transform-box:fill-box;transform-origin:50% 50%;animation:spk 1.5s ease-in-out infinite}@keyframes spk{0%,100%{transform:scale(.4) rotate(0);opacity:.4}50%{transform:scale(1.15) rotate(20deg);opacity:1}}
.okw{opacity:0;pointer-events:none;transition:opacity .3s}.okw.show{opacity:1}
.okw.show .okc{animation:okpop .5s cubic-bezier(.3,1.7,.5,1) both}@keyframes okpop{from{transform:scale(.4)}to{transform:scale(1)}}
.okc{transform-box:fill-box;transform-origin:50% 50%}
.okw.show .pop{animation:pop .8s ease-out infinite}.pop{opacity:0;transform-box:fill-box;transform-origin:50% 50%}@keyframes pop{0%{opacity:0;transform:scale(.2)}40%{opacity:1;transform:scale(1.2) rotate(30deg)}100%{opacity:0;transform:scale(.6) rotate(60deg)}}
.cheer .chefw{animation:chefyay .55s ease-in-out infinite}.cheer .chef{animation:none}@keyframes chefyay{0%,100%{transform:translateY(0) scale(1.06,.93)}35%{transform:translateY(-26px) scale(.96,1.06) rotate(-8deg)}60%{transform:translateY(-28px) rotate(8deg)}}
.cheer .pic .tb,.cheer .pic .ph{animation:cheer .5s ease-in-out infinite}@keyframes cheer{0%,100%{transform:translateY(0) scale(1.06,.92)}45%{transform:translateY(-24%) scale(.95,1.07) rotate(-4deg)}60%{transform:translateY(-26%) rotate(4deg)}}
@media (prefers-reduced-motion: reduce){.bubw,.chefw,.chef,.go,.cur,.halo,.ph,.qm,.fly,.ink,.spk,.tb{animation:none}}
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

// ---------- shared pieces ----------
const closeBtn = (x, y, s, href) => `<a href="${href}" aria-label="그만하고 돌아가기" class="press" style="position: absolute; left: ${x}px; top: ${y}px; width: ${s}px; height: ${s}px; box-sizing: border-box; display: flex; align-items: center; justify-content: center; background: #FFFFFF; border: 3px solid ${INK}; border-radius: ${s * 0.32}px; box-shadow: 0 4px 0 ${INK}"><svg width="${s * 0.42}" height="${s * 0.42}" viewBox="0 0 24 24" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></a>`;
const hit = (x, y, w, h, label, on, extra = '') => `<div role="button" tabindex="0" aria-label="${label}" onClick="{{${on}}}" class="press" style="position: absolute; left: ${x}px; top: ${y}px; width: ${w}px; height: ${h}px; ${extra}"></div>`;
const card = (x, y, w, h, rx, fill, sw = 3.5, sh = 5) => `<rect x="${x + 2}" y="${y + sh}" width="${w}" height="${h}" rx="${rx}" fill="${INK}" opacity=".16"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" ${S(sw)}/>`;
const speaker = (x, y, s, bg) => `<g transform="translate(${x} ${y})"><rect width="${s}" height="${s}" rx="${s * 0.28}" fill="${bg}" ${S(3)}/><g transform="translate(${s * 0.16} ${s * 0.16}) scale(${s * 0.68 / 24})"><path d="M4 9h4l5-4v14l-5-4H4z" fill="#FFFFFF" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/></g></g>`;
const toolIcon = {
  pen: `<path d="M4 20l4-1 11-11-3-3L5 16l-1 4z" fill="#5CC08A" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><path d="M14 6l3 3" stroke="${INK}" stroke-width="2.2"/>`,
  era: `<path d="M14 4l6 6-9 9H6l-3-3z" fill="#7FB8FF" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><path d="M9 9l6 6" stroke="${INK}" stroke-width="2.2"/>`,
  clr: `<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13" fill="#FFD0C4" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`,
};
// tools column (svg) + hit areas (html)
function tools(x, y, s, gap, fs, pad) {
  let g = '', h = '';
  [['pen', '연필', 'tool_pen', 'pick_pen'], ['era', '지우개', 'tool_era', 'pick_era'], ['clr', '다 지우기', 'tool_clr', 'clear']].forEach(([k, lab, cls, on], i) => {
    const ty = y + i * (s + gap);
    g += `<g class="{{${cls}}}"><rect x="${x + 2}" y="${ty + 4}" width="${s}" height="${s}" rx="${s * 0.3}" fill="${INK}"/><rect class="tb0" x="${x}" y="${ty}" width="${s}" height="${s}" rx="${s * 0.3}" ${S(pad ? 3 : 2.4)}/>`;
    g += `<g transform="translate(${x + s * 0.27} ${ty + s * (pad ? 0.12 : 0.1)}) scale(${s * 0.46 / 24})">${toolIcon[k]}</g><text x="${x + s / 2}" y="${ty + s * 0.86}" text-anchor="middle" font-size="${fs}" class="h" fill="${INK}">${lab}</text></g>`;
    h += hit(x, ty, s, s, lab, on);
  });
  return [g, h];
}
// handwriting box: notebook grid, dashed border, kid's strokes (shown when written)
function writeBox(x, y, s, color, strokes, hintTxt, fs) {
  let g = `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="${s * 0.12}" fill="#FFFBF2"/>`;
  for (let k = 1; k < 4; k++) g += `<path d="M${x + s * k / 4} ${y + 4} V${y + s - 4} M${x + 4} ${y + s * k / 4} H${x + s - 4}" stroke="${color}" stroke-opacity=".14" stroke-width="2"/>`;
  g += `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="${s * 0.12}" fill="none" stroke="${color}" stroke-width="${s > 150 ? 4 : 3}" stroke-dasharray="${s > 150 ? '12 9' : '8 6'}"/>`;
  g += `<sc-if value="{{written}}" hint-placeholder-val="{{ true }}"><g transform="translate(${x} ${y}) scale(${s / 200})">${strokes.map((d) => `<path class="ink" pathLength="1" d="${d}" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}</g></sc-if>`;
  g += `<sc-if value="{{blank}}" hint-placeholder-val="{{ false }}"><g class="hintw"><path d="M${x + s * 0.5} ${y + s * 0.3} l${s * 0.1} ${s * 0.1} l-${s * 0.26} ${s * 0.26} l-${s * 0.13} ${s * 0.03} l${s * 0.03} -${s * 0.13} Z" fill="none" stroke="${color}" stroke-width="3" stroke-linejoin="round"/><text x="${x + s / 2}" y="${y + s * 0.86}" text-anchor="middle" font-size="${fs}" class="h" fill="${color}">${hintTxt}</text></g></sc-if>`;
  return g;
}
const chip = (x, y, w, h, fs, inner, btnW, lab = '다시 쓰기') => `<sc-if value="{{written}}" hint-placeholder-val="{{ true }}"><g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h * 0.32}" fill="#EEF7E0" ${S(3)}/>${inner}<rect x="${x + w - btnW - h * 0.14}" y="${y + h * 0.14}" width="${btnW}" height="${h * 0.72}" rx="${h * 0.22}" fill="#FFFFFF" ${S(2.5)}/><text x="${x + w - btnW / 2 - h * 0.14}" y="${y + h * 0.5 + fs * 0.34}" text-anchor="middle" font-size="${fs * 0.9}" class="h" fill="${INK}">${lab}</text></g></sc-if>`;
// big "done" button (html) + correct banner
const doneBtn = (x, y, w, h, fs, bg, label) => `<div role="button" tabindex="0" onClick="{{done}}" class="h press go" style="position: absolute; left: ${x}px; top: ${y}px; width: ${w}px; height: ${h}px; box-sizing: border-box; display: flex; align-items: center; justify-content: center; gap: ${fs * 0.3}px; background: ${bg}; color: #FFFFFF; border: 3px solid ${INK}; border-radius: ${h * 0.32}px; box-shadow: 0 ${h * 0.08}px 0 ${INK}; font-size: ${fs}px; {{doneStyle}}"><svg width="${fs * 0.85}" height="${fs * 0.85}" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#FFFFFF" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg><span>${label}</span></div>`;
function okBanner(cx, cy, w, h, fs, txt, color, hole = 'okCls', good = true) {
  let g = `<g class="okw {{${hole}}}"><g class="okc"><rect x="${cx - w / 2 + 3}" y="${cy - h / 2 + 6}" width="${w}" height="${h}" rx="${h * 0.4}" fill="${INK}" opacity=".2"/><rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" rx="${h * 0.4}" fill="#FFFFFF" ${S(4)}/>`;
  g += `<circle cx="${cx - w / 2 + h * 0.62}" cy="${cy}" r="${h * 0.32}" fill="${color}" ${S(3)}/>` + (good ? `<path d="M${cx - w / 2 + h * 0.46} ${cy + 1} l${h * 0.12} ${h * 0.12} l${h * 0.22} -${h * 0.24}" fill="none" stroke="#FFFFFF" stroke-width="${h * 0.08}" stroke-linecap="round" stroke-linejoin="round"/>` : `<text x="${cx - w / 2 + h * 0.62}" y="${cy + h * 0.17}" text-anchor="middle" font-size="${h * 0.46}" class="h" fill="#FFFFFF">!</text>`);
  g += `<text x="${cx + h * 0.4}" y="${cy + fs * 0.36}" text-anchor="middle" font-size="${fs}" class="h" fill="${INK}">${txt}</text></g>`;
  if (good) [[-0.5, -0.9, 0], [0.48, -0.8, 0.15], [-0.56, 0.8, 0.3], [0.52, 0.86, 0.45], [0, -1.05, 0.6]].forEach(([a, b, dl]) => { g += spark(cx + w * a, cy + h * b, h * 0.2, dl, 'pop', 2); });
  return g + '</g>';
}
const logicFor = (n, right) => `class Component extends DCLogic {
  renderVals() {
    const st = this.state || {};
    const sel = st.sel == null ? null : st.sel, res = st.res || null;
    const v = { none: sel === null, okCls: res === 'ok' ? 'show' : '', noCls: res === 'no' ? 'show' : '', rootCls: res === 'ok' ? 'cheer' : '',
      doneStyle: sel === null || res === 'ok' ? 'opacity: .5; pointer-events: none;' : '',
      done: () => { if (sel !== null) this.setState({ res: sel === ${right} ? 'ok' : 'no' }); } };
    for (let i = 0; i < ${n}; i++) {
      v['sel_' + i] = sel === i;
      v['cls_c' + i] = 'ch' + (sel === i ? ' on' : '') + (sel === i && res === 'ok' ? ' right' : '') + (sel === i && res === 'no' ? ' no' : '');
      v['pick_c' + i] = () => { if (res !== 'ok') this.setState({ sel: i, res: null }); };
    }
    return v;
  }
}`;

// answer by choosing: a slot that fills with the pick, big choice tiles, a check button
const shpSq = (x, y, s, c) => `<rect x="${r(x - 10 * s)}" y="${r(y - 10 * s)}" width="${r(20 * s)}" height="${r(20 * s)}" rx="${r(3 * s)}" fill="${c}" ${S(2.5 + s * 0.4)}/>` + mf(x, y - s, s * 0.85);
function choiceAnswer(dev, A, o) {
  const pad = dev === 'pad', [x, y, w, h] = A;
  let g = '', html = '';
  g += `<defs><pattern id="nb${dev}" width="${pad ? 28 : 18}" height="${pad ? 28 : 18}" patternUnits="userSpaceOnUse"><path d="M0 0 H${pad ? 28 : 18} M0 0 V${pad ? 28 : 18}" stroke="${INK}" stroke-opacity=".07" stroke-width="2"/></pattern></defs>`;
  g += card(x, y, w, h, pad ? 26 : 16, '#FFFFFF', pad ? 3.5 : 2.5, pad ? 5 : 3) + `<rect x="${x + 2}" y="${y + 2}" width="${w - 4}" height="${h - 4}" rx="${pad ? 24 : 14}" fill="url(#nb${dev})"/>`;
  // top line: lead text + answer slot
  const ss = pad ? 128 : 72, sy = y + (pad ? 30 : 12), lfs = pad ? 64 : 36;
  const leadW = o.leadW * (pad ? 1 : 0.56), total = leadW + (pad ? 18 : 10) + ss, lx = x + (w - total) / 2, sx = lx + leadW + (pad ? 18 : 10);
  g += o.lead(lx, sy + ss / 2, lfs, pad);
  g += `<rect x="${sx}" y="${sy}" width="${ss}" height="${ss}" rx="${ss * 0.2}" fill="#FFFBF2" stroke="${o.color}" stroke-width="${pad ? 4 : 3}" stroke-dasharray="${pad ? '12 8' : '7 5'}"/>`;
  g += `<sc-if value="{{none}}" hint-placeholder-val="{{ true }}"><g class="qm"><text x="${sx + ss / 2}" y="${sy + ss * 0.7}" text-anchor="middle" font-size="${ss * 0.56}" class="h" fill="${o.color}" opacity=".6">?</text></g></sc-if>`;
  o.opts.forEach((op, i) => { g += `<sc-if value="{{sel_${i}}}" hint-placeholder-val="{{ false }}"><g class="slotin">${op(sx + ss / 2, sy + ss / 2, ss / 100)}</g></sc-if>`; });
  // choice tiles
  const n = o.opts.length, ts = pad ? (n > 3 ? 100 : 112) : (n > 3 ? 56 : 62), tg = pad ? 20 : 12, ty = sy + ss + (pad ? 40 : 16), tx0 = x + (w - (n * ts + (n - 1) * tg)) / 2;
  if (pad) g += `<text x="${x + w / 2}" y="${ty - (pad ? 12 : 5)}" text-anchor="middle" font-size="${pad ? 18 : 11}" fill="#7A7F8C">알맞은 것을 골라 보세요</text>`;
  o.opts.forEach((op, i) => { const tx = tx0 + i * (ts + tg);
    g += `<g class="{{cls_c${i}}}"><g class="cg"><rect x="${tx + 2}" y="${ty + (pad ? 6 : 4)}" width="${ts}" height="${ts}" rx="${ts * 0.24}" fill="${INK}"/><rect class="cb" x="${tx}" y="${ty}" width="${ts}" height="${ts}" rx="${ts * 0.24}" ${S(pad ? 3.5 : 2.5)}/>${op(tx + ts / 2, ty + ts / 2, ts / 100)}</g></g>`;
    html += hit(tx, ty, ts, ts, o.names[i], 'pick_c' + i); });
  // feedback banners + check button
  g += okBanner(x + w / 2, y + h * (pad ? 0.36 : 0.32), pad ? 360 : 220, pad ? 86 : 50, pad ? 38 : 22, '딩동댕! 맞았어', '#3DBE6B', 'okCls', true);
  g += okBanner(x + w / 2, y + h * (pad ? 0.36 : 0.32), pad ? 400 : 240, pad ? 86 : 50, pad ? 32 : 19, '아깝다! 다시 골라 볼까?', '#FF9A3C', 'noCls', false);
  html += doneBtn(x + (pad ? 24 : 14), y + h - (pad ? 104 : 58), w - (pad ? 48 : 28), pad ? 80 : 44, pad ? 34 : 20, o.btn, '정답 확인');
  return [g, html];
}

// ================= 연산: 셈 빵집 =================
function problemOp(dev) {
  const pad = dev === 'pad';
  const W = pad ? 1180 : 844, H = pad ? 820 : 390;
  const P = pad ? {
    awn: 60, back: [28, 74, 60], sign: [104, 72, 250, 64, 30], prog: [420, 132, 66, 0.34],
    q: [36, 152, 1110, 76], qfs: 32, pic: [36, 250, 560, 476], ans: [616, 250, 530, 476],
  } : {
    awn: 34, back: [14, 40, 40], sign: [62, 36, 160, 44, 20], prog: [262, 80, 56, 0.22],
    q: [14, 92, 816, 42], qfs: 19, pic: [14, 144, 392, 236], ans: [416, 144, 414, 236],
  };
  let g = '';
  g += `<rect width="${W}" height="${H}" fill="#FFF4E2"/>`;
  for (let x = 0; x < W; x += (pad ? 60 : 36)) g += `<rect x="${x}" y="0" width="${pad ? 30 : 18}" height="${H}" fill="#FFE9CC" opacity=".7"/>`;
  const aw = P.awn, n = Math.ceil(W / (aw * 1.1)), step = W / n;
  for (let i = 0; i < n; i++) { const x = i * step; g += `<path d="M${r(x)} 0 H${r(x + step)} V${aw * 0.62} A${r(step / 2)} ${aw * 0.38} 0 0 1 ${r(x)} ${aw * 0.62} Z" fill="${i % 2 ? '#FFFFFF' : '#FF8FA3'}" ${S(3)}/>`; }
  // title sign
  const [sx, sy, sw, sh, sfs] = P.sign;
  g += `<path d="M${sx + sw * 0.25} ${sy - 18} V${sy} M${sx + sw * 0.75} ${sy - 18} V${sy}" stroke="${INK}" stroke-width="3"/><rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" rx="${sh * 0.3}" fill="#FF8FA3" ${S(3.5)}/><g transform="translate(${sx + sh * 0.6} ${sy + sh * 0.86}) scale(${sh / 140})">${TO.slice()}</g><text x="${sx + sh * 1.1 + (sw - sh * 1.1) / 2}" y="${sy + sh * 0.68}" text-anchor="middle" font-size="${sfs}" fill="#FFFFFF" class="h" stroke="${INK}" stroke-width="${sfs * 0.1}" paint-order="stroke">덧셈 · 레벨 2</text>`;
  // progress: 10 bread slices (baked = done, bouncing = now, dashed = to go)
  { const [px, py, ps, pk] = P.prog, cur = 3;
    for (let i = 0; i < 10; i++) { const x = px + i * ps;
      if (i < cur) g += `<g class="still">${TO.slice(x, py, pk)}</g>`;
      else if (i === cur) g += `<circle class="halo" cx="${x}" cy="${py - 40 * pk * 1.2}" r="${62 * pk}" fill="#FFE14D" style="filter: blur(${pad ? 6 : 4}px)"/><g class="cur"><g class="still">${TO.slice(x, py, pk * 1.18)}</g></g>`;
      else g += `<path transform="translate(${x} ${py}) scale(${pk})" d="${TO.SL}" fill="#FFFFFF" fill-opacity=".7" stroke="#C9A27A" stroke-width="${3 / pk}" stroke-dasharray="${8 / pk} ${6 / pk}"/>`;
    }
    g += `<text x="${px + 10 * ps - ps * 0.3}" y="${py - (pad ? 8 : 4)}" font-size="${pad ? 22 : 14}" class="h" fill="#B9794A">4 / 10</text>`; }
  // question card
  { const [qx, qy, qw, qh] = P.q, s = qh * 0.74;
    g += card(qx, qy, qw, qh, qh * 0.3, '#FFFFFF', pad ? 3.5 : 2.5, pad ? 5 : 3) + speaker(qx + (qh - s) / 2, qy + (qh - s) / 2, s, '#FFC845');
    g += `<text x="${qx + qh + (pad ? 10 : 6)}" y="${qy + qh / 2 + P.qfs * 0.36}" font-size="${P.qfs}" class="h" fill="${INK}">식빵 <tspan fill="#E8573A">3</tspan>개와 식빵 <tspan fill="#E8573A">4</tspan>개가 있어요. 모두 몇 개일까요?</text>`; }
  // picture: a little bakery counter with two plates of bread
  { const [x, y, w, h] = P.pic, k = pad ? 1 : 0.56;
    g += card(x, y, w, h, pad ? 26 : 16, '#FFF9EE', pad ? 3.5 : 2.5, pad ? 5 : 3);
    // mini awning on the panel
    const m = 8, ms = (w - 4) / m, ah = pad ? 34 : 18;
    g += `<clipPath id="pc${dev}"><rect x="${x + 2}" y="${y + 2}" width="${w - 4}" height="${h - 4}" rx="${pad ? 24 : 14}"/></clipPath><g clip-path="url(#pc${dev})">`;
    for (let i = 0; i < m; i++) { const ax = x + 2 + i * ms; g += `<path d="M${r(ax)} ${y} H${r(ax + ms)} V${r(y + ah * 0.6)} A${r(ms / 2)} ${r(ah * 0.4)} 0 0 1 ${r(ax)} ${r(y + ah * 0.6)} Z" fill="${i % 2 ? '#FFFFFF' : '#FF8FA3'}" ${S(pad ? 2.5 : 2)}/>`; }
    // counter
    const cy = y + h * (pad ? 0.58 : 0.68), bk = pad ? 1.12 : 1, ct = pad ? 30 : 16, cf = pad ? 64 : 30;
    g += `<path d="M${x + 14} ${cy + ct} L${x + 40 * k} ${cy} H${x + w - 40 * k} L${x + w - 14} ${cy + ct} Z" fill="#E2AA74" ${S(pad ? 3 : 2.2)}/><rect x="${x + 14}" y="${cy + ct}" width="${w - 28}" height="${cf}" fill="#C98B5A" ${S(pad ? 3 : 2.2)}/>`;
    for (let i = 1; i < 6; i++) g += `<path d="M${r(x + 14 + (w - 28) * i / 6)} ${cy + ct + 4} V${cy + ct + cf - 4}" stroke="#B57847" stroke-width="2"/>`;
    g += `</g>`;
    // plates + bread
    const pl = (pcx, rx0, xs0) => { const rx = rx0 * bk, xs = xs0.map((v) => v * bk); return `<g transform="translate(${pcx} ${cy + ct * 0.55})"><ellipse cx="3" cy="${8 * k}" rx="${rx + 4}" ry="${12 * k}" fill="#8A5A33" opacity=".25"/><ellipse cx="0" cy="0" rx="${rx}" ry="${14 * k}" fill="#FFFFFF" ${S(pad ? 3 : 2.2)}/><ellipse cx="0" cy="1" rx="${rx * 0.72}" ry="${9 * k}" fill="#F6F1EA" stroke="#E6DCD0" stroke-width="2"/></g>` + `<g class="pic">${xs.map((dx) => TO.slice(pcx + dx * k, cy + ct * 0.55 + 2 * k, 0.6 * k * bk)).join('')}</g>`; };
    const lx = x + w * 0.28, rx2 = x + w * 0.7;
    g += pl(lx, 100 * k, [-46, 0, 46]) + pl(rx2, 120 * k, [-66, -22, 22, 66]);
    g += `<g transform="translate(${(lx + rx2) / 2 - 6 * k} ${cy - (pad ? 104 : 60) * k})"><circle r="${20 * k}" fill="#FFFFFF" ${S(pad ? 3 : 2.2)}/><path d="M0 ${-9 * k} V${9 * k} M${-9 * k} 0 H${9 * k}" stroke="#E8573A" stroke-width="${pad ? 5 : 3.4}" stroke-linecap="round"/></g>`;
    // price-tag counts on the counter front
    [[lx, '3개'], [rx2, '4개']].forEach(([tx, t]) => { const tw = pad ? 76 : 44, th = pad ? 34 : 20, ty = cy + ct + (cf - th) / 2; g += `<rect x="${tx - tw / 2}" y="${ty}" width="${tw}" height="${th}" rx="${th * 0.3}" fill="#FFFFFF" ${S(pad ? 2.5 : 2)}/><text x="${tx}" y="${ty + th * 0.72}" text-anchor="middle" font-size="${pad ? 24 : 14}" class="h" fill="${INK}">${t}</text>`; });
    // pento the baker with a tip
    const pw = pad ? 84 : 40, ph = pw * 170 / 120, ppx = pad ? x + 24 : x + 14, ppy = pad ? y + h - ph - 14 : y + (pad ? 0 : 24), hk = pw / 120;
    const hat = `<g transform="translate(${ppx} ${ppy}) scale(${hk})"><path d="M36 38 V22 C22 22 20 2 38 4 C42 -12 78 -12 82 4 C100 2 98 22 84 22 V38 Z" fill="#FFFFFF" ${S(3.5)}/><path d="M36 30 H84" stroke="${INK}" stroke-width="3"/></g>`;
    g += `<g class="chefw" style="--sw: ${pad ? 6 : 3}px"><g class="chef"><foreignObject x="${ppx}" y="${ppy}" width="${pw}" height="${ph}" style="overflow: visible"><div xmlns="http://www.w3.org/1999/xhtml">${pentoSvg(pw)}</div></foreignObject>${hat}</g></g>`;
    const bx = ppx + pw + (pad ? 14 : 8), bw = pad ? 250 : 150, bh = pad ? 50 : 28, by = pad ? ppy + 56 : ppy + 12;
    g += `<g class="bubw"><rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="${bh / 2}" fill="#FFFFFF" ${S(pad ? 3 : 2.2)}/><path d="M${bx + 2} ${by + bh * 0.62} L${bx - (pad ? 14 : 8)} ${by + bh * 0.8} L${bx + 6} ${by + bh * 0.36}" fill="#FFFFFF" ${S(pad ? 3 : 2.2)}/><rect x="${bx + 3}" y="${by + bh * 0.36}" width="8" height="${bh * 0.3}" fill="#FFFFFF"/><text x="${bx + bw / 2}" y="${by + bh / 2 + (pad ? 8 : 5)}" text-anchor="middle" font-size="${pad ? 22 : 13}" class="h" fill="${INK}">하나씩 손가락으로 세어 봐!</text></g>`;
  }
  // answer: notebook card, equation, pencil box, tools, done
  const [ag, html] = choiceAnswer(dev, P.ans, { color: '#E8573A', btn: '#E8573A', leadW: 236,
    lead: (lx, cy, fs) => `<text x="${lx}" y="${cy + fs * 0.36}" font-size="${fs}" class="h" fill="${INK}">3 + 4 =</text>`,
    names: ['5', '6', '7', '8'],
    opts: [5, 6, 7, 8].map((v) => (cx, cy, k) => `<text x="${cx}" y="${cy + 22 * k}" text-anchor="middle" font-size="${62 * k}" class="h" fill="${INK}">${v}</text>`) });
  g += ag;
  const svg = `<svg class="{{rootCls}}" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="position: absolute; left: 0; top: 0">${g}</svg>`;
  return page('문제 화면 · 연산 (셈 빵집)', W, H, svg + closeBtn(...P.back, pad ? 'Subject.dc.html' : 'PhoneSubject.dc.html') + html, logicFor(4, 2));
}

// ================= 사고력: 퍼즐 탑 =================
function problemThink(dev) {
  const pad = dev === 'pad';
  const W = pad ? 1180 : 844, H = pad ? 820 : 390;
  const P = pad ? {
    gar: 60, back: [28, 74, 60], sign: [104, 72, 250, 64, 30], prog: [424, 92, 64, 0.4],
    q: [36, 152, 1110, 76], qfs: 32, pic: [36, 250, 560, 476], ans: [616, 250, 530, 476],
  } : {
    gar: 34, back: [14, 40, 40], sign: [62, 36, 160, 44, 20], prog: [262, 52, 54, 0.26],
    q: [14, 92, 816, 42], qfs: 19, pic: [14, 144, 392, 236], ans: [416, 144, 414, 236],
  };
  let g = '';
  g += `<defs><pattern id="pz${dev}" width="80" height="80" patternUnits="userSpaceOnUse"><path d="M0 0 H30 A10 10 0 1 1 50 0 H80 M0 40 H80" fill="none" stroke="#DED3FB" stroke-width="2"/><path d="M40 0 V20 A10 10 0 1 0 40 40 V80" fill="none" stroke="#DED3FB" stroke-width="2"/></pattern></defs>`;
  g += `<rect width="${W}" height="${H}" fill="#F1ECFF"/><rect width="${W}" height="${H}" fill="url(#pz${dev})"/>`;
  { const ga = P.gar, half = W / 2, yy = (x) => 6 + ga * 0.34 * Math.sin(Math.PI * ((x % half) / half));
    let d = `M0 ${yy(0)}`; for (let x = 8; x <= W; x += 8) d += ` L${x} ${r(yy(x === W ? W - 0.01 : x))}`;
    g += `<path d="${d}" fill="none" stroke="${INK}" stroke-width="2.5"/>`;
    const PC = ['#FFC845', '#FF8A6B', '#5BC0EB', '#A6D84A', '#B79CF0'], pw = ga * 0.62, st = ga * 0.95;
    for (let i = 0, x = st / 2; x < W - pw / 2; i++, x += st) { const y = yy(x); g += `<path d="M${r(x - pw / 2)} ${r(y)} L${r(x + pw / 2)} ${r(y)} L${r(x)} ${r(y + ga * 0.62)} Z" fill="${PC[i % 5]}" ${S(2.5)}/>`; } }
  const [sx, sy, sw, sh, sfs] = P.sign;
  g += `<path d="M${sx + sw * 0.25} ${sy - 18} V${sy} M${sx + sw * 0.75} ${sy - 18} V${sy}" stroke="${INK}" stroke-width="3"/><rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" rx="${sh * 0.3}" fill="#8E7CF0" ${S(3.5)}/><path transform="translate(${sx + sh * 0.22} ${sy + sh * 0.24}) scale(${sh * 0.0052})" d="${PZ}" fill="#FFC845" ${S(3.5 / (sh * 0.0052))}/><text x="${sx + sh * 1.1 + (sw - sh * 1.1) / 2}" y="${sy + sh * 0.68}" text-anchor="middle" font-size="${sfs}" fill="#FFFFFF" class="h" stroke="${INK}" stroke-width="${sfs * 0.1}" paint-order="stroke">패턴 · 레벨 1</text>`;
  // progress: 10 puzzle pieces
  { const [px, py, ps, pk] = P.prog, cur = 2, LC = ['#FF9EC4', '#FFB070', '#7FE0D0', '#A6E07A', '#7FB8FF'];
    for (let i = 0; i < 10; i++) { const x = px + i * ps, sc = pk * 0.9;
      if (i < cur) g += `<path transform="translate(${x} ${py}) scale(${sc})" d="${PZ}" fill="${LC[i % 5]}" ${S(3 / sc)}/>`;
      else if (i === cur) g += `<circle class="halo" cx="${x + 50 * sc}" cy="${py + 50 * sc}" r="${70 * sc}" fill="#FFE14D" style="filter: blur(${pad ? 6 : 4}px)"/><g class="cur"><path transform="translate(${x} ${py}) scale(${sc})" d="${PZ}" fill="#FFE14D" ${S(3 / sc)}/><text x="${x + 50 * sc}" y="${py + 72 * sc}" text-anchor="middle" font-size="${60 * sc}" class="h" fill="${INK}">3</text></g>`;
      else g += `<path transform="translate(${x} ${py}) scale(${sc})" d="${PZ}" fill="#FFFFFF" fill-opacity=".7" stroke="#9C8AE8" stroke-width="${2.5 / sc}" stroke-dasharray="${7 / sc} ${5 / sc}"/>`;
    }
    g += `<text x="${px + 10 * ps}" y="${py + (pad ? 34 : 22)}" font-size="${pad ? 22 : 14}" class="h" fill="#7A68D8">3 / 10</text>`; }
  { const [qx, qy, qw, qh] = P.q, s = qh * 0.74;
    g += card(qx, qy, qw, qh, qh * 0.3, '#FFFFFF', pad ? 3.5 : 2.5, pad ? 5 : 3) + speaker(qx + (qh - s) / 2, qy + (qh - s) / 2, s, '#B79CF0');
    g += `<text x="${qx + qh + (pad ? 10 : 6)}" y="${qy + qh / 2 + P.qfs * 0.36}" font-size="${P.qfs}" class="h" fill="${INK}">규칙을 찾아 <tspan fill="#8E7CF0">?</tspan> 자리에 올 모양을 골라 보세요.</text>`; }
  // picture: pattern track on a puzzle board
  { const [x, y, w, h] = P.pic, k = pad ? 1 : 0.6;
    g += card(x, y, w, h, pad ? 26 : 16, '#C3B4FF', pad ? 3.5 : 2.5, pad ? 5 : 3) + `<path d="M${x + 16} ${y + 10} H${x + w - 16}" stroke="#E3DBFF" stroke-width="${pad ? 6 : 4}" stroke-linecap="round"/>`;
    const tile = pad ? 76 : 50, gap = pad ? 8 : 6, n = 6, tx0 = x + (w - (n * tile + (n - 1) * gap)) / 2, ty = y + (pad ? 110 : 40);
    g += `<rect x="${tx0 - (pad ? 14 : 8)}" y="${ty - (pad ? 14 : 8)}" width="${n * tile + (n - 1) * gap + (pad ? 28 : 16)}" height="${tile + (pad ? 28 : 16)}" rx="${pad ? 20 : 12}" fill="#F4F0FF" ${S(pad ? 3 : 2.2)}/>`;
    const seq = ['circ', 'tri', 'circ', 'tri', 'circ'];
    let pic = '';
    for (let i = 0; i < n; i++) { const tx = tx0 + i * (tile + gap), cx = tx + tile / 2, cy = ty + tile / 2;
      if (i < 5) { g += `<rect x="${tx}" y="${ty}" width="${tile}" height="${tile}" rx="${tile * 0.2}" fill="#FFFFFF" ${S(pad ? 3 : 2.2)}/>`; pic += `<g class="ph" style="animation-delay: ${(i * 0.18).toFixed(2)}s">${shp[seq[i]](cx, cy + 2 * k, 2.3 * k, seq[i] === 'circ' ? '#FF8FA3' : '#5BC0EB')}</g>`; }
      else g += `<rect x="${tx}" y="${ty}" width="${tile}" height="${tile}" rx="${tile * 0.2}" fill="#FFF7D6" stroke="#8E7CF0" stroke-width="${pad ? 3.5 : 2.5}" stroke-dasharray="${pad ? '9 6' : '6 4'}"/><g class="qm"><text x="${cx}" y="${cy + tile * 0.24}" text-anchor="middle" font-size="${tile * 0.66}" class="h" fill="#8E7CF0">?</text></g>`;
    }
    g += `<g class="pic">${pic}</g>`;
    // drifting pieces + pento with a tip
    [[x + w * 0.82, y + h * 0.5, 0.3, 20, '#FFC845'], [x + w * 0.92, y + h * 0.74, 0.22, -14, '#FF9EC4'], [x + w * 0.6, y + h * 0.86, 0.2, 10, '#A6D84A']].forEach(([fx, fy, fs2, rot, c], i) => { const s2 = fs2 * k; g += `<g class="fly" style="animation-delay: -${i * 0.8}s"><g transform="translate(${r(fx)} ${r(fy)}) rotate(${rot}) scale(${r(s2)})"><path d="${PZ}" transform="translate(-50 -50)" fill="${c}" ${S(3.2 / s2)}/></g></g>`; });
    const pw = pad ? 96 : 50, ph = pw * 170 / 120, ppx = x + (pad ? 34 : 18), ppy = y + h - ph - (pad ? 18 : 10);
    g += `<g class="chefw" style="--sw: ${pad ? 6 : 3}px"><g class="chef"><foreignObject x="${ppx}" y="${ppy}" width="${pw}" height="${ph}" style="overflow: visible"><div xmlns="http://www.w3.org/1999/xhtml">${pentoSvg(pw)}</div></foreignObject></g></g>`;
    const bx = ppx + pw + (pad ? 14 : 8), bw = pad ? 270 : 158, bh = pad ? 50 : 28, by = ppy + (pad ? 46 : 8);
    g += `<g class="bubw"><rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="${bh / 2}" fill="#FFFFFF" ${S(pad ? 3 : 2.2)}/><path d="M${bx + 2} ${by + bh * 0.62} L${bx - (pad ? 14 : 8)} ${by + bh * 0.8} L${bx + 6} ${by + bh * 0.36}" fill="#FFFFFF" ${S(pad ? 3 : 2.2)}/><rect x="${bx + 3}" y="${by + bh * 0.36}" width="8" height="${bh * 0.3}" fill="#FFFFFF"/><text x="${bx + bw / 2}" y="${by + bh / 2 + (pad ? 8 : 5)}" text-anchor="middle" font-size="${pad ? 22 : 13}" class="h" fill="${INK}">동그라미 다음엔 뭐였지?</text></g>`;
  }
  const [ag, html] = choiceAnswer(dev, P.ans, { color: '#8E7CF0', btn: '#34B67A', leadW: 0,
    lead: () => '',
    names: ['동그라미', '세모', '네모'],
    opts: [(cx, cy, k) => shp.circ(cx, cy + 2 * k, 3.1 * k, '#FF8FA3'), (cx, cy, k) => shp.tri(cx, cy + 2 * k, 3.1 * k, '#5BC0EB'), (cx, cy, k) => shpSq(cx, cy + 2 * k, 2.9 * k, '#FFC845')] });
  g += ag;
  const svg = `<svg class="{{rootCls}}" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="position: absolute; left: 0; top: 0">${g}</svg>`;
  return page('문제 화면 · 사고력 (퍼즐 탑)', W, H, svg + closeBtn(...P.back, pad ? 'SubjectThink.dc.html' : 'PhoneSubjectThink.dc.html') + html, logicFor(3, 1));
}

fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'ProblemOp.dc.html'), problemOp('pad'));
fs.writeFileSync(path.join(OUT, 'PhoneProblemOp.dc.html'), problemOp('phone'));
fs.writeFileSync(path.join(OUT, 'ProblemThink.dc.html'), problemThink('pad'));
fs.writeFileSync(path.join(OUT, 'PhoneProblemThink.dc.html'), problemThink('phone'));
