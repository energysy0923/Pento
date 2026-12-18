// 과목 화면 · 셈 빵집 (연산), 광택 스타일. 앱이 쓰는 이름(cls_t*, pick_l*, bake, #go-prob …)은 예전 화면과 같음.
// 구성은 기존 Subject와 같음: 진열장 6칸(단원) → 오븐 다이얼 5개(레벨) → 굽기 버튼. 선 대신 색 면·광택.
//   node design/generators/subjclean.js -> design/screens/Subject.dc.html, PhoneSubject.dc.html
const fs = require('fs');
const path = require('path');
const { css: charCss, CH } = require('./chars.js');
const K = require('./gloss.js');

const UNITS = ['수 세기', '순서', '가르기', '덧셈', '뺄셈', '곱셈'];
const DESC = [
  ['1~10까지 세어 보기', '1~20까지 세어 보기', '1~50까지 세어 보기', '1~100까지 세어 보기', '1~1000까지 세어 보기'],
  ['1~10 순서 알기', '1~20 앞뒤 수 찾기', '1~50 사이의 수', '1~100 순서 잇기', '1~1000 큰 수 순서'],
  ['5까지 가르기·모으기', '10까지 가르기·모으기', '10 만들기', '20까지 가르기·모으기', '여러 번 가르기'],
  ['합이 10까지인 덧셈', '합이 20까지인 덧셈', '두 자리 + 한 자리', '두 자리 + 두 자리', '받아올림 있는 덧셈'],
  ['10 안에서 빼기', '20 안에서 빼기', '두 자리 − 한 자리', '두 자리 − 두 자리', '받아내림 있는 뺄셈'],
  ['같은 수 묶어 세기', '2단·5단 곱셈', '3단·4단 곱셈', '6단~9단 곱셈', '곱셈구구 섞어 풀기'],
];
const DONE = [[1, 1, 1, 1, 1], [1, 1, 1, 1, 1], [1, 0, 1, 1, 0], [1, 0, 0, 1, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]]; // sample progress, as in the old design
const INKB = '#2B3560';
const HAT = '<path d="M34 40 V24 C20 24 18 4 36 6 C40 -10 80 -10 84 6 C102 4 100 24 86 24 V40 Z" fill="#FFFFFF"/><path d="M74 -4 C84 -2 92 4 92 14 C96 18 98 22 86 24 V40 H76 Z" fill="#E6E9F2"/><path d="M34 32 H86" stroke="#D5DAE6" stroke-width="2.5"/><path d="M42 10 C46 4 52 2 58 3" stroke="#E6E9F2" stroke-width="3.4" fill="none" stroke-linecap="round"/>';

/** the little scene for a unit: bottom centre at cx, sb; k = scale */
function scene(u, cx, sb, k) {
  const t = (dx, w, o) => { const h = Math.round(w * k * 118 / 124); return K.toast(Math.round(cx + dx * k - (w * k) / 2), Math.round(sb - h), Math.round(w * k), o); };
  const op = (dx, dy, sym, a, b) => K.opBadge(Math.round(cx + dx * k - 15 * k), Math.round(sb + dy * k), Math.round(30 * k), sym, a, b);
  if (u === 0) return t(-60, 58, { d: 0 }) + t(0, 58, { d: 0.2 }) + t(60, 58, { d: 0.4 });
  if (u === 1) return t(-58, 42, { d: 0 }) + t(-6, 58, { d: 0.2 }) + t(58, 78, { d: 0.4 });
  if (u === 2) { const w = Math.round(120 * k), h = Math.round(w * 108 / 152); return K.loaf(Math.round(cx - 22 * k - w / 2), sb - h, w) + t(58, 44, { d: 0.3 }); }
  if (u === 3) return t(-50, 60, { d: 0 }) + op(0, -46, '+', '#FF9A7A', '#F2663F') + t(50, 60, { d: 0.3 });
  if (u === 4) return t(-50, 60, { d: 0 }) + op(0, -46, '−', '#5C9BFF', '#2F6BF0') + t(50, 60, { d: 0.3, style: ' opacity: .35;' });
  return t(-66, 44, { d: 0 }) + t(-34, 44, { d: 0.15 }) + op(0, -40, '×', '#C49BFF', '#9A63F2') + t(34, 44, { d: 0.3 }) + t(66, 44, { d: 0.45 });
}

function board(pad) {
  const W = pad ? 1180 : 844, H = pad ? 820 : 390;
  const G = pad
    ? { awn: 56, scal: 66, back: [28, 72, 60], title: [104, 70, 236, 64, 32], cab: [36, 150, 660, 632], fr: 22, plank: 196, plankH: 20, pill: [34, 42, 178, 22], k: 1.2,
      pento: [752, 92, 96], desc: [864, 104, 280, 116, 26, 19], oven: [728, 262, 414, 322], win: [752, 318, 196, 222], dial: [1036, 426, 84, 50], prog: [972, 548, 150, 12], go: [744, 606, 382, 92, 34], floor: 748 }
    : { awn: 30, scal: 38, back: [14, 40, 40], title: [62, 38, 150, 42, 20], cab: [14, 82, 452, 298], fr: 12, plank: 92, plankH: 10, pill: [15, 26, 122, 13], k: 0.64,
      pento: [486, 34, 50], desc: [552, 40, 278, 70, 16, 12], oven: [482, 120, 348, 184], win: [496, 140, 124, 150], dial: [734, 212, 54, 32], prog: [694, 284, 88, 8], go: [492, 318, 338, 54, 21], floor: 372 };
  const [cbx, cby, cbw, cbh] = G.cab, fr = G.fr, ix = cbx + fr, iy = cby + fr, iw = cbw - fr * 2, ih = cbh - fr * 2, rowH = ih / 2, colW = iw / 3;
  let g = '';
  // floor + awning
  g += `<div aria-hidden="true" style="position: absolute; left: 0; top: ${G.floor}px; width: ${W}px; height: ${H - G.floor}px; background: linear-gradient(180deg, #E8A868, #D48C4E); box-shadow: inset 0 ${pad ? 6 : 3}px 0 #F2BF85"></div>`;
  { let a = ''; const n = Math.ceil(W / G.scal); for (let i = 0; i < n; i++) a += `<span style="position: absolute; left: ${i * G.scal}px; top: 0; width: ${G.scal}px; height: ${G.awn}px; border-radius: 0 0 ${G.scal / 2}px ${G.scal / 2}px; background: ${i % 2 ? 'linear-gradient(180deg, #FFFFFF, #F4EEF2)' : 'linear-gradient(180deg, #FFB4C4, #FF8AA3)'}"></span>`;
    g += `<div aria-hidden="true" style="position: absolute; left: 0; top: 0; width: ${W}px; height: ${G.awn}px; filter: drop-shadow(0 ${pad ? 6 : 3}px 0 rgba(214, 150, 120, .25))">${a}</div>`; }
  // back + title
  { const [x, y, s] = G.back; g += `<a href="Home.dc.html" aria-label="숫자 마을로" class="press" style="position: absolute; left: ${x}px; top: ${y}px; width: ${s}px; height: ${s}px; box-sizing: border-box; border-radius: 50%; background: #FFFFFF; box-shadow: 0 ${pad ? 5 : 3}px 0 #F0D7B4; display: flex; align-items: center; justify-content: center; cursor: pointer"><svg width="${s * 0.42}" height="${s * 0.42}" viewBox="0 0 24 24" fill="none" stroke="#C7A27A" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></a>`; }
  { const [x, y, w, h, fs] = G.title; g += `<div style="position: absolute; left: ${x}px; top: ${y}px; width: ${w}px; height: ${h}px; box-sizing: border-box; padding-left: ${h * 1.1}px; display: flex; align-items: center; ${K.candy('#FF9A7A', '#F2663F', '#C94A27', pad, 0.5, h)}"><span class="gl" style="left: 8%; width: 84%"></span>${K.toast(Math.round(h * 0.18), Math.round(h * 0.12), Math.round(h * 0.78), { cls: '' })}<h1 style="position: relative; margin: 0; font: ${fs}px/1 'Jua', sans-serif; color: #FFFFFF">셈 빵집</h1></div>`; }
  // cabinet
  g += `<div aria-hidden="true" style="position: absolute; left: ${cbx}px; top: ${cby}px; width: ${cbw}px; height: ${cbh}px; border-radius: ${pad ? 36 : 22}px; background: linear-gradient(180deg, #EEB574, #D08A4C); box-shadow: 0 ${pad ? 10 : 6}px 0 #B06E36, 0 ${pad ? 18 : 10}px ${pad ? 28 : 14}px rgba(120, 70, 20, .25), inset 0 ${pad ? 6 : 3}px 0 #F6CB92"></div>`;
  g += `<div aria-hidden="true" style="position: absolute; left: ${ix}px; top: ${iy}px; width: ${iw}px; height: ${ih}px; border-radius: ${pad ? 24 : 14}px; background: linear-gradient(180deg, #FFEBD0, #FFF6E6 40%); box-shadow: inset 0 ${pad ? 10 : 5}px ${pad ? 14 : 7}px rgba(176, 110, 54, .25)"></div>`;
  const [pd, ph, pw, pfs] = G.pill;
  for (let r = 0; r < 2; r++) {
    const top = iy + r * rowH, py = top + G.plank;
    g += `<div aria-hidden="true" style="position: absolute; left: ${ix}px; top: ${py}px; width: ${iw}px; height: ${G.plankH}px; background: linear-gradient(180deg, #F2BC80, #DA9658); box-shadow: 0 ${pad ? 6 : 3}px 0 #C27D41"></div>`;
    for (let c = 0; c < 3; c++) {
      const u = r * 3 + c, cx = Math.round(ix + colW * (c + 0.5)), sb = py - Math.round(6 * G.k);
      g += `<div class="{{cls_t${u}}}">`;
      // spotlight when picked
      g += `<span class="glw" aria-hidden="true" style="position: absolute; left: ${cx - colW * 0.46}px; top: ${top + 4}px; width: ${colW * 0.92}px; height: ${G.plank - 4}px; border-radius: ${colW * 0.4}px ${colW * 0.4}px ${pad ? 20 : 10}px ${pad ? 20 : 10}px; background: radial-gradient(ellipse at 50% 100%, rgba(255, 226, 120, .9), rgba(255, 226, 120, 0) 70%)"></span>`;
      g += `<span aria-hidden="true" style="position: absolute; left: ${cx - colW * 0.38}px; top: ${py - Math.round(12 * G.k)}px; width: ${colW * 0.76}px; height: ${Math.round(18 * G.k)}px; border-radius: 50%; background: linear-gradient(180deg, #FFFFFF, #E9E4F2); box-shadow: 0 ${pad ? 4 : 2}px 0 #D6CFE4"></span>`;
      g += scene(u, cx, sb, G.k);
      // the unit button covers the whole column
      g += `<button type="button" class="press" aria-label="${UNITS[u]}" onClick="{{pick_t${u}}}" style="position: absolute; left: ${Math.round(ix + colW * c + 4)}px; top: ${Math.round(top + 4)}px; width: ${Math.round(colW - 8)}px; height: ${Math.round(rowH - 8)}px; border: none; background: none; cursor: pointer; padding: 0"></button>`;
      const lx = cx - pw / 2, ly = py + G.plankH + pd - ph / 2;
      g += `<span class="lbl" aria-hidden="true" style="position: absolute; left: ${lx}px; top: ${ly}px; width: ${pw}px; height: ${ph}px; box-sizing: border-box; border-radius: ${ph / 2}px; display: flex; align-items: center; justify-content: center; padding-left: ${ph * 0.7}px; font: ${pfs}px/1 'Jua', sans-serif"><span style="position: absolute; left: ${-ph * 0.12}px; top: ${-ph * 0.12}px; width: ${ph * 1.24}px; height: ${ph * 1.24}px; border-radius: 50%; background: linear-gradient(180deg, #FFB4C4, #FF7F9B); color: #FFFFFF; display: flex; align-items: center; justify-content: center; font: ${pfs}px/1 'Jua', sans-serif">${u + 1}</span>${UNITS[u]}<sc-if value="{{uc_${u}}}" hint-placeholder-val="{{ ${DONE[u].every(Boolean)} }}"><span style="position: absolute; right: ${-ph * 0.18}px; top: ${-ph * 0.28}px; width: ${ph * 0.66}px; height: ${ph * 0.66}px; border-radius: 50%; background: linear-gradient(180deg, #8BE05F, #4DBA36); display: flex; align-items: center; justify-content: center"><svg width="${ph * 0.4}" height="${ph * 0.4}" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span></sc-if></span></div>`;
    }
  }
  // Pento chef + description card
  { const [x, y, w] = G.pento, h = Math.round(w * 170 / 120);
    g += `<div class="{{pentoCls}}" style="position: absolute; left: ${x}px; top: ${y}px; width: ${w}px; height: ${h}px"><div style="position: relative; width: ${w}px; height: ${h}px"><svg class="body" width="${w}" height="${h}" viewBox="0 0 120 170" aria-hidden="true">${CH.pento.art()}</svg><svg width="${w}" height="${h}" viewBox="0 0 120 170" class="body" aria-hidden="true" style="position: absolute; left: 0; top: 0; overflow: visible"><g style="transform: translateY({{hatDy}}px)">${HAT}</g></svg></div></div>`; }
  { const [x, y, w, h, fs, cfs] = G.desc;
    g += `<div class="bub" style="position: absolute; left: ${x}px; top: ${y}px; width: ${w}px; height: ${h}px; box-sizing: border-box; border-radius: ${h * 0.26}px; background: #FFFFFF; box-shadow: 0 ${pad ? 6 : 3}px 0 #F0D7B4; display: flex; flex-direction: column; justify-content: center; align-items: flex-start; gap: ${pad ? 10 : 5}px; padding: 0 ${pad ? 22 : 12}px">
      <span aria-hidden="true" style="position: absolute; left: ${-(pad ? 14 : 8)}px; top: ${h * 0.4}px; width: 0; height: 0; border-top: ${pad ? 10 : 6}px solid transparent; border-bottom: ${pad ? 10 : 6}px solid transparent; border-right: ${pad ? 16 : 9}px solid #FFFFFF"></span>
      <sc-if value="{{none}}" hint-placeholder-val="{{ true }}"><span style="font: ${fs}px/1.2 'Jua', sans-serif; color: ${INKB}">{{say}}</span></sc-if>
      <sc-if value="{{picked}}" hint-placeholder-val="{{ false }}"><span style="display: inline-block; padding: ${pad ? '6px 14px' : '3px 8px'}; border-radius: 999px; background: linear-gradient(180deg, #FF9A7A, #F2663F); color: #FFFFFF; font: ${cfs}px/1 'Jua', sans-serif">{{lvTitle}}</span><span style="font: ${fs}px/1.2 'Jua', sans-serif; color: ${INKB}">{{desc}}</span></sc-if>
    </div>`; }
  // oven
  { const [x, y, w, h] = G.oven, [wx, wy, ww, wh] = G.win;
    g += `<div aria-hidden="true" style="position: absolute; left: ${x}px; top: ${y}px; width: ${w}px; height: ${h}px; border-radius: ${pad ? 44 : 26}px; background: linear-gradient(180deg, #A9EDD8, #6CCFB1); box-shadow: 0 ${pad ? 10 : 6}px 0 #4DB394, 0 ${pad ? 18 : 10}px ${pad ? 26 : 14}px rgba(40, 110, 90, .25), inset 0 ${pad ? 8 : 4}px 0 #CFF7EA"></div>`;
    g += `<span aria-hidden="true" style="position: absolute; left: ${wx + ww * 0.08}px; top: ${wy - (pad ? 26 : 14)}px; width: ${ww * 0.84}px; height: ${pad ? 12 : 7}px; border-radius: 999px; background: linear-gradient(180deg, #FFFFFF, #DDE6EE); box-shadow: 0 ${pad ? 3 : 2}px 0 #9DC9BA"></span>`;
    g += `<div aria-hidden="true" style="position: absolute; left: ${wx}px; top: ${wy}px; width: ${ww}px; height: ${wh}px; border-radius: ${pad ? 26 : 16}px; overflow: hidden; background: linear-gradient(180deg, #54405E, #2F2438); box-shadow: inset 0 0 0 ${pad ? 6 : 4}px #E9FBF5">
      <span style="position: absolute; left: 10%; bottom: 8%; width: 80%; height: 45%; border-radius: 50%; background: radial-gradient(ellipse, rgba(255, 170, 80, .75), rgba(255, 170, 80, 0) 70%)" class="heatw" style="opacity: {{heat}}"></span>
      <span style="position: absolute; left: 8%; right: 8%; bottom: 14%; height: ${pad ? 5 : 3}px; border-radius: 3px; background: #CFC6D6; opacity: .75"></span>
      ${UNITS.map((_, u) => `<sc-if value="{{in_t${u}}}" hint-placeholder-val="{{ false }}"><div class="ovart">${scene(u, ww / 2, Math.round(wh * 0.84), ww / 205)}</div></sc-if>`).join('')}
      <sc-if value="{{none}}" hint-placeholder-val="{{ true }}"><span style="position: absolute; left: 0; right: 0; top: 34%; text-align: center; font: ${pad ? 64 : 40}px/1 'Jua', sans-serif; color: rgba(255, 255, 255, .35)">?</span></sc-if>
      <span style="position: absolute; left: -30%; top: -10%; width: 50%; height: 140%; transform: rotate(18deg); background: linear-gradient(90deg, rgba(255, 255, 255, 0), rgba(255, 255, 255, .14), rgba(255, 255, 255, 0))"></span>
    </div>`;
    // dial: five level buttons around a knob
    const [dx, dy, dr, bs] = G.dial;
    g += `<span aria-hidden="true" style="position: absolute; left: ${dx - dr - bs * 0.3}px; top: ${dy - dr - bs * 0.3}px; width: ${(dr + bs * 0.3) * 2}px; height: ${(dr + bs * 0.3) * 2}px; border-radius: 50%; background: rgba(255, 255, 255, .35)"></span>`;
    g += `<div class="{{dialCls}}">`;
    [0, 1, 2, 3, 4].forEach((i) => { const a = (-144 + 72 * i) * Math.PI / 180, bx = Math.round(dx + dr * Math.sin(a) - bs / 2), by = Math.round(dy - dr * Math.cos(a) - bs / 2);
      g += `<button type="button" class="{{cls_l${i}}}" aria-label="레벨 ${i + 1}" onClick="{{pick_l${i}}}" style="position: absolute; left: ${bx}px; top: ${by}px; width: ${bs}px; height: ${bs}px; border: none; border-radius: 50%; font: ${Math.round(bs * 0.5)}px/1 'Jua', sans-serif; cursor: pointer; --pad: ${pad ? 1 : 0.6}"><span class="gl"></span><span style="position: relative">${i + 1}</span><span class="ck" aria-hidden="true" style="position: absolute; right: ${-bs * 0.12}px; top: ${-bs * 0.12}px; width: ${bs * 0.42}px; height: ${bs * 0.42}px; border-radius: 50%; background: linear-gradient(180deg, #8BE05F, #4DBA36); align-items: center; justify-content: center"><svg width="${bs * 0.26}" height="${bs * 0.26}" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span></button>`; });
    g += `</div>`;
    const kr = Math.round(dr * 0.42);
    g += `<span aria-hidden="true" style="position: absolute; left: ${dx - kr}px; top: ${dy - kr}px; width: ${kr * 2}px; height: ${kr * 2}px; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #FFFFFF, #FFD3DC 45%, #F7A7B8); box-shadow: 0 ${pad ? 5 : 3}px 0 #E58AA0"><span style="position: absolute; left: ${kr - (pad ? 4 : 2.5)}px; top: ${kr * 0.18}px; width: ${pad ? 8 : 5}px; height: ${kr * 0.85}px; border-radius: 4px; background: #F2663F; transform-origin: 50% 100%; transform: rotate({{knob}}deg); transition: transform .4s cubic-bezier(.3,1.6,.5,1)"></span></span>`;
    const [qx, qy, qw, qh] = G.prog;
    g += `<span aria-hidden="true" style="position: absolute; left: ${qx}px; top: ${qy}px; width: ${qw}px; height: ${qh}px; border-radius: 999px; background: rgba(255, 255, 255, .6); overflow: hidden"><span style="display: block; height: 100%; width: {{therm}}%; border-radius: 999px; background: linear-gradient(180deg, #FFB08A, #F2663F)"></span></span>`; }
  // start
  { const [x, y, w, h, fs] = G.go; g += `<button type="button" class="go" onClick="{{bake}}" style="position: absolute; left: ${x}px; top: ${y}px; width: ${w}px; height: ${h}px; ${K.candy('#FF9A7A', '#F2663F', '#C94A27', pad, 0.3, h)}; font: ${fs}px/1 'Jua', sans-serif; display: flex; align-items: center; justify-content: center; gap: ${pad ? 14 : 8}px; cursor: pointer; {{goStyle}}"><span class="gl"></span><svg width="${fs * 0.7}" height="${fs * 0.7}" viewBox="0 0 24 24" aria-hidden="true" style="position: relative"><path d="M7 4.5 L19 12 L7 19.5 Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="2" stroke-linejoin="round"/></svg><span style="position: relative">{{goLabel}}</span></button>`; }
  g += `<span class="yay" aria-hidden="true" style="position: absolute; left: ${G.go[0]}px; top: ${G.go[1] - (pad ? 70 : 40)}px; width: ${G.go[2]}px; text-align: center; font: ${pad ? 40 : 24}px/1 'Jua', sans-serif; color: #F2663F; text-shadow: 0 3px 0 #FFFFFF, 0 -3px 0 #FFFFFF, 3px 0 0 #FFFFFF, -3px 0 0 #FFFFFF">맛있게 구워져라!</span>`;
  g += `<div class="bfade" aria-hidden="true" style="position: absolute; inset: 0; background: #FFF5E2; opacity: 0; pointer-events: none"></div>`;
  g += `<a id="go-prob" href="ProblemOp.dc.html" aria-hidden="true" tabindex="-1" style="display: none"></a>`;

  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<title>${pad ? '' : '휴대폰 가로 · '}과목 화면 · 셈 빵집 (연산)</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jua&family=Gowun+Dodum&display=swap">
<style>
body{margin:0}
${charCss.replace(/^body\{margin:0\}\s*/, '')}
${K.CSS}
a.press,button.press{cursor:pointer;transition:transform .12s}
a.press:active,button.press:active{transform:translateY(3px)}
.glw{opacity:0;transition:opacity .3s}
.it.on .glw{opacity:1}
.lbl{background:#FFFFFF;color:${INKB};box-shadow:0 ${pad ? 4 : 2}px 0 #EBCFAE;transition:transform .2s}
.it.on .lbl{background:linear-gradient(180deg,#FF9A7A,#F2663F);color:#FFFFFF;box-shadow:0 ${pad ? 4 : 2}px 0 #C94A27;transform:translateY(-2px) scale(1.04)}
.lv{background:linear-gradient(180deg,#FFFFFF,#EEF2F6);color:${INKB};box-shadow:0 ${pad ? 5 : 3}px 0 #B9D9CD}
.lv::after{content:'';position:absolute;inset:-${pad ? 7 : 9}px;border-radius:50%}
.lv .ck{display:none}
.lv.done{background:linear-gradient(180deg,#FFE2BE,#FFC58A);color:#9A5A1E;box-shadow:0 ${pad ? 5 : 3}px 0 #E2A15C}
.lv.done .ck{display:flex}
.lv.on{background:linear-gradient(180deg,#FFE066,#FFB81F);color:#FFFFFF;text-shadow:0 2px 0 #D98E00;box-shadow:0 ${pad ? 5 : 3}px 0 #D98E00,0 0 0 ${pad ? 6 : 4}px rgba(255,255,255,.9),0 0 ${pad ? 22 : 12}px ${pad ? 8 : 4}px rgba(255,214,80,.8)}
.off .lv{opacity:.45;pointer-events:none}
.heatw{transition:opacity .4s}
.yay{opacity:0;pointer-events:none}
.baking .yay{animation:yay .5s cubic-bezier(.3,1.7,.5,1) .1s forwards}
@keyframes yay{0%{opacity:0;transform:scale(.4)}100%{opacity:1;transform:scale(1)}}
.baking .ovart .tb{animation:cheer .5s ease-in-out infinite}
@keyframes cheer{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}
.baking .heatw{opacity:1!important;animation:wglow .5s ease-in-out infinite}
.baking .go{pointer-events:none}
.baking .bfade{animation:bfade 1.5s ease-in 1.3s forwards}
@keyframes bfade{to{opacity:1}}
.go{transition:transform .15s}
.go:active{transform:translateY(4px)}
.wglow{animation:wglow 1.6s ease-in-out infinite}
@keyframes wglow{0%,100%{opacity:.55}50%{opacity:1}}
@media (prefers-reduced-motion: reduce){.wglow{animation:none}}
</style>
</helmet>
<div class="{{bakeCls}}" style="position: relative; width: ${W}px; height: ${H}px; overflow: hidden; font-family: 'Gowun Dodum', sans-serif; color: ${INKB}; ${K.paperBg(pad)}">
${K.DEFS}
${g}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":${W},"height":${H}}}'>
class Component extends DCLogic {
  renderVals() {
    const st = this.state || {};
    const SH = ${JSON.stringify(UNITS)};
    const DESC = ${JSON.stringify(DESC)};
    const DONE = ${JSON.stringify(DONE)};
    const t = st.t == null ? null : st.t;   // nothing picked yet when the screen opens
    const none = t === null;
    const D = none ? [0, 0, 0, 0, 0] : DONE[t];   // which levels are already baked (any order)
    const first = D.indexOf(0);
    const l = none ? null : st.l == null ? (first < 0 ? 0 : first) : st.l;
    const v = none
      ? { none: true, picked: false, lvTitle: '', desc: '', say: '어떤 식빵을 구워 볼까?', goLabel: '식빵을 골라 줘!', goStyle: 'opacity: .55; pointer-events: none; filter: saturate(.6);', knob: 0, heat: '0', therm: 0, dialCls: 'off' }
      : { none: false, picked: true, lvTitle: SH[t] + ' · 레벨 ' + (l + 1), desc: DESC[t][l], say: '', goLabel: '레벨 ' + (l + 1) + (D[l] ? ' 다시 굽기' : ' 굽기'), goStyle: '', knob: -144 + l * 72, heat: (0.35 + l * 0.15).toFixed(2), therm: D.filter(Boolean).length * 20, dialCls: '' };
    SH.forEach((_, i) => { v['cls_t' + i] = 'it' + (i === t ? ' on' : ''); v['pick_t' + i] = () => this.setState({ t: i, l: null }); v['in_t' + i] = i === t; v['uc_' + i] = DONE[i].every(Boolean); });
    for (let i = 0; i < 5; i++) {
      v['cls_l' + i] = 'lv dl' + (i === l ? ' on' : '') + (D[i] ? ' done' : '');
      v['pick_l' + i] = () => this.setState({ l: i });
      v['done_l' + i] = !!D[i];
    }
    v.pentoCls = st.baking ? 'x-happy' : none ? 'talk' : 'x-smile';
    v.bakeCls = st.baking ? 'baking' : '';
    v.bake = () => {
      if (none || st.baking) return;
      const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.setState({ baking: true });
      clearTimeout(this._nav); this._nav = setTimeout(() => { const a = document.getElementById('go-prob'); if (a) a.click(); }, reduce ? 300 : 2900);
    };
    return v;
  }
}
</script>
</body>
</html>
`;
}

const OUT = path.resolve(__dirname, '../screens');
fs.writeFileSync(path.join(OUT, 'Subject.dc.html'), board(true));
fs.writeFileSync(path.join(OUT, 'PhoneSubject.dc.html'), board(false));
console.log('ok');
