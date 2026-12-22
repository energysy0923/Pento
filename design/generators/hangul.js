// 한글 마을 학습 시안 보드를 만든다. 앱 코드는 건드리지 않는다 — 시안만.
//   node design/generators/hangul.js [이름 일부]
// 낱말 우체국(① 매일 준비 운동 낱말 카드 · ⑤ 낱말 맞추기) + 글자 텃밭(② 자음 ③ 모음 ④ 가나다라) + 보상(글자 열매 바구니 · 우표 모음첩).
// 패드 1180×820 + 휴대폰 844×390(앞에 Phone). 광택 스타일: 진한 외곽선 없음, 평면색 + 음영 + 흰 하이라이트, 그림자 타원, Jua.
// 소리(낱말·자모·글자 읽기)는 사용자가 따로 만들어 넣는다 → 스피커 버튼 자리만 그린다.
// 참고 사진(한글참고/)의 그림·캐릭터·배치는 쓰지 않는다. 낱말 그림은 모두 새로 그림.
const fs = require('fs');
const path = require('path');
const { CH, css: charCss } = require('./chars.js');

const OUT = path.join(__dirname, '..', 'screens');
const E = '#2E2A3A', INK = '#2B3560', SUB = '#6F7F99';
const r = (n) => Math.round(n * 10) / 10;

// 한글 마을(노을·감나무·돌담) 색
const CORAL = '#FF8A6B', CORAL_SH = '#E5654A', PERS = '#FF8A3C', PERS_SH = '#E06A1E';
const LEAF = '#8ED68A', LEAF_SH = '#6FC27A', SOIL = '#C98B5A', SOIL_SH = '#A86F3A', SOIL_LT = '#E3A874';
const YEL = '#FFC845', YEL_SH = '#E2A62A', GREEN = '#4CC36E', GREEN_SH = '#34A055', SKY = '#7FC9F0', SKY_SH = '#5BC0EB';
const POST = '#E8573A', POST_SH = '#B5473A', CREAM = '#FFF6E8', CREAM_SH = '#EBD6B4';
const NAME = '#2FA866', NAME_SH = '#1F8A50', SOUND = '#FF7A2E', SOUND_SH = '#D95E16';
// 자음 / 모음 / 글자 색
const CONS = '#E8573A', VOW = '#3F8FD6', SYL = '#8A5BD6';

const font = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jua&display=swap">';
const localCss = `.h{font-family:'Jua',sans-serif;font-weight:400}
.hglow{animation:hglow 1.4s ease-in-out infinite}@keyframes hglow{50%{opacity:.35}}
.hpop{transform-box:fill-box;transform-origin:50% 100%;animation:hpop 1.1s cubic-bezier(.3,1.6,.5,1) infinite}@keyframes hpop{0%,100%{transform:translateY(0) scale(1)}40%{transform:translateY(-12px) scale(1.05,.96)}}
.htw{transform-box:fill-box;transform-origin:center;animation:htw 1.8s ease-in-out infinite}@keyframes htw{50%{transform:scale(.5) rotate(30deg);opacity:.5}}
.hbob{animation:hbob 2.4s ease-in-out infinite}@keyframes hbob{50%{transform:translateY(-5px)}}
.hdrop{animation:hdrop 1.2s ease-in infinite}@keyframes hdrop{0%{transform:translateY(-10px);opacity:0}30%{opacity:1}100%{transform:translateY(22px);opacity:0}}
.htimer{animation:htimer 1s linear infinite}@keyframes htimer{from{transform:scaleX(0)}to{transform:scaleX(1)}}
.hswipe{animation:hswipe 1s ease-in-out infinite}@keyframes hswipe{0%,40%{transform:translateX(0)}100%{transform:translateX(-26px)}}
.hgrow{transform-box:fill-box;transform-origin:50% 100%;animation:hgrow 2.4s cubic-bezier(.3,1.6,.5,1) infinite}@keyframes hgrow{0%{transform:scale(.7)}30%,100%{transform:scale(1)}}
@media (prefers-reduced-motion: reduce){.htimer,.hswipe,.hglow,.hpop,.htw,.hbob,.hdrop,.hgrow{animation:none!important}}`;

function board(name, title, W, H, inner) {
  const html = `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<title>${title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
${font}
<style>
${charCss}
${localCss}
</style>
</helmet>
<div style="width: ${W}px; height: ${H}px; position: relative; overflow: hidden; background: #FFF1E0; font-family: 'Jua', sans-serif">
<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${title}">${inner}</svg>
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":${W},"height":${H}}}'>
class Component extends DCLogic {
renderVals() { return {}; }
}
</script>
</body>
</html>
`;
  fs.writeFileSync(path.join(OUT, name + '.dc.html'), html);
  console.log('wrote', name);
}

let F = 1;
const T = (x, y, s, fs, fill = INK, anchor = 'middle', extra = '') => `<text x="${r(x)}" y="${r(y)}" text-anchor="${anchor}" font-size="${r(fs <= 30 ? fs * F : fs)}" fill="${fill}" class="h" ${extra}>${s}</text>`;
// 큰 글자 (F 영향 없음)
const BIG = (x, y, s, fs, fill = INK) => `<text x="${r(x)}" y="${r(y)}" text-anchor="middle" font-size="${r(fs)}" fill="${fill}" class="h">${s}</text>`;
function card(x, y, w, h, fill = '#FFFFFF', rad = 28, sh = '#EBCFB4') {
  return `<rect x="${r(x)}" y="${r(y + 6)}" width="${r(w)}" height="${r(h)}" rx="${rad}" fill="${sh}" opacity=".6"/><rect x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${r(h)}" rx="${rad}" fill="${fill}"/>`;
}
function pill(x, y, w, h, c, sh, inner) {
  return `<rect x="${r(x)}" y="${r(y + 5)}" width="${r(w)}" height="${r(h)}" rx="${r(h / 2)}" fill="${sh}"/><rect x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${r(h)}" rx="${r(h / 2)}" fill="${c}"/><rect x="${r(x + h * 0.3)}" y="${r(y + h * 0.12)}" width="${r(w - h * 0.6)}" height="${r(h * 0.2)}" rx="${r(h * 0.1)}" fill="#FFFFFF" opacity=".3"/>${inner}`;
}
function closeBtn(cx, cy, R) {
  return `<circle cx="${cx}" cy="${cy + 4}" r="${R}" fill="#EBCFB4"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="#FFFFFF"/><path d="M${r(cx + R * 0.12)} ${r(cy - R * 0.32)} L${r(cx - R * 0.2)} ${cy} L${r(cx + R * 0.12)} ${r(cy + R * 0.32)}" stroke="${CORAL_SH}" stroke-width="${r(R * 0.16)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
}
function pento(x, y, w, mood = '') {
  const h = w * 170 / 120;
  return `<g class="${mood}"><ellipse cx="${r(x + w / 2)}" cy="${r(y + h - 2)}" rx="${r(w * 0.34)}" ry="${r(w * 0.06)}" fill="#2E2A3A" opacity=".12"/><svg x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${r(h)}" viewBox="0 0 120 170" overflow="visible"><g class="body">${CH.pento.art()}</g></svg></g>`;
}
function bubble(x, y, w, h, text, fs, tail = 'left') {
  const tl = tail === 'left' ? `<path d="M${r(x + 2)} ${r(y + h * 0.42)} L${r(x - 16)} ${r(y + h * 0.58)} L${r(x + 4)} ${r(y + h * 0.68)} Z" fill="#FFFFFF"/>`
    : tail === 'down' ? `<path d="M${r(x + 34)} ${r(y + h - 2)} L${r(x + 26)} ${r(y + h + 16)} L${r(x + 54)} ${r(y + h - 2)} Z" fill="#FFFFFF"/>` : '';
  const lines = Array.isArray(text) ? text : [text];
  h += lines.length * fs * (F - 1) * 1.2;
  const lh = fs * F * 1.3, ty = y + h / 2 - (lines.length - 1) * lh / 2 + fs * 0.36;
  return `<rect x="${r(x)}" y="${r(y + 4)}" width="${r(w)}" height="${r(h)}" rx="${r(Math.min(28, h / 2))}" fill="#E3C9B0" opacity=".6"/><rect x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${r(h)}" rx="${r(Math.min(28, h / 2))}" fill="#FFFFFF"/>${tl}`
    + lines.map((l, k) => T(x + w / 2, ty + k * lh, l, fs)).join('');
}
const sparkle = (x, y, s, c = '#FFD84D', d = 0) => `<path class="htw" style="animation-delay:${d}s" d="M${r(x)} ${r(y - 10 * s)} Q${r(x + 2 * s)} ${r(y - 2 * s)} ${r(x + 10 * s)} ${r(y)} Q${r(x + 2 * s)} ${r(y + 2 * s)} ${r(x)} ${r(y + 10 * s)} Q${r(x - 2 * s)} ${r(y + 2 * s)} ${r(x - 10 * s)} ${r(y)} Q${r(x - 2 * s)} ${r(y - 2 * s)} ${r(x)} ${r(y - 10 * s)} Z" fill="${c}"/>`;
const face = (x, y, s = 1, open = false) => {
  const eye = (ex) => `<ellipse cx="${ex}" cy="0" rx="4.2" ry="4.8" fill="#FFFFFF"/><circle cx="${ex + 0.5}" cy="0.6" r="2.8" fill="${E}"/><circle cx="${ex + 1.5}" cy="-0.8" r="1" fill="#FFFFFF"/>`;
  const m = open ? `<path d="M-4 5 Q0 11 4 5 Z" fill="#8A2F3A"/>` : `<path d="M-3.2 5 Q0 8.4 3.2 5" stroke="${E}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
  return `<g transform="translate(${r(x)} ${r(y)}) scale(${s})">${eye(-7)}${eye(7)}<ellipse cx="-12" cy="5" rx="2.8" ry="1.7" fill="#FF8FA3" opacity=".85"/><ellipse cx="12" cy="5" rx="2.8" ry="1.7" fill="#FF8FA3" opacity=".85"/>${m}</g>`;
};
const check = (cx, cy, R, c = GREEN) => `<circle cx="${r(cx)}" cy="${r(cy)}" r="${R}" fill="${c}"/><path d="M${r(cx - R * 0.45)} ${r(cy)} l${r(R * 0.32)} ${r(R * 0.32)} l${r(R * 0.6)} ${r(-R * 0.62)}" stroke="#FFFFFF" stroke-width="${r(R * 0.26)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const speakerIc = (cx, cy, s, c = '#FFFFFF') => `<path d="M${r(cx - 9 * s)} ${r(cy - 5 * s)} h${r(5 * s)} l${r(7 * s)} ${r(-6 * s)} v${r(22 * s)} l${r(-7 * s)} ${r(-6 * s)} h${r(-5 * s)} Z" fill="${c}" transform="translate(0 ${r(-5 * s)})"/><path d="M${r(cx + 6 * s)} ${r(cy - 4 * s)} q${r(4 * s)} ${r(4 * s)} 0 ${r(8 * s)} M${r(cx + 9 * s)} ${r(cy - 8 * s)} q${r(8 * s)} ${r(8 * s)} 0 ${r(16 * s)}" stroke="${c}" stroke-width="${r(2.4 * s)}" fill="none" stroke-linecap="round"/>`;
// 동그란 스피커 버튼 (소리 자리 — 소리 파일은 나중에)
const spk = (cx, cy, R, c = SOUND, sh = SOUND_SH) => `<circle cx="${r(cx)}" cy="${r(cy + R * 0.1)}" r="${R}" fill="${sh}"/><circle cx="${r(cx)}" cy="${r(cy)}" r="${R}" fill="${c}"/><ellipse cx="${r(cx - R * 0.3)}" cy="${r(cy - R * 0.5)}" rx="${r(R * 0.4)}" ry="${r(R * 0.18)}" fill="#FFFFFF" opacity=".35"/>` + speakerIc(cx - R * 0.08, cy, R / 22);
const cloud = (x, y, s) => `<g transform="translate(${r(x)} ${r(y)}) scale(${s})"><circle r="16" fill="#FFFFFF"/><circle cx="18" cy="4" r="13" fill="#FFFFFF"/><circle cx="-17" cy="5" r="11" fill="#FFFFFF"/><rect x="-28" y="4" width="58" height="12" rx="6" fill="#FFFFFF"/></g>`;
const playTri = (x, y, s) => `<path d="M${r(x - 8 * s)} ${r(y - 11 * s)} L${r(x - 8 * s)} ${r(y + 11 * s)} L${r(x + 11 * s)} ${y} Z" fill="#FFFFFF"/>`;
const arrowR = (x, y, s, c = '#FFFFFF') => `<path d="M${r(x - 9 * s)} ${r(y - 12 * s)} L${r(x + 5 * s)} ${r(y)} L${r(x - 9 * s)} ${r(y + 12 * s)}" stroke="${c}" stroke-width="${r(5 * s)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
function bigBtn(x, y, w, h, c, sh, label, icon = '') {
  return pill(x, y, w, h, c, sh, icon + T(x + w / 2 + (icon ? h * 0.25 : 0), y + h * 0.66, label, h * 0.44, '#FFFFFF'));
}
const shadow = (cx, by, rx) => `<ellipse cx="${r(cx)}" cy="${r(by)}" rx="${r(rx)}" ry="${r(rx * 0.16)}" fill="#2E2A3A" opacity=".12"/>`;
const hl = (cx, cy, rx, ry, o = 0.45) => `<ellipse cx="${r(cx)}" cy="${r(cy)}" rx="${r(rx)}" ry="${r(ry)}" fill="#FFFFFF" opacity="${o}"/>`;

// ================= 낱말 그림 (아래 가운데 cx,by · 높이 약 90·s) =================
const G = (cx, by, s, body) => `<g transform="translate(${r(cx)} ${r(by)}) scale(${r(s * 1000) / 1000})">${body}</g>`;
const ART = {
  나비: (cx, by, s) => G(cx, by, s, shadow(0, 2, 30)
    + `<ellipse cx="-24" cy="-58" rx="26" ry="22" fill="#FF8FB3" transform="rotate(-20 -24 -58)"/><ellipse cx="24" cy="-58" rx="26" ry="22" fill="#FF8FB3" transform="rotate(20 24 -58)"/>`
    + `<ellipse cx="-20" cy="-28" rx="17" ry="14" fill="#FFC845" transform="rotate(25 -20 -28)"/><ellipse cx="20" cy="-28" rx="17" ry="14" fill="#FFC845" transform="rotate(-25 20 -28)"/>`
    + `<circle cx="-28" cy="-60" r="7" fill="#FFFFFF" opacity=".6"/><circle cx="28" cy="-60" r="7" fill="#FFFFFF" opacity=".6"/>`
    + `<rect x="-7" y="-72" width="14" height="58" rx="7" fill="#6A5BB0"/>` + hl(-2, -62, 2.5, 7, 0.5)
    + `<path d="M-3 -70 Q-10 -88 -18 -90 M3 -70 Q10 -88 18 -90" stroke="#6A5BB0" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="-18" cy="-90" r="4" fill="#6A5BB0"/><circle cx="18" cy="-90" r="4" fill="#6A5BB0"/>`
    + face(0, -60, 0.5)),
  사자: (cx, by, s) => { let m = ''; for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; m += `<circle cx="${r(Math.cos(a) * 34)}" cy="${r(-46 + Math.sin(a) * 34)}" r="15" fill="#E88A2E"/>`; }
    return G(cx, by, s, shadow(0, 2, 36) + m + `<circle cx="0" cy="-46" r="34" fill="#E88A2E"/><circle cx="-22" cy="-72" r="9" fill="#FFC845"/><circle cx="22" cy="-72" r="9" fill="#FFC845"/><circle cx="0" cy="-44" r="28" fill="#FFC845"/>` + hl(-10, -62, 9, 5) + `<ellipse cx="0" cy="-34" rx="11" ry="8" fill="#FFF1C9"/><path d="M-4 -40 h8 l-4 4 Z" fill="#8A4A2A"/>` + face(0, -48, 1.05)); },
  포도: (cx, by, s) => { const pts = [[-18, -64], [0, -66], [18, -64], [-9, -48], [9, -48], [-18, -32], [0, -32], [18, -32], [-9, -16], [9, -16], [0, -2]];
    return G(cx, by, s, shadow(0, 6, 24) + `<path d="M0 -70 Q2 -84 10 -90" stroke="#8A5A33" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M6 -84 Q26 -96 34 -78 Q20 -72 6 -84 Z" fill="#6FC27A"/>`
      + pts.map(([x, y]) => `<circle cx="${x}" cy="${y + 2}" r="11" fill="#6A3FA6"/><circle cx="${x}" cy="${y}" r="11" fill="#8A5BD6"/><circle cx="${x - 4}" cy="${y - 4}" r="3" fill="#FFFFFF" opacity=".55"/>`).join('')); },
  기차: (cx, by, s) => G(cx, by, s, shadow(0, 2, 44)
    + `<rect x="-44" y="-58" width="62" height="42" rx="10" fill="${CORAL_SH}"/><rect x="-44" y="-62" width="62" height="42" rx="10" fill="${CORAL}"/>` + hl(-26, -56, 12, 3)
    + `<rect x="10" y="-84" width="36" height="68" rx="9" fill="#5AAEF0"/><rect x="16" y="-76" width="24" height="20" rx="5" fill="#E3F2FF"/><rect x="6" y="-90" width="44" height="10" rx="5" fill="#3F8FD6"/>`
    + `<rect x="-36" y="-86" width="14" height="26" rx="4" fill="#5C5A6E"/><circle cx="-29" cy="-96" r="7" fill="#FFFFFF" opacity=".8"/><circle cx="-20" cy="-106" r="5" fill="#FFFFFF" opacity=".6"/>`
    + [-30, -4, 28].map((x) => `<circle cx="${x}" cy="-12" r="12" fill="#2E2A3A"/><circle cx="${x}" cy="-12" r="5" fill="#C9C2B8"/>`).join('') + face(-14, -44, 0.75)),
  우유: (cx, by, s) => G(cx, by, s, shadow(0, 2, 22) + `<path d="M-20 0 V-56 L-10 -72 H10 L20 -56 V0 Z" fill="#E3EEF8"/><path d="M-20 0 V-56 L-10 -72 H10 L20 -56 V0 Z" fill="#FFFFFF" transform="translate(-2 -2)"/><rect x="-22" y="-42" width="40" height="22" fill="#5AAEF0"/><rect x="-8" y="-82" width="14" height="10" rx="3" fill="#5AAEF0"/>` + hl(-12, -58, 3, 9, 0.8) + face(-2, -30, 0.62)),
  기린: (cx, by, s) => G(cx, by, s, shadow(0, 2, 30)
    + `<rect x="-26" y="-34" width="46" height="30" rx="14" fill="#E9B23A"/><rect x="-22" y="-8" width="9" height="10" rx="4" fill="#C98B2A"/><rect x="8" y="-8" width="9" height="10" rx="4" fill="#C98B2A"/>`
    + `<rect x="4" y="-96" width="16" height="70" rx="8" fill="#FFC845"/><path d="M20 -96 H-30 a10 10 0 0 0 0 20 H8" fill="#FFC845"/>`
    + `<circle cx="10" cy="-60" r="4" fill="#C98B2A"/><circle cx="14" cy="-44" r="3.5" fill="#C98B2A"/><circle cx="-12" cy="-22" r="5" fill="#C98B2A"/><circle cx="6" cy="-18" r="4" fill="#C98B2A"/>`
    + `<rect x="6" y="-110" width="4" height="12" rx="2" fill="#C98B2A"/><rect x="14" y="-110" width="4" height="12" rx="2" fill="#C98B2A"/>` + hl(8, -80, 2.5, 10, 0.5)
    + `<circle cx="-8" cy="-90" r="3.2" fill="${E}"/><circle cx="-7" cy="-91" r="1" fill="#FFFFFF"/><ellipse cx="-14" cy="-83" rx="3" ry="1.8" fill="#FF8FA3" opacity=".8"/><circle cx="-34" cy="-86" r="1.8" fill="#8A5A33"/>`),
  거미: (cx, by, s) => { let legs = ''; [-1, 1].forEach((d) => [0, 1, 2, 3].forEach((k) => { legs += `<path d="M${d * 10} ${-36 + k * 6} q${d * 22} ${-18 + k * 6} ${d * 34} ${-2 + k * 10}" stroke="#5E4B8B" stroke-width="5" fill="none" stroke-linecap="round"/>`; }));
    return G(cx, by, s, `<path d="M0 -106 V-70" stroke="#C9C2B8" stroke-width="2"/>` + shadow(0, 2, 26) + legs + `<ellipse cx="0" cy="-34" rx="26" ry="24" fill="#7A6AB8"/>` + hl(-9, -48, 8, 5) + face(0, -34, 1)); },
  사과: (cx, by, s) => G(cx, by, s, shadow(0, 2, 30) + `<path d="M0 -66 C-30 -80 -42 -50 -36 -30 C-30 -8 -14 2 0 -4 C14 2 30 -8 36 -30 C42 -50 30 -80 0 -66 Z" fill="#D9443A" transform="translate(0 3)"/><path d="M0 -66 C-30 -80 -42 -50 -36 -30 C-30 -8 -14 2 0 -4 C14 2 30 -8 36 -30 C42 -50 30 -80 0 -66 Z" fill="#FF5A4A"/>`
    + `<path d="M0 -66 Q2 -78 -2 -86" stroke="#8A5A33" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M2 -78 Q20 -92 30 -78 Q16 -70 2 -78 Z" fill="#6FC27A"/>` + hl(-20, -52, 7, 11) + face(0, -36, 0.85)),
  고래: (cx, by, s) => G(cx, by, s, shadow(0, 2, 40) + `<path d="M-44 -30 Q-44 -66 -4 -66 Q34 -66 40 -34 L54 -48 Q58 -30 50 -20 Q58 -10 54 4 L40 -14 Q30 0 -4 0 Q-44 0 -44 -30 Z" fill="#5AAEF0"/><path d="M-40 -22 Q-30 -4 -4 -4 Q24 -4 34 -18 Q10 -10 -40 -22 Z" fill="#BFE3FB"/>`
    + `<path d="M-10 -66 Q-14 -80 -24 -84 M-10 -66 Q-6 -82 4 -86" stroke="#7FC9F0" stroke-width="5" fill="none" stroke-linecap="round"/>` + hl(-24, -52, 10, 5) + face(-18, -36, 0.9)),
  가지: (cx, by, s) => G(cx, by, s, shadow(4, 2, 30) + `<path d="M-8 -58 C-28 -54 -32 -34 -20 -18 C-8 -2 18 4 30 -6 C40 -16 30 -32 14 -44 C6 -52 6 -60 -8 -58 Z" fill="#6A3FA0" transform="translate(0 3)"/><path d="M-8 -58 C-28 -54 -32 -34 -20 -18 C-8 -2 18 4 30 -6 C40 -16 30 -32 14 -44 C6 -52 6 -60 -8 -58 Z" fill="#8E5BC8"/><path d="M-18 -56 Q-10 -70 0 -60 Q8 -72 16 -58 Q6 -50 -2 -52 Q-12 -48 -18 -56 Z" fill="#4FA35E"/><path d="M-1 -62 Q0 -72 6 -78" stroke="#3F8A4C" stroke-width="5" fill="none" stroke-linecap="round"/>` + hl(-16, -38, 6, 10)),
};
// 그림 카드 (가운데 cx, 위 y, 폭 w): 그림 + 낱말 (hlCh 글자는 강조색, hlJamo가 있으면 그 자모만)
function wordCard(cx, y, w, word, opt = {}) {
  const h = w * 1.22, x = cx - w / 2, c = opt.tint || '#FFFFFF', sh = opt.sh || '#EBCFB4';
  let g = `<rect x="${r(x)}" y="${r(y + 7)}" width="${r(w)}" height="${r(h)}" rx="${r(w * 0.16)}" fill="${sh}"/><rect x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${r(h)}" rx="${r(w * 0.16)}" fill="${c}"/>`;
  if (opt.ring) g += `<rect x="${r(x - 6)}" y="${r(y - 6)}" width="${r(w + 12)}" height="${r(h + 12)}" rx="${r(w * 0.16 + 5)}" fill="none" stroke="${opt.ring}" stroke-width="5"/>`;
  g += `<rect x="${r(x + w * 0.08)}" y="${r(y + w * 0.08)}" width="${r(w * 0.84)}" height="${r(w * 0.7)}" rx="${r(w * 0.12)}" fill="${opt.picBg || '#FFF3E4'}"/>`;
  g += ART[word] ? ART[word](cx, y + w * 0.7, w / 150) : '';
  const fs = w * (word.length > 2 ? 0.22 : 0.27), ty = y + h - w * 0.13;
  if (opt.mark != null) {
    // 글자마다 따로 (mark 번째 글자 강조)
    const n = word.length, step = fs * 0.9;
    [...word].forEach((chr, i) => { g += BIG(cx + (i - (n - 1) / 2) * step, ty, chr, fs, i === opt.mark ? (opt.markC || CONS) : INK); });
  } else g += BIG(cx, ty, word, fs, INK);
  return g;
}

// ================= 배경 =================
function bgGarden(W, H, P) {
  const k = P ? 1 : 0.48;
  let g = `<defs><linearGradient id="gsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFC9A8"/><stop offset=".55" stop-color="#FFE3C8"/><stop offset="1" stop-color="#FFF3E2"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#gsky)"/>`;
  g += `<circle cx="${r(W * 0.86)}" cy="${r(H * 0.2)}" r="${r(46 * k + 8)}" fill="#FFB067" opacity=".7"/><circle cx="${r(W * 0.86)}" cy="${r(H * 0.2)}" r="${r(32 * k + 6)}" fill="#FF9A4A"/>`;
  // 계단 논밭 (뒤 → 앞)
  g += `<path d="M0 ${r(H * 0.5)} Q${r(W * 0.3)} ${r(H * 0.42)} ${r(W * 0.6)} ${r(H * 0.5)} T${W} ${r(H * 0.46)} V${H} H0 Z" fill="#CFE8A8"/>`;
  g += `<path d="M0 ${r(H * 0.6)} Q${r(W * 0.4)} ${r(H * 0.54)} ${W} ${r(H * 0.6)} V${H} H0 Z" fill="#B7DD8E"/>`;
  g += `<path d="M0 ${r(H * 0.6)} Q${r(W * 0.4)} ${r(H * 0.54)} ${W} ${r(H * 0.6)}" stroke="#E9F5D6" stroke-width="${r(4 * k + 1)}" fill="none"/>`;
  // 앞 밭 이랑
  g += `<rect y="${r(H * 0.72)}" width="${W}" height="${r(H * 0.28)}" fill="${SOIL_LT}"/>`;
  for (let y = H * 0.76; y < H; y += 38 * k + 6) g += `<rect x="0" y="${r(y)}" width="${W}" height="${r(10 * k + 3)}" fill="${SOIL}" opacity=".55"/>`;
  // 돌담 (왼쪽 아래)
  const stones = P ? 7 : 7;
  for (let i = 0; i < stones; i++) { const sx = i * (W / stones), sw = W / stones * 0.92; g += `<rect x="${r(sx)}" y="${r(H - 22 * k - 6)}" width="${r(sw)}" height="${r(24 * k + 6)}" rx="${r(10 * k + 3)}" fill="${i % 2 ? '#D9D2C7' : '#E6E0D6'}"/>`; }
  // 감나무 (오른쪽 끝)
  const tx = W - (P ? 70 : 34), tk = P ? 1 : 0.5;
  g += `<rect x="${r(tx - 10 * tk)}" y="${r(H * 0.38)}" width="${r(20 * tk)}" height="${r(H * 0.4)}" rx="${r(8 * tk)}" fill="#8A5A33"/><circle cx="${r(tx)}" cy="${r(H * 0.36)}" r="${r(70 * tk)}" fill="#6FC27A"/><circle cx="${r(tx - 20 * tk)}" cy="${r(H * 0.33)}" r="${r(56 * tk)}" fill="#8ED68A"/>`;
  [[-30, -10], [24, 8], [-6, 30], [30, -34]].forEach(([dx, dy]) => { g += `<circle cx="${r(tx + dx * tk)}" cy="${r(H * 0.36 + dy * tk)}" r="${r(9 * tk)}" fill="${PERS}"/>`; });
  return g;
}
function bgPost(W, H, P) {
  const k = P ? 1 : 0.48;
  let g = `<rect width="${W}" height="${H}" fill="#FFF1E0"/>`;
  // 벽지 세로 줄
  for (let x = 0; x < W; x += 64 * k + 6) g += `<rect x="${r(x)}" y="0" width="${r(30 * k + 3)}" height="${H}" fill="#FCE4CF" opacity=".8"/>`;
  // 위 빨간 우체국 띠 + 편지 무늬
  const eh = 46 * k + 4;
  g += `<rect width="${W}" height="${r(eh)}" fill="${POST}"/><rect y="${r(eh - 6 * k - 2)}" width="${W}" height="${r(6 * k + 2)}" fill="${POST_SH}"/>`;
  for (let x = 40 * k; x < W; x += 140 * k + 20) g += `<g transform="translate(${r(x)} ${r(eh * 0.25)}) scale(${r(k * 0.9 + 0.1)})"><rect width="34" height="22" rx="3" fill="#FFFFFF" opacity=".85"/><path d="M1 2 L17 13 L33 2" stroke="${POST}" stroke-width="2.4" fill="none"/></g>`;
  // 아래 나무 계산대
  const cy = H - (P ? 70 : 24);
  g += `<rect y="${cy}" width="${W}" height="${H - cy}" fill="#C98B5A"/><rect y="${cy}" width="${W}" height="${r(12 * k + 2)}" fill="#E3A874"/><rect y="${r(cy + 12 * k + 2)}" width="${W}" height="${r(4 * k + 1)}" fill="#A86F3A"/>`;
  // 칸칸 편지함 (양 끝)
  const box = (x0) => { let s = ''; for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) s += `<rect x="${r(x0 + i * 30 * k)}" y="${r(cy - 150 * k + j * 34 * k)}" width="${r(26 * k)}" height="${r(30 * k)}" rx="${r(4 * k)}" fill="#E3A874"/><rect x="${r(x0 + i * 30 * k + 4 * k)}" y="${r(cy - 150 * k + j * 34 * k + 12 * k)}" width="${r(18 * k)}" height="${r(12 * k)}" fill="${j % 2 ? '#FFFFFF' : '#FFE1A8'}"/>`; return s; };
  if (P) g += box(10) + box(W - 70);
  return g;
}

// ================= 화면 틀 =================
function panel(x, y, W, H, VH, fn, fill = '#FFFFFF', sh = '#EBCFB4') {
  const s = H / VH, vw = W / s;
  F = s < 0.8 ? 1.35 : 1; const inner = fn(vw, VH); F = 1;
  return card(x, y, W, H, fill, Math.round(28 * Math.max(0.6, s)), sh) + `<g transform="translate(${x} ${y}) scale(${r(s * 1000) / 1000})">${inner}</g>`;
}
// 자음 익히기 단계: 변신 이름 찾기 쓰기
const STEPS = ['변신', '이름', '찾기', '쓰기'];
// 텃밭 새싹 아이콘 (단계 표시용)
function sprout(cx, cy, R, c, sh) {
  return `<ellipse cx="${r(cx)}" cy="${r(cy + R * 0.5)}" rx="${r(R)}" ry="${r(R * 0.42)}" fill="${sh}"/><ellipse cx="${r(cx)}" cy="${r(cy + R * 0.42)}" rx="${r(R)}" ry="${r(R * 0.42)}" fill="${c}"/>`;
}
function topBar(P, title, kind, step = 0, color = CORAL, colorSh = CORAL_SH) {
  let g = '';
  if (P) {
    g += closeBtn(58, 104, 30);
    const w = 70 + title.length * 26;
    g += pill(104, 72, w, 62, color, colorSh, T(104 + w / 2, 115, title, 30, '#FFFFFF'));
    if (kind === 'learn') STEPS.forEach((s, i) => {
      const x = 640 + i * 128, on = i === step, done = i < step;
      g += `<circle cx="${x + 22}" cy="${108 + 4}" r="24" fill="${on ? YEL_SH : done ? LEAF_SH : '#EBD9C6'}"/><circle cx="${x + 22}" cy="108" r="24" fill="${on ? '#FFD84D' : done ? LEAF : '#F6E8D8'}"/>` + T(x + 22, 116, done ? '✓' : String(i + 1), 22, on ? '#7A4E00' : done ? '#FFFFFF' : '#BFA58A') + T(x + 74, 116, s, 22, on ? INK : '#A08A74');
    });
    else if (kind) g += T(1120, 116, kind, 24, SUB, 'end');
  } else {
    g += closeBtn(34, 42, 20);
    const w = 44 + title.length * 17;
    g += pill(62, 22, w, 42, color, colorSh, T(62 + w / 2, 51, title, 20, '#FFFFFF'));
    if (kind === 'learn') STEPS.forEach((s, i) => {
      const x = 470 + i * 92, on = i === step, done = i < step;
      g += `<circle cx="${x + 14}" cy="${44 + 3}" r="15" fill="${on ? YEL_SH : done ? LEAF_SH : '#EBD9C6'}"/><circle cx="${x + 14}" cy="44" r="15" fill="${on ? '#FFD84D' : done ? LEAF : '#F6E8D8'}"/>` + T(x + 14, 49, done ? '✓' : String(i + 1), 14, on ? '#7A4E00' : done ? '#FFFFFF' : '#BFA58A') + T(x + 46, 50, s, 15, on ? INK : '#A08A74');
    });
    else if (kind) g += T(808, 52, kind, 16, SUB, 'end');
  }
  return g;
}
function question(P, text, hlc) {
  const parts = text.split('|');
  const render = () => parts.map((p, i) => `<tspan fill="${i % 2 ? (hlc || CONS) : INK}">${p}</tspan>`).join('');
  if (P) return card(36, 152, 1110, 76, '#FFFFFF', 38) + `<text x="76" y="202" font-size="31" class="h" fill="${INK}">${render()}</text>`;
  return card(14, 74, 816, 46, '#FFFFFF', 23) + `<text x="36" y="105" font-size="19" class="h" fill="${INK}">${render()}</text>`;
}
function problem(P, o) {
  const W = P ? 1180 : 844, H = P ? 820 : 390;
  let g = (o.bg === 'post' ? bgPost : bgGarden)(W, H, P);
  g += topBar(P, o.title, o.kind, o.step, o.color, o.colorSh);
  if (o.q) g += question(P, o.q, o.hl);
  const L = P ? [36, 250, 560, 475] : [14, 132, 400, 246], R = P ? [616, 250, 530, 475] : [424, 132, 406, 246];
  g += panel(...L, 475, o.left, o.leftFill || '#FFFFFF');
  g += panel(...R, 475, o.right, o.rightFill || '#FFFFFF');
  return g;
}
function helper(w, text, y = 360) {
  const lines = Array.isArray(text) ? text : [text];
  const bw = Math.min(w - 150, 40 + Math.max(...lines.map((l) => l.length)) * 25 * F), bh = 34 + lines.length * 30 * F;
  y = Math.min(y, 462 - bh);
  return pento(28, y - 20, 70 * Math.min(F, 1.2)) + bubble(126 + (F - 1) * 40, y, bw, 34 + lines.length * 30, lines, 24);
}
function choices(w, n, y, s, each, sel = -1, wrong = -1) {
  const gap = (w - n * s) / (n + 1); let g = '';
  for (let i = 0; i < n; i++) {
    const cx = gap + s / 2 + i * (s + gap), cy = y + s / 2;
    const fill = i === sel ? '#E9FBEF' : i === wrong ? '#FFF0EC' : '#FFFFFF', sh = i === sel ? '#7FD69A' : i === wrong ? '#F5B7A6' : '#EBD9C6';
    g += `<rect x="${r(cx - s / 2)}" y="${r(y + 7)}" width="${s}" height="${s}" rx="${r(s * 0.18)}" fill="${sh}"/><rect x="${r(cx - s / 2)}" y="${y}" width="${s}" height="${s}" rx="${r(s * 0.18)}" fill="${fill}"/>`
      + `<rect x="${r(cx - s / 2)}" y="${y}" width="${s}" height="${s}" rx="${r(s * 0.18)}" fill="none" stroke="${i === sel ? GREEN : '#F3E6D8'}" stroke-width="${i === sel ? 5 : 3}"/>`;
    g += each(cx, cy, s, i);
  }
  return g;
}
// 자모 카드 (가운데 cx,cy, 한 변 s)
function jamoCard(cx, cy, s, ch, color = CONS, opt = {}) {
  const x = cx - s / 2, y = cy - s / 2;
  let g = `<rect x="${r(x)}" y="${r(y + s * 0.05)}" width="${r(s)}" height="${r(s)}" rx="${r(s * 0.22)}" fill="${opt.sh || '#F2C7B0'}"/><rect x="${r(x)}" y="${r(y)}" width="${r(s)}" height="${r(s)}" rx="${r(s * 0.22)}" fill="${opt.bg || '#FFFFFF'}"/>`
    + `<rect x="${r(x + s * 0.12)}" y="${r(y + s * 0.06)}" width="${r(s * 0.5)}" height="${r(s * 0.07)}" rx="${r(s * 0.035)}" fill="#FFFFFF" opacity=".5"/>`;
  if (opt.ring) g += `<rect x="${r(x - 6)}" y="${r(y - 6)}" width="${r(s + 12)}" height="${r(s + 12)}" rx="${r(s * 0.24 + 4)}" fill="none" stroke="${opt.ring}" stroke-width="5"/>`;
  return g + BIG(cx, cy + s * 0.25, ch, s * 0.72, color);
}
// 이름·소리 칩
function nameSound(cx, y, nm, snd, s = 1) {
  const w = 132 * s, h = 64 * s, gap = 16 * s;
  const chip = (x, lab, word, c, sh) => `<rect x="${r(x)}" y="${r(y + 5 * s)}" width="${r(w)}" height="${r(h)}" rx="${r(18 * s)}" fill="${sh}"/><rect x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${r(h)}" rx="${r(18 * s)}" fill="${c}"/>`
    + `<rect x="${r(x + w / 2 - 28 * s)}" y="${r(y - 14 * s)}" width="${r(56 * s)}" height="${r(26 * s)}" rx="${r(13 * s)}" fill="#FFFFFF"/>` + T(x + w / 2, y + 5 * s, lab, 17 * s, c)
    + BIG(x + w / 2, y + h * 0.7, word, 36 * s, '#FFFFFF');
  return chip(cx - w - gap / 2, '이름', nm, NAME, NAME_SH) + chip(cx + gap / 2, '소리', snd, SOUND, SOUND_SH);
}

// ---------- ㄱ 획 (100×100 상자, 한 획: 옆으로 가다 꺾어 아래로) ----------
const G_STROKE = 'M24 26 H72 Q78 26 78 32 V84';
function writePaper(cx, cy, S, round, prog) {
  const k = S / 100, x0 = cx - S / 2, y0 = cy - S / 2;
  let g = `<rect x="${r(x0 - 14)}" y="${r(y0 - 8)}" width="${r(S + 28)}" height="${r(S + 28)}" rx="26" fill="${SOIL}"/><rect x="${r(x0 - 14)}" y="${r(y0 - 14)}" width="${r(S + 28)}" height="${r(S + 28)}" rx="26" fill="${SOIL_LT}"/>`
    + `<rect x="${r(x0)}" y="${r(y0)}" width="${S}" height="${S}" rx="14" fill="#FFFDF5"/>`
    + `<path d="M${r(cx)} ${r(y0 + 10)} V${r(y0 + S - 10)} M${r(x0 + 10)} ${r(cy)} H${r(x0 + S - 10)}" stroke="#F3E1CC" stroke-width="2" stroke-dasharray="10 8"/>`;
  g += `<g transform="translate(${r(x0)} ${r(y0)}) scale(${r(k * 1000) / 1000})">`;
  g += `<path d="${G_STROKE}" stroke="#ECE6DE" stroke-width="14" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  // 쓰는 중: 앞부분만 크레용으로
  if (prog > 0) g += `<path d="${G_STROKE}" stroke="${CONS}" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${r(prog * 110)} 400"/>`;
  g += `<path class="hglow" d="${G_STROKE}" stroke="#FFE27A" stroke-width="18" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/><path d="${G_STROKE}" stroke="#FF7A59" stroke-width="3" stroke-dasharray="6 5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  g += `</g>`;
  const P2 = (x, y) => [x0 + x * k, y0 + y * k];
  const [sx, sy] = P2(24, 26), [ax, ay] = P2(78, 80), [mx, my] = P2(60, 18);
  g += `<path d="M${r(mx - 10)} ${r(my - 9)} L${r(mx + 2)} ${r(my)} L${r(mx - 10)} ${r(my + 9)}" stroke="#FF7A59" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  g += `<path d="M${r(ax - 10)} ${r(ay - 12)} L${r(ax)} ${r(ay + 2)} L${r(ax + 10)} ${r(ay - 12)}" stroke="#FF7A59" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  g += `<circle cx="${r(sx)}" cy="${r(sy)}" r="17" fill="${GREEN}"/><circle cx="${r(sx)}" cy="${r(sy)}" r="17" fill="none" stroke="#FFFFFF" stroke-width="3"/>` + T(sx, sy + 7, '1', 20, '#FFFFFF');
  // 펜 끝 (쓰는 중)
  if (prog > 0) { const [px, py] = P2(24 + Math.min(1, prog * 2) * 54, 26); g += `<circle cx="${r(px)}" cy="${r(py)}" r="11" fill="${CONS}"/><circle cx="${r(px)}" cy="${r(py)}" r="5" fill="#FFFFFF"/>`; }
  // 두 번 쓰기 점 ①②
  [0, 1].forEach((i) => { const cx2 = x0 + S - 40 + i * 32, cy2 = y0 - 34; g += `<circle cx="${r(cx2)}" cy="${r(cy2)}" r="13" fill="${i < round ? GREEN : i === round ? '#FFD84D' : '#F1E6DA'}"/>` + (i < round ? check(cx2, cy2, 13) : T(cx2, cy2 + 6, String(i + 1), 16, i === round ? '#7A4E00' : '#BFA58A')); });
  return g;
}

// ================= 화면들 =================
const CONS_LIST = ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅅ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
const CONS_NAME = ['기역', '니은', '디귿', '리을', '미음', '비읍', '시옷', '이응', '지읒', '치읓', '키읔', '티읕', '피읖', '히읗'];

// 1. 낱말 우체국 · 준비 운동 낱말 카드 (편지에서 나온 카드 한 장)
// 1. 준비 운동 낱말 카드 (매일 1분): 시작 전 → 자동(1초, 새 낱말 2초) → 한 장씩(수동) → 끝
// 오늘의 카드 8장. 마지막 2장은 처음 보는 새 낱말(2초).
const DECK = ['나비', '사자', '포도', '기차', '우유', '사과', '고래', '거미'];
const NEWW = new Set(['고래', '거미', '우유']);
const PIC = { 나비: '#FFEFF5', 사자: '#FFF3DA', 포도: '#F1E9FF', 기차: '#E8F4FF', 우유: '#EAF7FF', 사과: '#FFEDEA', 고래: '#E3F3FF', 거미: '#F2F0EA' };
// 위 띠: 닫기 + 제목 + 진행 점 (cur = 지금 카드, done = 본 카드 수) + 숫자
function warmHead(cur, done, timer) {
  let g = closeBtn(58, 104, 30) + pill(104, 72, 300, 62, POST, POST_SH, '<g transform="translate(140 92)"><rect width="34" height="24" rx="4" fill="#FFFFFF"/><path d="M1 2 L17 14 L33 2" stroke="' + POST + '" stroke-width="3" fill="none"/></g>' + T(270, 115, '오늘의 준비 운동', 28, '#FFFFFF'));
  for (let i = 0; i < 8; i++) {
    const x = 760 + i * 44, on = i === cur, fill = i < done ? CORAL : on ? '#FFD84D' : '#F1DCC8';
    g += '<circle cx="' + r(x) + '" cy="104" r="' + (on ? 14 : 11) + '" fill="' + fill + '"/>';
    if (on) g += '<circle cx="' + r(x) + '" cy="104" r="20" fill="none" stroke="#FFD84D" stroke-width="3" opacity=".6"/>';
    if (NEWW.has(DECK[i]) && i >= done && !on) g += '<circle cx="' + r(x + 9) + '" cy="95" r="5" fill="' + YEL + '"/>';
  }
  if (timer != null) {
    // 1초 타이머 바 (자동일 때만)
    g += '<rect x="744" y="132" width="340" height="10" rx="5" fill="#F1DCC8"/><rect class="htimer" x="744" y="132" width="340" height="10" rx="5" fill="' + CORAL + '" style="transform-origin:744px 137px;transform:scaleX(' + timer + ')"/>';
    g += T(1120, 172, (cur + 1) + ' / 8', 24, '#A86F3A', 'end');
  } else g += T(1120, 150, Math.min(cur + 1, 8) + ' / 8', 24, '#A86F3A', 'end');
  return g;
}
// 새 낱말 표시 (카드 오른쪽 위 별 + "새 낱말")
function newBadge(x, y, s = 1) {
  return '<g transform="translate(' + r(x) + ' ' + r(y) + ') scale(' + s + ')"><rect x="-70" y="-22" width="140" height="44" rx="22" fill="' + YEL_SH + '" transform="translate(0 4)"/><rect x="-70" y="-22" width="140" height="44" rx="22" fill="' + YEL + '"/>'
    + '<path d="M-46 -12 L-42 -3 L-32 -2 L-40 4 L-37 14 L-46 8 L-55 14 L-52 4 L-60 -2 L-50 -3 Z" fill="#FFFFFF"/>' + T(12, 9, '새 낱말', 22, '#7A4E00') + '</g>';
}
// 열린 편지 봉투 (카드 뒤)
const envelope = '<path d="M330 640 V420 L590 300 L850 420 V640 Z" fill="#F6D9B8"/><path d="M330 420 L590 560 L850 420 V640 H330 Z" fill="#FBE7CF"/>';
// 둥근 버튼 (화살표·일시정지): 휴대폰(0.46배)에서도 44pt 넘게 R ≥ 50
function roundBtn(cx, cy, R, c, sh, inner) {
  return '<circle cx="' + r(cx) + '" cy="' + r(cy + R * 0.1) + '" r="' + R + '" fill="' + sh + '"/><circle cx="' + r(cx) + '" cy="' + r(cy) + '" r="' + R + '" fill="' + c + '"/>' + hl(cx - R * 0.25, cy - R * 0.5, R * 0.45, R * 0.18, 0.35) + inner;
}
const chevron = (cx, cy, s, dir, c) => '<path d="M' + r(cx - 8 * s * dir) + ' ' + r(cy - 16 * s) + ' L' + r(cx + 8 * s * dir) + ' ' + r(cy) + ' L' + r(cx - 8 * s * dir) + ' ' + r(cy + 16 * s) + '" stroke="' + c + '" stroke-width="' + r(7 * s) + '" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
const replayIc = (cx, cy, s, c) => '<path d="M' + r(cx + 12 * s) + ' ' + r(cy - 8 * s) + ' A' + r(15 * s) + ' ' + r(15 * s) + ' 0 1 0 ' + r(cx + 14 * s) + ' ' + r(cy + 6 * s) + '" stroke="' + c + '" stroke-width="' + r(5 * s) + '" fill="none" stroke-linecap="round"/><path d="M' + r(cx + 4 * s) + ' ' + r(cy - 16 * s) + ' L' + r(cx + 15 * s) + ' ' + r(cy - 9 * s) + ' L' + r(cx + 5 * s) + ' ' + r(cy - 1 * s) + '" fill="' + c + '"/>';
function warmScene(P, inner) {
  const W = P ? 1180 : 844, H = P ? 820 : 390, s = P ? 1 : 0.46, ox = P ? 0 : (W - 1180 * s) / 2;
  return bgPost(W, H, P) + '<g transform="translate(' + r(ox) + ' 0) scale(' + s + ')">' + inner + '</g>';
}
// 1-1. 시작 전: 첫 카드 + 큰 시작(자동) + 한 장씩 보기(수동)
function warmup(P) {
  let g = warmHead(0, 0);
  g += envelope;
  g += '<g class="hbob">' + wordCard(590, 190, 330, '나비', { picBg: PIC.나비 }) + '</g>';
  g += spk(800, 230, 38);
  g += sparkle(400, 220, 1.5) + sparkle(800, 330, 1.1, '#FF8FB3', 0.6);
  g += bubble(50, 250, 320, 76, ['시작을 누르면', '카드가 휙휙 넘어가!'], 25, 'down') + pento(80, 400, 120, 'hbob');
  // 오늘 카드 수 알림
  g += '<rect x="66" y="600" width="250" height="46" rx="23" fill="#FFFFFF" opacity=".9"/>' + T(191, 631, '오늘 8장 · 새 낱말 3장', 21, '#A86F3A');
  // 버튼: 큰 시작(자동) + 옆 작은 한 장씩 보기(수동)
  g += '<g class="hpop">' + bigBtn(420, 668, 340, 104, GREEN, GREEN_SH, '시작', '<circle cx="520" cy="720" r="30" fill="#FFFFFF" opacity=".25"/>' + playTri(522, 720, 1.4)) + '</g>';
  g += pill(800, 680, 260, 96, '#FFFFFF', '#E3C9B0', '<g transform="translate(838 728)"><rect x="-14" y="-18" width="28" height="36" rx="6" fill="none" stroke="' + POST + '" stroke-width="4"/><path d="M-6 -6 H6 M-6 2 H6" stroke="' + POST + '" stroke-width="3.4" stroke-linecap="round"/></g>' + T(948, 739, '한 장씩 보기', 26, INK));
  return warmScene(P, g);
}
// 1-2. 자동: 1초마다 휙 (새 낱말은 2초). 누를 버튼 없음, 구석 일시정지는 부모용
function warmupAuto(P) {
  let g = warmHead(3, 3, 0.62);
  g += envelope;
  // 넘어간 카드 (왼쪽 더미)
  g += '<g transform="rotate(-12 230 430)" opacity=".85">' + wordCard(230, 340, 140, '사자', { picBg: PIC.사자 }) + '</g>';
  g += '<g transform="rotate(-6 260 420)" opacity=".95">' + wordCard(262, 320, 150, '포도', { picBg: PIC.포도 }) + '</g>';
  // 들어오는 다음 카드 (오른쪽에서 겹쳐 들어옴, 새 낱말)
  g += '<g transform="rotate(7 820 420)">' + wordCard(790, 250, 290, '우유', { picBg: PIC.우유 }) + newBadge(868, 300, 0.9) + '</g>';
  // 지금 카드: 왼쪽으로 휙 넘어가는 중
  g += '<g class="hswipe"><g transform="rotate(-4 560 420)">' + wordCard(560, 196, 330, '기차', { picBg: PIC.기차 }) + '</g></g>';
  // 휙 바람 줄
  [0, 1, 2].forEach((k) => { g += '<path d="M' + (372 - k * 16) + ' ' + (226 + k * 32) + ' h-' + (64 - k * 14) + '" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round" opacity=".9"/>'; });
  // 소리 자리 (읽어 주는 중)
  g += '<g class="hglow"><circle cx="590" cy="660" r="52" fill="#FFD9C2"/></g>' + spk(590, 660, 38);
  g += pento(70, 560, 110, 'hbob') + bubble(196, 590, 170, 70, ['기차!'], 30);
  // 부모용 잠깐 멈춤 (구석, 휴대폰에서도 44pt 넘게)
  g += roundBtn(1100, 730, 50, '#FFFFFF', '#E3C9B0', '<rect x="1084" y="712" width="11" height="36" rx="4" fill="' + SUB + '"/><rect x="1105" y="712" width="11" height="36" rx="4" fill="' + SUB + '"/>');
  return warmScene(P, g);
}
// 1-3. 한 장씩 보기 (수동): 좌우 화살표, 밀어서 넘기기, 다시 자동
function warmupManual(P) {
  let g = warmHead(4, 4);
  g += envelope;
  g += '<g transform="rotate(-8 180 430)" opacity=".85">' + wordCard(180, 360, 120, '기차', { picBg: PIC.기차 }) + '</g>';
  g += wordCard(590, 190, 330, '우유', { picBg: PIC.우유, ring: YEL }) + newBadge(700, 206);
  g += spk(800, 300, 38);
  // 좌우 화살표 (휴대폰 0.46배 → 지름 약 52pt)
  g += roundBtn(330, 400, 58, '#FFFFFF', '#E3C9B0', chevron(330, 400, 1.3, -1, POST));
  g += roundBtn(850, 400, 58, POST, POST_SH, chevron(852, 400, 1.3, 1, '#FFFFFF'));
  // 밀어서 넘기기 안내 (손가락 + 양쪽 화살)
  g += '<g opacity=".85"><path d="M480 632 h-34 m0 0 l12 -10 m-12 10 l12 10 M700 632 h34 m0 0 l-12 -10 m12 10 l-12 10" stroke="#A86F3A" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' + T(590, 641, '밀어서 넘겨도 돼', 24, '#A86F3A') + '</g>';
  g += pento(70, 560, 110, 'hbob') + bubble(196, 560, 230, 70, ['천천히 봐도 돼!'], 26);
  g += bigBtn(450, 676, 300, 100, GREEN, GREEN_SH, '다시 자동', playTri(500, 726, 1.2));
  return warmScene(P, g);
}
// 1-4. 끝: 한 번 더 / 확인하러 가자
function warmupEnd(P) {
  let g = warmHead(8, 8);
  DECK.forEach((w, i) => {
    const cx = 590 + ((i % 4) - 1.5) * 160, y = 178 + Math.floor(i / 4) * 190;
    g += '<g transform="rotate(' + ((i % 2 ? 1 : -1) * 3) + ' ' + cx + ' ' + (y + 80) + ')">' + wordCard(cx, y, 128, w, { picBg: PIC[w] }) + check(cx + 52, y + 8, 15, CORAL) + '</g>';
  });
  g += sparkle(250, 230, 1.6) + sparkle(940, 210, 1.3, '#FF8FB3', 0.5) + sparkle(960, 480, 1.1, '#FFD84D', 0.9) + sparkle(230, 470, 1.1, '#7FC9F0', 0.3);
  g += pento(40, 566, 120, 'hpop') + bubble(176, 560, 300, 76, ['8장 다 봤어! 최고!'], 27);
  g += pill(300, 676, 290, 100, '#FFFFFF', '#E3C9B0', replayIc(354, 726, 1.3, POST) + T(470, 737, '한 번 더 볼까?', 28, POST));
  g += '<g class="hpop">' + bigBtn(616, 676, 380, 100, GREEN, GREEN_SH, '확인하러 가자!', arrowR(668, 726, 1.2)) + '</g>';
  return warmScene(P, g);
}
// 2. 준비 운동 확인: 그림 보고 낱말 고르기
function warmupCheck(P) {
  const ops = ['나비', '나무', '사자', '바다'];
  return problem(P, {
    bg: 'post', title: '준비 운동 확인', kind: '확인 1 / 3', color: POST, colorSh: POST_SH,
    q: '그림에 맞는 |낱말|을 골라 봐!',
    left: (w) => {
      let s = `<rect x="14" y="14" width="${r(w - 28)}" height="447" rx="22" fill="#FFEFF5"/>` + sparkle(w * 0.2, 90, 1.4) + sparkle(w * 0.8, 120, 1, '#FF8FB3', 0.5);
      s += `<g class="hbob">${ART.나비(w / 2, 330, 2.4)}</g>`;
      s += spk(w - 70, 70, 34) ;
      s += `<rect x="${r(w / 2 - 110)}" y="390" width="220" height="48" rx="24" fill="#FFFFFF"/>` + T(w / 2, 423, '누구일까?', 24, '#C0566C');
      return s;
    },
    right: (w) => {
      const bw = (w - 90) / 2, bh = 108; let s = '';
      ops.forEach((t, i) => {
        const x = 30 + (i % 2) * (bw + 30), y = 36 + Math.floor(i / 2) * (bh + 26), sel = i === 0;
        s += `<rect x="${r(x)}" y="${y + 7}" width="${r(bw)}" height="${bh}" rx="26" fill="${sel ? '#7FD69A' : '#EBD9C6'}"/><rect x="${r(x)}" y="${y}" width="${r(bw)}" height="${bh}" rx="26" fill="${sel ? '#E9FBEF' : '#FFFFFF'}"/>`;
        if (sel) s += `<rect x="${r(x)}" y="${y}" width="${r(bw)}" height="${bh}" rx="26" fill="none" stroke="${GREEN}" stroke-width="5"/>` + check(x + bw - 24, y + 22, 15);
        s += BIG(x + bw / 2, y + bh * 0.68, t, 50, INK);
      });
      s += helper(w, ['맞았어! 나비!', '팔랑팔랑 날개가 있지?'], 320);
      return s;
    },
  });
}
// 3. 글자 텃밭 입구 (밭 고르기 + 오늘 배울 자음 + 출발)
function gardenEntry(P) {
  const W = P ? 1180 : 844, H = P ? 820 : 390;
  let g = bgGarden(W, H, P);
  if (P) g += closeBtn(58, 104, 30) + pill(104, 72, 236, 62, LEAF_SH, '#4FA35E', T(222, 115, '글자 텃밭', 31, '#FFFFFF')) + pill(360, 72, 250, 62, PERS, PERS_SH, `<g transform="translate(398 112) scale(.42)">${ART.가지(0, 20, 1)}</g>` + T(512, 114, '열매 바구니', 26, '#FFFFFF'));
  else g += closeBtn(34, 42, 20) + pill(62, 22, 150, 42, LEAF_SH, '#4FA35E', T(137, 51, '글자 텃밭', 20, '#FFFFFF')) + pill(224, 22, 170, 42, PERS, PERS_SH, `<g transform="translate(248 50) scale(.28)">${ART.가지(0, 20, 1)}</g>` + T(320, 50, '열매 바구니', 17, '#FFFFFF'));
  const fields = [
    { t: '자음 밭', ex: 'ㄱㄴㄷ', c: CONS, sub: '14자 중 3자' },
    { t: '모음 밭', ex: 'ㅏㅑㅓ', c: VOW, sub: '자음 다음에 열려요' },
    { t: '가나다라 밭', ex: '가나다', c: SYL, sub: '자음+모음 합체' },
  ];
  const left = (w, h) => {
    let s = `<rect x="14" y="14" width="${r(w - 28)}" height="${h - 28}" rx="22" fill="#FFF3E2"/>` + T(w / 2, 62, '어느 밭에 갈까?', 28, '#A86F3A');
    fields.forEach((f, i) => {
      const fw = (w - 100) / 3, cx = 36 + fw / 2 + i * (fw + 14), top = 110, fh = h - 170, on = i === 0, lock = i > 0;
      if (on) s += `<rect class="hglow" x="${r(cx - fw / 2 - 8)}" y="${top - 8}" width="${r(fw + 16)}" height="${fh + 16}" rx="30" fill="#FFE27A"/>`;
      s += `<rect x="${r(cx - fw / 2)}" y="${top + 8}" width="${r(fw)}" height="${fh}" rx="26" fill="${SOIL}"/><rect x="${r(cx - fw / 2)}" y="${top}" width="${r(fw)}" height="${fh}" rx="26" fill="${lock ? '#E8D6C2' : SOIL_LT}"/>`;
      // 이랑 3줄 + 새싹
      for (let k = 0; k < 3; k++) { const y = top + 150 + k * 62; s += `<rect x="${r(cx - fw / 2 + 14)}" y="${y}" width="${r(fw - 28)}" height="22" rx="11" fill="${lock ? '#D9C4AE' : SOIL}"/>`; [-1, 0, 1].forEach((d) => { const sx = cx + d * fw * 0.26; s += `<path d="M${r(sx)} ${y + 4} q-10 -18 -20 -14 q6 14 20 14 q10 -18 20 -14 q-6 14 -20 14" fill="${lock ? '#C9D8C0' : LEAF}"/>`; }); }
      // 표지판
      s += `<rect x="${r(cx - 4)}" y="${top + 40}" width="8" height="70" fill="#8A5A33"/><rect x="${r(cx - fw * 0.4)}" y="${top + 24}" width="${r(fw * 0.8)}" height="70" rx="16" fill="#FFFFFF"/>` + BIG(cx, top + 76, f.ex, 40, lock ? '#C9B8A4' : f.c);
      s += `<rect x="${r(cx - fw * 0.42)}" y="${top + fh - 64}" width="${r(fw * 0.84)}" height="44" rx="22" fill="${lock ? '#CDBBA8' : f.c}"/>` + T(cx, top + fh - 34, f.t, 22, '#FFFFFF');
      if (lock) s += `<circle cx="${r(cx + fw * 0.36)}" cy="${top + 18}" r="18" fill="#BFA58A"/><path d="M${r(cx + fw * 0.36 - 6)} ${top + 16} v-5 a6 6 0 0 1 12 0 v5" stroke="#FFFFFF" stroke-width="2.6" fill="none"/><rect x="${r(cx + fw * 0.36 - 9)}" y="${top + 15}" width="18" height="13" rx="3" fill="#FFFFFF"/>`;
    });
    return s;
  };
  const right = (w, h) => {
    const wide = w > 600;
    let s = pento(22, 18, 84, 'hbob') + bubble(130, 30, wide ? 380 : w - 152, 82, ['오늘은 ㄹ을', '심어 볼까?'], 24);
    s += `<rect x="22" y="140" width="${r(w - 44)}" height="${wide ? 220 : 280}" rx="22" fill="#FFF3E2"/>`;
    s += `<rect x="40" y="154" width="150" height="40" rx="20" fill="${CONS}"/>` + T(115, 182, '자음 밭', 22, '#FFFFFF') + T(w - 42, 182, '14자 중 3자', 20, SUB, 'end');
    const cols = wide ? 7 : 5, tw = wide ? 62 : 64, gap = (w - 60 - cols * tw) / (cols - 1);
    CONS_LIST.slice(0, wide ? 14 : 10).forEach((ch, i) => {
      const col = i % cols, row = Math.floor(i / cols), cx = 30 + tw / 2 + col * (tw + gap), cy = 240 + row * (tw + 26);
      const learned = i < 3, today = i === 3, sel = today;
      if (sel) s += `<rect class="hglow" x="${r(cx - tw / 2 - 6)}" y="${r(cy - tw / 2 - 6)}" width="${tw + 12}" height="${tw + 12}" rx="18" fill="#FFE27A"/>`;
      s += jamoCard(cx, cy, tw, ch, learned ? CONS : today ? INK : '#D3C6B8', { bg: learned || today ? '#FFFFFF' : '#F4EDE5', sh: learned ? '#F2C7B0' : '#E2D6C9', ring: sel ? '#FF8A3C' : null });
      if (learned) s += check(cx + tw * 0.4, cy - tw * 0.4, 10);
      if (today) s += `<rect x="${r(cx - 24)}" y="${r(cy + tw / 2 - 2)}" width="48" height="22" rx="11" fill="${CONS}"/>` + T(cx, cy + tw / 2 + 15, '오늘', 15, '#FFFFFF');
    });
    return s;
  };
  if (P) g += panel(36, 166, 664, 556, 556, left) + panel(724, 166, 422, 556, 556, (w, h) => right(w, h) + bigBtn(40, 456, w - 80, 74, GREEN, GREEN_SH, '글자 배우기 출발', playTri(96, 493, 1.1)));
  else g += panel(14, 78, 420, 302, 556, left) + panel(444, 78, 386, 302, 556, (w, h) => right(w, h) + bigBtn(30, 470, w - 60, 66, GREEN, GREEN_SH, '글자 배우기 출발', ''));
  return g;
}
// 4-① 변신: 기린 → ㄱ
function morph(P) {
  return problem(P, {
    title: '자음 밭 · ㄱ', kind: 'learn', step: 0, q: '기린이 글자로 |변신|해요! 잘 봐!',
    left: (w) => {
      let s = `<rect x="14" y="14" width="${r(w - 28)}" height="447" rx="22" fill="#FFE9D2"/>` + cloud(w * 0.2, 70, 1.1) + cloud(w * 0.78, 54, 0.9);
      const xs = [w * 0.18, w * 0.5, w * 0.82], y = 270;
      xs.forEach((x) => { s += `<ellipse cx="${r(x)}" cy="${y + 74}" rx="${w > 650 ? 96 : 80}" ry="22" fill="${SOIL}"/><ellipse cx="${r(x)}" cy="${y + 70}" rx="${w > 650 ? 96 : 80}" ry="22" fill="${SOIL_LT}"/>`; });
      // 뜻 이름표
      s += `<rect x="${r(xs[0] - 54)}" y="40" width="108" height="44" rx="22" fill="#FFFFFF"/>` + T(xs[0], 72, '기린', 26, INK);
      s += `<g class="hbob">${ART.기린(xs[0] + 4, y + 70, 1.55)}</g>`;
      // 가운데: 흐린 기린 위에 ㄱ 굵은 선
      s += `<g opacity=".6">${ART.기린(xs[1] + 4, y + 70, 1.55)}</g><path d="M${r(xs[1] - 50)} ${y - 92} H${r(xs[1] + 28)} V${y + 30}" stroke="${CONS}" stroke-width="16" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>`;
      s += `<g class="hpop">` + jamoCard(xs[2], y - 10, 128, 'ㄱ', CONS, { ring: '#FFD84D' }) + `</g>` + sparkle(xs[2] + 72, y - 84, 1.4) + sparkle(xs[2] - 76, y - 60, 1, '#FFD84D', 0.7);
      [0, 1].forEach((i) => { const x = (xs[i] + xs[i + 1]) / 2; s += `<path d="M${r(x - 18)} ${y - 10} H${r(x + 10)} M${r(x + 2)} ${y - 22} L${r(x + 16)} ${y - 10} L${r(x + 2)} ${y + 2}" stroke="${PERS}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`; });
      ['그림', '그림 글자', '자음 ㄱ'].forEach((t, i) => { s += `<rect x="${r(xs[i] - 80)}" y="${y + 104}" width="160" height="42" rx="21" fill="#FFFFFF"/>` + T(xs[i], y + 133, t, 22, i === 2 ? CONS : INK); });
      return s;
    },
    right: (w) => {
      let s = T(w / 2, 70, '기린 목이 ㄱ이 되었어요', 28, '#A86F3A');
      s += `<rect x="30" y="96" width="${r(w - 60)}" height="170" rx="22" fill="#FFF3E2"/>`;
      s += ART.기린(w / 2 - 110, 240, 1) + T(w / 2 - 30, 196, '→', 40, SUB) + BIG(w / 2 + 70, 226, 'ㄱ', 120, CONS);
      s += helper(w, ['기린 목처럼 옆으로 갔다 쭉!'], 290);
      const bw = (w - 84) / 2;
      s += pill(30, 398, bw, 58, CORAL, CORAL_SH, playTri(30 + bw / 2 - 56, 427, 0.9) + T(30 + bw / 2 + 14, 437, '다시 보기', 22, '#FFFFFF'));
      s += bigBtn(54 + bw, 398, bw, 58, GREEN, GREEN_SH, '다음', '');
      return s;
    },
  });
}
// 4-② 이름: 기역, 소리 그
function nameScreen(P) {
  return problem(P, {
    title: '자음 밭 · ㄱ', kind: 'learn', step: 1, q: '|ㄱ|의 이름과 소리를 들어 봐!',
    left: (w) => {
      let s = `<rect x="14" y="14" width="${r(w - 28)}" height="447" rx="22" fill="#FFF3E2"/>`;
      s += `<ellipse cx="${r(w / 2)}" cy="262" rx="190" ry="44" fill="${SOIL}"/><ellipse cx="${r(w / 2)}" cy="256" rx="190" ry="44" fill="${SOIL_LT}"/>`;
      s += `<g class="hbob">` + jamoCard(w / 2, 160, 210, 'ㄱ', CONS) + `</g>` + sparkle(w / 2 + 128, 76, 1.3) + sparkle(w / 2 - 130, 110, 1, '#FFD84D', 0.6);
      s += nameSound(w / 2, 318, '기역', '그', 1.15);
      s += T(w / 2, 446, '이름은 기역, 소리는 그', 26, INK);
      return s;
    },
    right: (w) => {
      let s = `<rect x="24" y="24" width="${r(w - 48)}" height="200" rx="24" fill="#FFF6D6"/>`;
      s += T(w / 2, 70, 'ㄱ이 들어간 낱말', 24, '#A86F3A');
      const ws = ['기차', '고래', '거미'];
      ws.forEach((t, i) => { const cx = w * (0.22 + i * 0.28); s += wordCard(cx, 88, 112, t, { mark: 0, markC: CONS }); });
      const bw = (w - 84) / 2;
      s += pill(30, 268, bw, 62, NAME, NAME_SH, speakerIc(66, 304, 1.1) + T(30 + bw / 2 + 20, 310, '이름 듣기', 24, '#FFFFFF'));
      s += pill(54 + bw, 268, bw, 62, SOUND, SOUND_SH, speakerIc(90 + bw, 304, 1.1) + T(54 + bw * 1.5 + 20, 310, '소리 듣기', 24, '#FFFFFF'));
      s += pento(30, 352, 64) + bubble(118, 372, w - 330, 60, '그-, 그-, 기역!', 22);
      s += bigBtn(w - 190, 374, 160, 58, GREEN, GREEN_SH, '다음', '');
      return s;
    },
  });
}
// 4-③ 찾기: 낱말 카드 속 ㄱ 찾기
function findScreen(P) {
  const cards = ['기차', '나비', '거미', '사자', '고래', '포도'];
  const hasG = [true, false, true, false, true, false], found = [0, 2];
  return problem(P, {
    title: '자음 밭 · ㄱ', kind: 'learn', step: 2, q: '|ㄱ|이 숨어 있는 낱말 카드를 모두 찾아 봐!',
    left: (w) => {
      let s = `<rect x="14" y="14" width="${r(w - 28)}" height="447" rx="22" fill="#FFF3E2"/>`;
      const cw = (w - 120) / 3;
      cards.forEach((t, i) => {
        const col = i % 3, row = Math.floor(i / 3), cx = 40 + cw / 2 + col * (cw + 20), y = 30 + row * (cw * 1.22 + 22);
        const f = found.includes(i), wrong = i === 3;
        s += `<g transform="translate(${r(cx)} ${r(y)}) scale(${r(cw / 150 * 1000) / 1000}) translate(${-r(cx)} ${-r(y)})">` + wordCard(cx, y, 150, t, f ? { mark: 0, markC: CONS, ring: GREEN, tint: '#F2FBF1' } : wrong ? { ring: '#FF8A6B' } : {}) + `</g>`;
        if (f) s += check(cx + cw * 0.42, y + 4, 17);
      });
      return s;
    },
    right: (w) => {
      let s = T(w / 2, 66, '찾은 카드', 28, '#A86F3A');
      const n = 3, tw = 96, gap = (w - n * tw) / (n + 1);
      for (let i = 0; i < n; i++) { const cx = gap + tw / 2 + i * (tw + gap); s += i < 2 ? `<g class="${i === 1 ? 'hpop' : ''}">${jamoCard(cx, 150, tw, 'ㄱ', CONS)}</g>` + check(cx + tw * 0.4, 150 - tw * 0.4, 14) : `<rect x="${r(cx - tw / 2)}" y="102" width="${tw}" height="${tw}" rx="20" fill="#FFF3E2" stroke="#EBD9C6" stroke-width="3" stroke-dasharray="8 6"/>` + T(cx, 162, '?', 36, '#D3BFA8'); }
      s += T(w / 2, 248, '2장 찾았어요 · 1장 더!', 24, SUB);
      s += `<rect x="30" y="270" width="${r(w - 60)}" height="64" rx="18" fill="#FFF0EC"/>` + T(w / 2, 312, '사자는 ㅅ이 숨어 있어요!', 22, '#C0566C');
      s += helper(w, ['글자 맨 앞을', '잘 봐!'], 362);
      return s;
    },
  });
}
// 4-④ 쓰기: ㄱ 한 획, 두 번째 쓰기
function writeScreen(P) {
  return problem(P, {
    title: '자음 밭 · ㄱ', kind: 'learn', step: 3, q: '|ㄱ|을 한 번 더 써 볼까? (2번째)',
    left: (w) => {
      let s = `<rect x="14" y="14" width="${r(w - 28)}" height="447" rx="22" fill="#FFF3E2"/>`;
      s += writePaper(w / 2, 250, 320, 1, 0.45);
      return s;
    },
    right: (w) => {
      let s = jamoCard(76, 86, 92, 'ㄱ', CONS) + T(140, 82, '기역', 30, INK, 'start') + T(140, 116, '한 번에 쭉!', 22, SUB, 'start');
      s += `<rect x="30" y="160" width="${r(w - 60)}" height="140" rx="22" fill="#FFF6D6"/>`;
      s += T(w / 2, 198, '쓰는 순서', 24, '#A86F3A');
      s += `<g transform="translate(${r(w / 2 - 120)} 212)"><path d="M0 30 H50" stroke="${CONS}" stroke-width="10" stroke-linecap="round"/><path d="M40 18 L54 30 L40 42" stroke="${CONS}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>` + T(w / 2 - 34, 252, '옆으로', 24, INK, 'start');
      s += `<g transform="translate(${r(w / 2 + 50)} 206)"><path d="M18 0 V54" stroke="${CONS}" stroke-width="10" stroke-linecap="round"/><path d="M6 44 L18 58 L30 44" stroke="${CONS}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>` + T(w / 2 + 92, 252, '쭉', 24, INK, 'start');
      s += helper(w, ['잘 썼어요!', '한 번 더 써 볼까?'], 330);
      return s;
    },
  });
}
// 5. 가나다라: ㄱ 씨앗 + ㅏ 물 → 가 열매
function combine(P) {
  const row = ['가', '나', '다', '라', '마', '바'];
  return problem(P, {
    title: '가나다라 밭', kind: '글자 3 / 10', color: SYL, colorSh: '#6A3FB0', q: '|ㄱ| 씨앗에 |ㅏ| 물을 주면 무슨 글자가 열릴까?', hl: SYL,
    left: (w) => {
      let s = `<rect x="14" y="14" width="${r(w - 28)}" height="447" rx="22" fill="#FFE9D2"/>` + cloud(w * 0.78, 60, 0.9);
      // 흙 두둑
      s += `<ellipse cx="${r(w / 2)}" cy="410" rx="${r(w * 0.42)}" ry="40" fill="${SOIL}"/><ellipse cx="${r(w / 2)}" cy="402" rx="${r(w * 0.42)}" ry="40" fill="${SOIL_LT}"/>`;
      // 줄기 + 잎 + 열매
      const cx = w / 2;
      s += `<g class="hgrow"><path d="M${r(cx)} 404 C${r(cx - 6)} 340 ${r(cx + 8)} 290 ${r(cx)} 236" stroke="#4FA35E" stroke-width="12" fill="none" stroke-linecap="round"/>`
        + `<path d="M${r(cx)} 330 q-60 -30 -80 -6 q40 26 80 6 Z" fill="${LEAF}"/><path d="M${r(cx)} 300 q60 -34 82 -8 q-40 28 -82 8 Z" fill="${LEAF_SH}"/>`
        + `<circle cx="${r(cx)}" cy="${r(196 + 6)}" r="64" fill="${PERS_SH}"/><circle cx="${r(cx)}" cy="196" r="64" fill="${PERS}"/><path d="M${r(cx - 22)} 138 L${r(cx)} 150 L${r(cx + 22)} 138 L${r(cx + 12)} 132 L${r(cx)} 142 L${r(cx - 12)} 132 Z" fill="#4FA35E"/>` + hl(cx - 26, 170, 14, 8) + `<rect x="${r(cx - 38)}" y="156" width="76" height="76" rx="22" fill="#FFFFFF" opacity=".9"/>` + BIG(cx, 218, '?', 64, SYL) + `</g>`;
      s += sparkle(cx + 80, 150, 1.3) + sparkle(cx - 86, 180, 1, '#FFD84D', 0.6);
      // 왼쪽: ㄱ 씨앗 봉투, 오른쪽: ㅏ 물뿌리개
      s += `<g transform="translate(${r(w * 0.16)} 250)"><rect x="-46" y="-60" width="92" height="110" rx="14" fill="#F2C7B0"/><rect x="-46" y="-66" width="92" height="110" rx="14" fill="#FFFFFF"/><path d="M-46 -40 H46" stroke="${CONS}" stroke-width="5" stroke-dasharray="6 5"/>` + BIG(0, 20, 'ㄱ', 64, CONS) + `</g>` + T(w * 0.16, 342, '자음 씨앗', 20, CONS);
      s += `<g transform="translate(${r(w * 0.84)} 230) scale(-1 1)"><path d="M-40 -10 H30 V50 Q30 60 20 60 H-30 Q-40 60 -40 50 Z" fill="#3F8FD6"/><path d="M-40 -16 H30 V44 Q30 54 20 54 H-30 Q-40 54 -40 44 Z" fill="#5AAEF0"/><path d="M30 0 L66 -30" stroke="#5AAEF0" stroke-width="10" stroke-linecap="round"/><path d="M-40 4 q-26 0 -26 24 q0 18 26 16" stroke="#3F8FD6" stroke-width="7" fill="none"/>` + hl(-24, -6, 10, 4) + `</g>` + BIG(w * 0.84 + 5, 270, 'ㅏ', 46, '#FFFFFF') + `<g>`+ `</g>` + T(w * 0.84, 342, '모음 물', 20, VOW);
      // 물방울
      [0, 0.4, 0.8].forEach((d, i) => { s += `<path class="hdrop" style="animation-delay:${d}s" d="M${r(w * 0.84 - 74 - i * 9)} ${200 + i * 10} q6 10 0 14 q-6 -4 0 -14 Z" fill="#5AAEF0"/>`; });
      return s;
    },
    right: (w) => {
      const ops = ['가', '거', '나', '고'], sz = w > 600 ? 150 : 112;
      let s = choices(w, 4, 40, sz, (cx, cy, z, i) => BIG(cx, cy + z * 0.24, ops[i], z * 0.62, SYL));
      // 오늘 거둔 글자 줄
      s += `<rect x="30" y="${40 + sz + 30}" width="${r(w - 60)}" height="88" rx="22" fill="#F3ECFF"/>`;
      row.forEach((t, i) => { const cx = 30 + (w - 60) * (i + 0.5) / 6, cy = 40 + sz + 74; s += i < 2 ? `<circle cx="${r(cx)}" cy="${cy}" r="30" fill="${PERS}"/>` + BIG(cx, cy + 12, t, 32, '#FFFFFF') : `<circle cx="${r(cx)}" cy="${cy}" r="30" fill="none" stroke="#D6C6F2" stroke-width="3" stroke-dasharray="6 5"/>` + BIG(cx, cy + 12, t, 30, '#D6C6F2'); });
      s += helper(w, ['그 + 아 = ?', '소리를 이어 봐!'], 330);
      return s;
    },
  });
}
// 6. 낱말 맞추기: 사☐ → 과
function wordFill(P) {
  const ops = ['과', '고', '가', '구'];
  return problem(P, {
    bg: 'post', title: '낱말 맞추기', kind: '문제 2 / 10', color: POST, colorSh: POST_SH, q: '그림을 보고 |빈칸|에 들어갈 글자를 골라 봐!', hl: POST,
    left: (w) => {
      let s = `<rect x="14" y="14" width="${r(w - 28)}" height="447" rx="22" fill="#FFF3E2"/>`;
      // 편지 봉투 위 그림
      s += `<rect x="${r(w / 2 - 170)}" y="44" width="340" height="230" rx="24" fill="#F6D9B8"/><rect x="${r(w / 2 - 170)}" y="38" width="340" height="230" rx="24" fill="#FFFFFF"/><path d="M${r(w / 2 - 170)} 60 L${r(w / 2)} 150 L${r(w / 2 + 170)} 60" stroke="#F6D9B8" stroke-width="4" fill="none"/>`;
      s += `<g class="hbob">${ART.사과(w / 2, 250, 1.9)}</g>`;
      s += spk(w / 2 + 140, 70, 28);
      // 글자 칸 2개
      const bx = w / 2 - 150, by = 310;
      s += `<rect x="${r(bx)}" y="${by + 7}" width="130" height="130" rx="26" fill="#EBD9C6"/><rect x="${r(bx)}" y="${by}" width="130" height="130" rx="26" fill="#FFFFFF"/>` + BIG(bx + 65, by + 96, '사', 86, INK);
      s += `<rect class="hglow" x="${r(bx + 160)}" y="${by - 6}" width="142" height="142" rx="30" fill="#FFE27A"/><rect x="${r(bx + 166)}" y="${by}" width="130" height="130" rx="26" fill="#FFFFFF" stroke="${POST}" stroke-width="4" stroke-dasharray="10 7"/>` + BIG(bx + 231, by + 92, '?', 74, POST);
      return s;
    },
    right: (w) => {
      const sz = w > 600 ? 150 : 112;
      let s = choices(w, 4, 50, sz, (cx, cy, z, i) => BIG(cx, cy + z * 0.24, ops[i], z * 0.62, INK));
      s += `<rect x="30" y="${50 + sz + 34}" width="${r(w - 60)}" height="70" rx="20" fill="#FFF6D6"/>` + T(w / 2, 50 + sz + 78, '빨갛고 동그란 과일 이름은?', 22, '#A86F3A');
      s += helper(w, ['사… 뭐였더라?', '그림을 잘 봐!'], 330);
      return s;
    },
  });
}
// 7. 보상: 글자 열매 바구니
function basket(P) {
  const W = P ? 1180 : 844, H = P ? 820 : 390;
  let g = bgGarden(W, H, P);
  const s = P ? 1 : 0.46;
  g += `<g transform="translate(${W / 2} 0) scale(${s}) translate(-590 0)">`;
  g += T(590, 130, 'ㄱ 열매를 거뒀어요!', 54, '#A86F3A');
  // 바구니
  g += `<path d="M330 430 H850 L800 650 Q795 670 775 670 H405 Q385 670 380 650 Z" fill="#A86F3A"/><path d="M330 420 H850 L804 636 Q799 656 779 656 H401 Q381 656 376 636 Z" fill="#C98B5A"/>`;
  for (let k = 0; k < 5; k++) g += `<path d="M${350 + k * 4} ${470 + k * 38} H${830 - k * 4}" stroke="#A86F3A" stroke-width="6" opacity=".7"/>`;
  g += `<path d="M380 430 Q590 230 800 430" stroke="#A86F3A" stroke-width="18" fill="none" stroke-linecap="round"/>`;
  // 열매들 (배운 자음) + 새로 떨어지는 ㄱ 열매
  const fruit = (cx, cy, R, ch, c = PERS, sh = PERS_SH) => `<circle cx="${cx}" cy="${cy + R * 0.1}" r="${R}" fill="${sh}"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="${c}"/>` + hl(cx - R * 0.38, cy - R * 0.42, R * 0.26, R * 0.15) + `<path d="M${cx - R * 0.3} ${cy - R * 0.92} L${cx} ${cy - R * 0.8} L${cx + R * 0.3} ${cy - R * 0.92}" fill="#4FA35E"/>` + BIG(cx, cy + R * 0.36, ch, R * 1.05, '#FFFFFF');
  g += fruit(450, 420, 56, 'ㄴ', '#FF9DB0', '#F07A92') + fruit(560, 406, 60, 'ㄷ', '#5AAEF0', '#3F8FD6') + fruit(730, 418, 56, 'ㄹ', '#8A5BD6', '#6A3FB0');
  g += `<g class="hpop">${fruit(640, 286, 74, 'ㄱ')}</g>`;
  for (let k = 0; k < 7; k++) { const a = Math.PI * (1.02 + k * 0.16); g += `<path d="M${r(640 + Math.cos(a) * 96)} ${r(286 + Math.sin(a) * 96)} L${r(640 + Math.cos(a) * 124)} ${r(286 + Math.sin(a) * 124)}" stroke="#FFD84D" stroke-width="8" stroke-linecap="round"/>`; }
  g += `<text x="400" y="290" font-size="62" class="h" fill="${CORAL_SH}" transform="rotate(-10 400 290)">쏙!</text>`;
  g += sparkle(380, 360, 1.6) + sparkle(840, 330, 1.4, '#FF8FA3', 0.5);
  g += T(590, 704, '자음 열매 4개 모았어요 · 14개 중', 30, INK);
  g += `</g>`;
  if (P) { g += pento(70, 560, 120, 'hbob') + bubble(30, 460, 250, 70, '바구니가 무거워졌어!', 22, 'down'); g += bigBtn(760, 726, 210, 66, PERS, PERS_SH, '바구니 보기', '') + bigBtn(990, 726, 160, 66, GREEN, GREEN_SH, '계속하기', ''); }
  else g += pento(24, 250, 64) + bigBtn(596, 318, 116, 44, PERS, PERS_SH, '바구니', '') + bigBtn(722, 318, 100, 44, GREEN, GREEN_SH, '계속', '');
  return g;
}
// 8. 보상: 우표 모음첩 (준비 운동·낱말 맞추기로 모으는 낱말 우표)
function stampBook(P) {
  const W = P ? 1180 : 844, H = P ? 820 : 390;
  let g = bgPost(W, H, P) + topBar(P, '내 우표 모음첩', '우표 5 / 24', 0, POST, POST_SH);
  const tabs = ['동물', '과일', '탈것', '가족', '몸'];
  const words = ['나비', '사자', '고래', '기린', '거미', '', '', ''];
  const stamp = (cx, cy, sz, word, tint) => {
    // 톱니 테두리 우표
    let p = '';
    const n = 9, x0 = cx - sz / 2, y0 = cy - sz * 0.6, ww = sz, hh = sz * 1.2;
    let d = `M${r(x0)} ${r(y0)}`;
    for (let i = 0; i < n; i++) d += ` h${r(ww / n / 2)} a${r(ww / n / 4)} ${r(ww / n / 4)} 0 0 0 ${r(ww / n / 2)} 0`;
    for (let i = 0; i < n + 2; i++) d += ` v${r(hh / (n + 2) / 2)} a${r(hh / (n + 2) / 4)} ${r(hh / (n + 2) / 4)} 0 0 0 0 ${r(hh / (n + 2) / 2)}`;
    for (let i = 0; i < n; i++) d += ` h${r(-ww / n / 2)} a${r(ww / n / 4)} ${r(ww / n / 4)} 0 0 0 ${r(-ww / n / 2)} 0`;
    for (let i = 0; i < n + 2; i++) d += ` v${r(-hh / (n + 2) / 2)} a${r(hh / (n + 2) / 4)} ${r(hh / (n + 2) / 4)} 0 0 0 0 ${r(-hh / (n + 2) / 2)}`;
    d += ' Z';
    if (!word) return `<path d="${d}" fill="none" stroke="#E2CDB0" stroke-width="3" stroke-dasharray="7 5"/>` + BIG(cx, cy + sz * 0.14, '?', sz * 0.42, '#E2CDB0');
    p += `<g transform="rotate(${(word.length % 3) * 3 - 3} ${r(cx)} ${r(cy)})"><path d="${d}" fill="#EBD9C6" transform="translate(0 5)"/><path d="${d}" fill="#FFFFFF"/><rect x="${r(x0 + sz * 0.1)}" y="${r(y0 + sz * 0.1)}" width="${r(sz * 0.8)}" height="${r(sz * 0.72)}" rx="${r(sz * 0.08)}" fill="${tint}"/>`;
    p += ART[word](cx, y0 + sz * 0.76, sz / 140) + BIG(cx, y0 + hh - sz * 0.12, word, sz * 0.2, INK) + `</g>`;
    return p;
  };
  const book = (w, h) => {
    let s = '';
    tabs.forEach((t, i) => { const tw = 120, x = 40 + i * (tw + 8); s += `<rect x="${x}" y="8" width="${tw}" height="44" rx="14" fill="${i === 0 ? POST : '#F6E4D2'}"/>` + T(x + tw / 2, 38, t, 21, i === 0 ? '#FFFFFF' : '#A86F3A'); });
    const bx = 30, bw = w - 60, by = 66, bh = h - 86;
    s += `<rect x="${bx}" y="${by + 10}" width="${bw}" height="${bh}" rx="26" fill="#3F8FD6"/><rect x="${bx + 10}" y="${by}" width="${bw / 2 - 12}" height="${bh}" rx="20" fill="#FFF9EE"/><rect x="${bx + bw / 2 + 2}" y="${by}" width="${bw / 2 - 12}" height="${bh}" rx="20" fill="#FFF9EE"/><rect x="${bx + bw / 2 - 8}" y="${by}" width="16" height="${bh}" fill="#EADBC2"/>`;
    const tints = ['#FFEFF5', '#FFF3DA', '#E3F2FF', '#FFF3DA', '#F1ECFA'];
    words.forEach((wd, i) => {
      const page = i < 4 ? 0 : 1, k = i % 4, col = k % 2, row = Math.floor(k / 2);
      const pw = bw / 2 - 12, px = page ? bx + bw / 2 + 2 : bx + 10, cx = px + pw * (0.28 + col * 0.44), cy = by + 140 + row * 250, sz = Math.min(150, pw * 0.36);
      s += stamp(cx, cy, sz, wd, tints[i % 5]);
    });
    // 우체국 소인 도장
    s += `<g transform="translate(${bx + bw - 120} ${by + bh - 110}) rotate(-14)"><circle r="56" fill="none" stroke="${POST}" stroke-width="5" opacity=".7"/><circle r="44" fill="none" stroke="${POST}" stroke-width="2.5" opacity=".7"/>` + BIG(0, 10, '낱말', 28, POST) + `</g>`;
    return s;
  };
  if (P) g += `<g transform="translate(60 150)">${book(1060, 640)}</g>`;
  else g += `<g transform="translate(14 74) scale(.47)">${book(1740, 650)}</g>`;
  return g;
}

// ---------- 만들기 ----------
const SCR = [
  ['HangulWarmup', '한글 마을 · 낱말 우체국 ① 준비 운동 · 시작 전 (시작 = 1초 자동, 한 장씩 보기 = 수동)', warmup],
  ['HangulWarmupAuto', '① 준비 운동 · 자동 (1초마다 휙, 새 낱말 2초 · 화면을 누르면 멈추고 한 장씩 보기로 바뀜 · 구석 멈춤은 부모용)', warmupAuto],
  ['HangulWarmupManual', '① 준비 운동 · 한 장씩 보기 (좌우 화살표·밀어서 넘기기 · 다시 자동)', warmupManual],
  ['HangulWarmupEnd', '① 준비 운동 · 끝 (한 번 더 볼까? / 확인하러 가자!)', warmupEnd],
  ['HangulWarmupCheck', '한글 마을 · 낱말 우체국 ① 준비 운동 확인 (그림 보고 낱말 고르기)', warmupCheck],
  ['HangulGarden', '한글 마을 · 글자 텃밭 입구 (밭 고르기 · 고른 뒤 출발)', gardenEntry],
  ['HangulMorph', '글자 텃밭 · ② 자음 ㄱ 변신 (기린 → ㄱ)', morph],
  ['HangulName', '글자 텃밭 · ② 자음 ㄱ 이름 (기역 · 그)', nameScreen],
  ['HangulFind', '글자 텃밭 · ② 자음 ㄱ 찾기 (낱말 카드 속 ㄱ)', findScreen],
  ['HangulWrite', '글자 텃밭 · ② 자음 ㄱ 쓰기 (2번째)', writeScreen],
  ['HangulCombine', '글자 텃밭 · ④ 가나다라 (ㄱ 씨앗 + ㅏ 물 → 가)', combine],
  ['HangulWordFill', '한글 마을 · 낱말 우체국 ⑤ 낱말 맞추기 (사☐ → 과)', wordFill],
  ['HangulBasket', '보상 · 글자 열매 바구니', basket],
  ['HangulStampBook', '보상 · 내 우표 모음첩', stampBook],
];
const only = process.argv[2];
for (const [n, t, f] of SCR) {
  if (only && !n.includes(only)) continue;
  board(n, t, 1180, 820, f(true));
  board('Phone' + n, t + ' (휴대폰)', 844, 390, f(false));
}
module.exports = { SCR };
