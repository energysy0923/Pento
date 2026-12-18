// 새 스타일 시안: 수 세기 레벨 1 (식빵은 모두 몇 개?) — 깔끔한 버전.
// 굵은 잉크 선 대신 부드러운 색 면과 광택, 큰 문제 카드, 큰 보기 버튼 4개, 나무 카운터.
//   node design/generators/clean.js   -> design/screens/ProblemCountClean.dc.html, PhoneProblemCountClean.dc.html
const fs = require('fs');
const path = require('path');
const { CH, css: charCss } = require('./chars.js');

const N = 6;                       // toasts on the tray (the answer)
const CHOICES = [5, 6, 7, 8];
const ANS = CHOICES.indexOf(N);
const BTN = [['#FFD54A', '#FFAE1A', '#E28C00'], ['#5C9BFF', '#2F6BF0', '#1F4FC0'], ['#FF9A7A', '#F2663F', '#C94A27'], ['#8BE05F', '#4DBA36', '#368F22']];
const INKB = '#2B3560';            // softer ink for text

// ------------------------------------------------------------------ a glossy toast friend (no heavy outline)
const SL = 'M-40 0 V-50 C-56 -54 -58 -84 -36 -90 C-22 -102 22 -102 36 -90 C58 -84 56 -54 40 -50 V0 Z';
const SLI = 'M-32 -8 V-55 C-45 -58 -47 -79 -30 -83 C-18 -93 18 -93 30 -83 C47 -79 45 -58 32 -55 V-8 Z';
const toast = (i) => `<svg viewBox="-62 -110 124 118" width="100%" height="100%" aria-hidden="true">
<defs><linearGradient id="gc${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F7B866"/><stop offset="1" stop-color="#D98030"/></linearGradient><linearGradient id="gm${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF8E4"/><stop offset="1" stop-color="#FBE0AA"/></linearGradient></defs>
<ellipse cx="0" cy="3" rx="46" ry="6" fill="#A0622A" opacity=".18"/>
<path d="${SL}" fill="url(#gc${i})"/><path d="${SLI}" fill="url(#gm${i})"/>
<path d="M-44 -70 C-46 -82 -36 -90 -26 -93" stroke="#FFFFFF" stroke-opacity=".7" stroke-width="5" fill="none" stroke-linecap="round"/>
<ellipse cx="18" cy="-74" rx="3" ry="2" fill="#F0CC8A"/><ellipse cx="-17" cy="-24" rx="3" ry="2" fill="#F0CC8A"/>
<g class="eye"><circle cx="-13" cy="-50" r="5.5" fill="#3B2A1E"/><circle cx="13" cy="-50" r="5.5" fill="#3B2A1E"/><circle cx="-11.3" cy="-52" r="2" fill="#FFFFFF"/><circle cx="14.7" cy="-52" r="2" fill="#FFFFFF"/></g>
<path d="M-6 -40 Q0 -34 6 -40" stroke="#3B2A1E" stroke-width="3" fill="none" stroke-linecap="round"/>
<ellipse cx="-22" cy="-40" rx="6" ry="3.6" fill="#FF8FA3" opacity=".7"/><ellipse cx="22" cy="-40" rx="6" ry="3.6" fill="#FF8FA3" opacity=".7"/>
</svg>`;

// Pento in the same glossy style (same shape and face as the original, so it still reads as Pento)
const glossyPento = () => {
  const E = '#2E2A3A';
  return `<defs>
<linearGradient id="pLeaf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BDEB62"/><stop offset="1" stop-color="#78C23A"/></linearGradient>
<linearGradient id="pCap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFC9C2"/><stop offset="1" stop-color="#F2958C"/></linearGradient>
<linearGradient id="pBand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F4F6FA"/><stop offset="1" stop-color="#BFC7D4"/></linearGradient>
<linearGradient id="pBody" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#86DEAE"/><stop offset=".55" stop-color="#5CC08A"/><stop offset="1" stop-color="#3FA46E"/></linearGradient>
<linearGradient id="pWood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FBE3BA"/><stop offset="1" stop-color="#E8BC80"/></linearGradient>
</defs>
<ellipse cx="60" cy="167" rx="26" ry="4" fill="#A0622A" opacity=".16"/>
<path d="M60 34 C60 26 60 20 60 12" stroke="#5DA632" stroke-width="4" fill="none" stroke-linecap="round"/>
<g class="leaf"><path d="M60 20 C50 6 36 8 36 18 C44 24 54 24 60 20 Z" fill="url(#pLeaf)"/><path d="M60 16 C70 2 86 4 86 14 C78 20 66 22 60 16 Z" fill="url(#pLeaf)"/><path d="M44 15 C48 12 52 12 55 15" stroke="#FFFFFF" stroke-opacity=".7" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>
<path d="M30 50 V40 Q30 32 38 32 H82 Q90 32 90 40 V50 Z" fill="url(#pCap)"/>
<rect x="30" y="48" width="60" height="11" fill="url(#pBand)"/><path d="M30 52 H90 M30 55.5 H90" stroke="#FFFFFF" stroke-opacity=".8" stroke-width="1.4"/>
<path d="M30 58 H90 V128 H30 Z" fill="url(#pBody)"/>
<rect x="36" y="62" width="7" height="60" rx="3.5" fill="#FFFFFF" opacity=".38"/>
<path d="M34 37 Q36 34 42 34" stroke="#FFFFFF" stroke-opacity=".75" stroke-width="3" fill="none" stroke-linecap="round"/>
<path d="M30 128 L90 128 L60 166 Z" fill="url(#pWood)"/><path d="M30 128 L90 128 L86 133 L34 133 Z" fill="#D9A866" opacity=".45"/>
<path d="M51 155 L69 155 L60 166 Z" fill="${E}"/>
<g class="e-open"><ellipse cx="47" cy="85" rx="9" ry="9.5" fill="#FFFFFF"/><ellipse cx="73" cy="85" rx="9" ry="9.5" fill="#FFFFFF"/><g class="pupil"><circle cx="48" cy="86" r="5.4" fill="${E}"/><circle cx="74" cy="86" r="5.4" fill="${E}"/><circle cx="50" cy="83.6" r="2" fill="#FFFFFF"/><circle cx="76" cy="83.6" r="2" fill="#FFFFFF"/></g></g>
<g class="e-smile" fill="none" stroke="${E}" stroke-width="3.4" stroke-linecap="round"><path d="M40 87 Q47 77 54 87"/><path d="M66 87 Q73 77 80 87"/></g>
<ellipse cx="39" cy="99" rx="6" ry="3.8" fill="#FF9DB0" opacity=".85"/><ellipse cx="81" cy="99" rx="6" ry="3.8" fill="#FF9DB0" opacity=".85"/>
<path class="m-idle" d="M53 98 Q60 105 67 98" stroke="${E}" stroke-width="3" fill="none" stroke-linecap="round"/>
<path class="m-open" d="M51 96 Q60 111 69 96 Z" fill="#8A2F3A"/>
<ellipse class="m-o" cx="60" cy="102" rx="4.3" ry="5.2" fill="${E}"/>
<g class="m-tng"><path d="M49 96 Q60 113 71 96 Z" fill="#8A2F3A"/><ellipse cx="61" cy="105" rx="5" ry="3.2" fill="#FF9DB0"/></g>
<path class="m-oops" d="M53 102 Q57 98 60 102 Q63 106 67 102" stroke="${E}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
};

// faint bakery doodles in the background (whisk, wheat, croissant)
const doodles = (pad) => {
  const k = pad ? 1 : 0.55, c = (x, y, s, rot, body, col) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s * k})" fill="none" stroke="${col}" stroke-width="${7}" stroke-linecap="round" stroke-linejoin="round" opacity=".55">${body}</g>`;
  const whisk = '<path d="M0 0 V70"/><path d="M0 0 C-30 -40 -24 -110 0 -120 C24 -110 30 -40 0 0"/><path d="M0 0 C-12 -40 -10 -100 0 -120 C10 -100 12 -40 0 0"/>';
  const wheat = '<path d="M0 60 V-90"/>' + [-60, -30, 0, 30].map((y) => `<path d="M0 ${y} C-22 ${y - 10} -26 ${y - 30} -20 ${y - 38} C-6 ${y - 30} -2 ${y - 14} 0 ${y}"/><path d="M0 ${y} C22 ${y - 10} 26 ${y - 30} 20 ${y - 38} C6 ${y - 30} 2 ${y - 14} 0 ${y}"/>`).join('');
  const crois = '<path d="M-70 10 C-60 -30 -20 -50 0 -50 C20 -50 60 -30 70 10 C40 -6 -40 -6 -70 10 Z"/><path d="M-30 -42 L-22 -6 M0 -50 V-8 M30 -42 L22 -6"/>';
  return pad
    ? c(80, 330, 1, -18, whisk, '#FFC2B0') + c(1110, 300, 1, 14, wheat, '#F4C86A') + c(96, 540, 0.8, -10, crois, '#C9B6F2')
    : c(40, 190, 1, -18, whisk, '#FFC2B0') + c(812, 120, 0.8, 14, wheat, '#F4C86A');
};

function board(pad) {
  const W = pad ? 1180 : 844, H = pad ? 820 : 390, n = pad ? '' : 'Phone';
  const G = pad
    ? { close: [28, 24, 60], dots: [590, 46, 14, 10], card: [250, 84, 680, 140], sp: 76, qfs: 54, slot: 108, toast: [150, 296, 140, 150, 8], badge: 46, tray: [590, 458, 470, 28], counter: [150, 672, 880, 170], btn: [245, 590, 150, 30, 92], pento: [1036, 570, 116], bub: [930, 520, 220, 52, 24], ok: [590, 526, 320, 74, 36] }
    : { close: [12, 10, 44], dots: [422, 24, 9, 7], card: [212, 40, 420, 74], sp: 48, qfs: 30, slot: 58, toast: [170, 132, 74, 80, 6], badge: 28, tray: [407, 220, 250, 14], counter: [170, 312, 504, 90], btn: [239, 262, 78, 18, 50], pento: [712, 240, 64], bub: [652, 198, 180, 34, 15], ok: [407, 172, 200, 44, 22] };
  const [cx0, cy0, cs] = G.close, [dx, dy, ds, dg] = G.dots, [kx, ky, kw, kh] = G.card;
  const [tx, ty, tw, th, tg] = G.toast, [bx, by, bs, bg, bfs] = G.btn;
  const dotsW = 10 * ds + 9 * dg;
  let dots = '';
  for (let i = 0; i < 10; i++) dots += `<span style="width: ${ds}px; height: ${ds}px; border-radius: 50%; background: ${i === 0 ? '#F2663F' : '#F3DDBF'}; box-shadow: ${i === 0 ? `0 0 0 ${pad ? 4 : 3}px #FFD2C2` : 'none'}"></span>`;
  let toasts = '';
  for (let i = 0; i < N; i++) toasts += `<button type="button" class="tbtn" aria-label="식빵 ${i + 1}번" onClick="{{tap_${i}}}" style="position: absolute; left: ${tx + i * (tw + tg)}px; top: ${ty}px; width: ${tw}px; height: ${th}px; padding: 0; border: none; background: none; cursor: pointer; --d: ${(i * 0.17).toFixed(2)}s"><span class="tb" style="display: block; width: 100%; height: 100%">${toast(i)}</span><span class="badge {{badgeCls_${i}}}" style="position: absolute; left: 50%; top: ${-G.badge * 0.7}px; width: ${G.badge}px; height: ${G.badge}px; margin-left: ${-G.badge / 2}px; border-radius: 50%; background: #FFFFFF; color: #F2663F; font: ${G.badge * 0.62}px/${G.badge}px 'Jua', sans-serif; text-align: center; box-shadow: 0 ${pad ? 4 : 2}px 0 #F3C9B5">{{badge_${i}}}</span></button>`;
  let btns = '';
  CHOICES.forEach((v, i) => { const [a, b, d] = BTN[i]; btns += `<button type="button" class="ans {{ansCls_${i}}}" aria-label="${v}" onClick="{{pick_${i}}}" style="position: absolute; left: ${bx + i * (bs + bg)}px; top: ${by}px; width: ${bs}px; height: ${bs}px; border: none; border-radius: ${bs * 0.27}px; background: linear-gradient(180deg, ${a}, ${b}); box-shadow: 0 ${pad ? 10 : 6}px 0 ${d}, 0 ${pad ? 18 : 10}px ${pad ? 26 : 14}px rgba(120, 70, 20, .28); color: #FFFFFF; font: ${bfs}px/1 'Jua', sans-serif; text-shadow: 0 ${pad ? 4 : 2}px 0 ${d}; cursor: pointer; --pad: ${pad ? 1 : 0.55}"><span class="gloss" aria-hidden="true"></span><span style="position: relative">${v}</span></button>`; });
  const [px, py, pw] = G.pento, [ubx, uby, ubw, ubh, ubfs] = G.bub, [ox, oy, ow, oh, ofs] = G.ok;
  const [cx, cy, cw, ch] = G.counter;
  const [trx, try_, trw, trh] = G.tray;
  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<title>${pad ? '' : '휴대폰 가로 · '}새 스타일 시안 · 수 세기 레벨 1</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jua&family=Gowun+Dodum&display=swap">
<style>
body{margin:0}
${charCss.replace(/^body\{margin:0\}\s*/, '')}
.tb{transform-origin:50% 100%;animation:tbbob 2.6s ease-in-out infinite;animation-delay:var(--d,0s)}
@keyframes tbbob{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
.eye{transform-box:fill-box;transform-origin:center;animation:tbblink 4s infinite}
@keyframes tbblink{0%,93%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}
.cheer .tb{animation:tbjump .6s cubic-bezier(.3,1.6,.5,1) infinite;animation-delay:var(--d,0s)}
@keyframes tbjump{0%,100%{transform:translateY(0) scale(1,1)}25%{transform:translateY(0) scale(1.06,.94)}60%{transform:translateY(-16%) scale(.96,1.04)}}
.badge{opacity:0;transform:scale(.3)}
.badge.on{opacity:1;transform:scale(1);transition:transform .35s cubic-bezier(.3,1.7,.5,1),opacity .2s}
.ans .gloss{position:absolute;left:12%;top:8%;width:76%;height:40%;border-radius:999px;background:linear-gradient(180deg,rgba(255,255,255,.55),rgba(255,255,255,0))}
.ans .gloss::before{content:'';position:absolute;left:4%;top:14%;width:14%;height:22%;border-radius:50%;background:#FFFFFF;opacity:.9}
.ans{transition:transform .15s}
.ans:active{transform:translateY(4px)}
.ans.ok{animation:okpop .6s cubic-bezier(.3,1.7,.5,1) both;outline:${pad ? 6 : 4}px solid #FFFFFF;outline-offset:${pad ? 4 : 3}px}
@keyframes okpop{0%{transform:scale(1)}40%{transform:scale(1.15)}100%{transform:scale(1.06)}}
.ans.no{animation:shake .45s ease-in-out 2;filter:saturate(.35) brightness(1.05)}
@keyframes shake{0%,100%{transform:translateX(0)}25%{transform:translateX(-8px) rotate(-3deg)}75%{transform:translateX(8px) rotate(3deg)}}
.ans.dim{opacity:.45}
.okb{opacity:0;transform:translateY(10px) scale(.6)}
.okb.show{opacity:1;transform:none;transition:transform .4s cubic-bezier(.3,1.7,.5,1),opacity .2s}
.slotq{animation:qpulse 1.4s ease-in-out infinite}
@keyframes qpulse{0%,100%{transform:scale(1)}50%{transform:scale(1.1)}}
.bub{animation:bubw 2.4s ease-in-out infinite;transform-origin:80% 100%}
@keyframes bubw{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
@media (prefers-reduced-motion: reduce){.tb,.eye,.slotq,.bub,.ans.ok,.ans.no,.cheer .tb{animation:none}}
</style>
</helmet>
<div class="{{rootCls}}" style="position: relative; width: ${W}px; height: ${H}px; overflow: hidden; font-family: 'Gowun Dodum', sans-serif; color: ${INKB}; background-color: #FFF5E2; background-image: linear-gradient(rgba(214, 170, 110, .16) 2px, transparent 2px), linear-gradient(90deg, rgba(214, 170, 110, .16) 2px, transparent 2px); background-size: ${pad ? 44 : 26}px ${pad ? 44 : 26}px">
  <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true" style="position: absolute; left: 0; top: 0">${doodles(pad)}</svg>
  <button type="button" aria-label="그만하고 돌아가기" style="position: absolute; left: ${cx0}px; top: ${cy0}px; width: ${cs}px; height: ${cs}px; border: none; border-radius: 50%; background: #FFFFFF; box-shadow: 0 ${pad ? 5 : 3}px 0 #F0D7B4; display: flex; align-items: center; justify-content: center; cursor: pointer"><svg width="${cs * 0.4}" height="${cs * 0.4}" viewBox="0 0 24 24" fill="none" stroke="#C7A27A" stroke-width="3.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
  <div aria-label="10문제 중 1번째" role="img" style="position: absolute; left: ${dx - dotsW / 2}px; top: ${dy - ds / 2}px; display: flex; gap: ${dg}px">${dots}</div>
  <div style="position: absolute; left: ${kx}px; top: ${ky}px; width: ${kw}px; height: ${kh}px; box-sizing: border-box; border-radius: ${kh * 0.26}px; background: #FFFFFF; border: ${pad ? 6 : 4}px solid #FFC59A; box-shadow: 0 ${pad ? 8 : 5}px 0 #F7D9B8; display: flex; align-items: center; justify-content: center; gap: ${pad ? 18 : 10}px">
    <button type="button" aria-label="문제 다시 듣기" style="width: ${G.sp}px; height: ${G.sp}px; flex: none; border: none; border-radius: 50%; background: linear-gradient(180deg, #FFD54A, #FFAE1A); box-shadow: 0 ${pad ? 5 : 3}px 0 #E28C00; display: flex; align-items: center; justify-content: center; cursor: pointer"><svg width="${G.sp * 0.52}" height="${G.sp * 0.52}" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5 H7.5 L12 5.5 V18.5 L7.5 14.5 H4 Z" fill="#FFFFFF"/><path d="M15.5 9 C17 10.6 17 13.4 15.5 15 M18.2 6.6 C21 9.6 21 14.4 18.2 17.4"/></svg></button>
    <span style="font: ${G.qfs}px/1 'Jua', sans-serif; color: ${INKB}; white-space: nowrap">식빵은 모두</span>
    <span style="width: ${G.slot}px; height: ${G.slot}px; flex: none; box-sizing: border-box; border-radius: ${G.slot * 0.24}px; border: ${pad ? 5 : 3}px dashed {{slotColor}}; background: {{slotBg}}; display: flex; align-items: center; justify-content: center; font: ${G.slot * 0.66}px/1 'Jua', sans-serif; color: {{slotColor}}"><span class="{{slotCls}}">{{slotText}}</span></span>
    <span style="font: ${G.qfs}px/1 'Jua', sans-serif; color: ${INKB}">개</span>
  </div>
  <div aria-hidden="true" style="position: absolute; left: ${trx - trw}px; top: ${try_ - trh / 2}px; width: ${trw * 2}px; height: ${trh}px; border-radius: 50%; background: linear-gradient(180deg, #FFFFFF, #E9E4F2); box-shadow: 0 ${pad ? 6 : 3}px 0 #D6CFE4"></div>
  ${toasts}
  <div class="okb {{okCls}}" aria-live="polite" style="position: absolute; left: ${ox - ow / 2}px; top: ${oy - oh / 2}px; width: ${ow}px; height: ${oh}px; border-radius: ${oh / 2}px; background: linear-gradient(180deg, #8BE05F, #4DBA36); box-shadow: 0 ${pad ? 6 : 4}px 0 #368F22; display: flex; align-items: center; justify-content: center; font: ${ofs}px/1 'Jua', sans-serif; color: #FFFFFF; text-shadow: 0 2px 0 #368F22">{{okText}}</div>
  <div aria-hidden="true" style="position: absolute; left: ${cx}px; top: ${cy}px; width: ${cw}px; height: ${ch}px; border-radius: ${pad ? 48 : 28}px ${pad ? 48 : 28}px 0 0; background: linear-gradient(180deg, #E59A55 0, #D7843E ${pad ? 22 : 14}px, #C9783A 100%); box-shadow: inset 0 ${pad ? 8 : 5}px 0 #F2B577"><svg width="${cw}" height="${ch}" viewBox="0 0 ${cw} ${ch}" style="position: absolute; left: 0; top: 0"><path d="M${cw * 0.06} ${ch * 0.45} C${cw * 0.2} ${ch * 0.38} ${cw * 0.32} ${ch * 0.52} ${cw * 0.46} ${ch * 0.44} M${cw * 0.56} ${ch * 0.7} C${cw * 0.7} ${ch * 0.62} ${cw * 0.82} ${ch * 0.76} ${cw * 0.95} ${ch * 0.66} M${cw * 0.1} ${ch * 0.82} C${cw * 0.22} ${ch * 0.76} ${cw * 0.3} ${ch * 0.86} ${cw * 0.4} ${ch * 0.8}" stroke="#B9692F" stroke-width="${pad ? 4 : 2.5}" fill="none" stroke-linecap="round" opacity=".55"/></svg></div>
  ${btns}
  <div class="bub" style="position: absolute; left: ${ubx}px; top: ${uby}px; width: ${ubw}px; height: ${ubh}px; box-sizing: border-box; border-radius: ${ubh / 2}px; background: #FFFFFF; box-shadow: 0 ${pad ? 4 : 3}px 0 #F0D7B4; display: flex; align-items: center; justify-content: center; font: ${ubfs}px/1 'Jua', sans-serif; color: ${INKB}">{{tip}}<span aria-hidden="true" style="position: absolute; right: ${ubw * 0.2}px; bottom: ${-(pad ? 12 : 8)}px; width: 0; height: 0; border-left: ${pad ? 10 : 7}px solid transparent; border-right: ${pad ? 10 : 7}px solid transparent; border-top: ${pad ? 14 : 9}px solid #FFFFFF"></span></div>
  <div class="{{pentoCls}}" style="position: absolute; left: ${px}px; top: ${py}px; width: ${pw}px; height: ${Math.round(pw * 170 / 120)}px"><sc-if value="{{glossy}}" hint-placeholder-val="{{ true }}"><svg class="body" width="${pw}" height="${Math.round(pw * 170 / 120)}" viewBox="0 0 120 170" aria-hidden="true">${glossyPento()}</svg></sc-if><sc-if value="{{lined}}" hint-placeholder-val="{{ false }}"><svg class="body" width="${pw}" height="${Math.round(pw * 170 / 120)}" viewBox="0 0 120 170" aria-hidden="true">${CH.pento.art()}</svg></sc-if></div>
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"pentoStyle":{"editor":"enum","options":["광택 펜토","원래 펜토"],"default":"광택 펜토"},"$preview":{"width":${W},"height":${H}}}'>
class Component extends DCLogic {
  renderVals() {
    const st = this.state || {};
    const res = st.res || null, no = st.no == null ? null : st.no, taps = st.taps || [];
    const v = {
      rootCls: res === 'ok' ? 'cheer' : '',
      okCls: res === 'ok' ? 'show' : '', okText: '딩동댕! 맞았어',
      slotText: res === 'ok' ? '${N}' : '?', slotCls: res === 'ok' ? '' : 'slotq',
      slotColor: res === 'ok' ? '#3FA92C' : '#FF5FA2', slotBg: res === 'ok' ? '#ECFBE3' : '#FFF4F9',
      tip: res === 'ok' ? '잘했어!' : no != null ? '다시 세어 볼까?' : taps.length ? taps.length + '개 세었어!' : '하나씩 눌러서 세어 봐!',
      glossy: ((this.props || {}).pentoStyle ?? '광택 펜토') !== '원래 펜토', lined: ((this.props || {}).pentoStyle ?? '광택 펜토') === '원래 펜토',
      pentoCls: res === 'ok' ? 'x-happy' : no != null ? 'x-oops' : 'talk',
    };
    for (let i = 0; i < ${N}; i++) {
      const k = taps.indexOf(i);
      v['badge_' + i] = k < 0 ? '' : String(k + 1);
      v['badgeCls_' + i] = k < 0 ? '' : 'on';
      v['tap_' + i] = () => { if (k < 0 && res !== 'ok') this.setState({ taps: taps.concat(i) }); };
    }
    for (let i = 0; i < ${CHOICES.length}; i++) {
      v['ansCls_' + i] = res === 'ok' ? (i === ${ANS} ? 'ok' : 'dim') : no === i ? 'no' : '';
      v['pick_' + i] = () => {
        if (res === 'ok') return;
        if (i === ${ANS}) { this.setState({ res: 'ok', no: null }); return; }
        this.setState({ no: i });
        setTimeout(() => { if ((this.state || {}).no === i) this.setState({ no: null }); }, 1400);
      };
    }
    return v;
  }
}
</script>
</body>
</html>
`;
}

const OUT = path.resolve(__dirname, '../screens');
fs.writeFileSync(path.join(OUT, 'ProblemCountClean.dc.html'), board(true));
fs.writeFileSync(path.join(OUT, 'PhoneProblemCountClean.dc.html'), board(false));
console.log('ok');
