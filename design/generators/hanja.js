// 한자 마을 학습 시안 보드를 만든다. 앱 코드는 건드리지 않는다 — 시안만.
//   node design/generators/hanja.js
// 한자 연못(한자 하나 익히기 ①변신 ②이름 ③찾기 ④쓰기) + 만두 가게(⑤낱말, 한자 합체) + 보상(한자 도장) + 다음 날 복습.
// 패드 1180×820 + 휴대폰 844×390(앞에 Phone). 광택 스타일: 진한 외곽선 없음, 평면색 + 음영 + 흰 하이라이트, 그림자 타원, Jua.
// 한자 글자는 Noto Sans KR 900(고딕, 구글 폰트). 참고 사진의 그림·캐릭터·배치는 쓰지 않는다.
const fs = require('fs');
const path = require('path');
const { CH, css: charCss } = require('./chars.js');

const OUT = path.join(__dirname, '..', 'screens');
const E = '#2E2A3A', INK = '#2B3560', SUB = '#6F7F99';
const r = (n) => Math.round(n * 10) / 10;

// 한자 마을 지도와 같은 색
const TEAL = '#3FA796', TEAL_SH = '#2F8A7B', RED = '#E8573A', RED_SH = '#B5473A', LEAF = '#8ED68A', LEAF_SH = '#6FC27A';
const POND = '#7FD0F0', POND_SH = '#5BC0EB', YEL = '#FFC845', YEL_SH = '#E2A62A', GREEN = '#4CC36E', GREEN_SH = '#34A055';
const MEAN = '#2FA866', SOUND = '#FF7A2E', CREAM = '#FFF4E2', CREAM_SH = '#EBD6B4', SEAL = '#D9443A', SEAL_SH = '#A8322B';
// 단원 색 (1 자연, 2 숫자, 3 몸, 4 크기, 5 요일, 6 합체)
const UC = [['#FF8A5B', '#E56A3C'], ['#5AAEF0', '#3F8FD6'], ['#FF8FA3', '#E66F86'], ['#B79CF0', '#987CD8'], ['#4CC3A0', '#2FA582'], ['#FFB020', '#DE9206']];

// ---------- 공통 ----------
const font = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jua&family=Noto+Sans+KR:wght@900&display=swap">';
const localCss = `.h{font-family:'Jua',sans-serif;font-weight:400}
.hj{font-family:'Noto Sans KR',sans-serif;font-weight:900}
.hglow{animation:hglow 1.4s ease-in-out infinite}@keyframes hglow{50%{opacity:.35}}
.hpop{transform-box:fill-box;transform-origin:50% 100%;animation:hpop 1.1s cubic-bezier(.3,1.6,.5,1) infinite}@keyframes hpop{0%,100%{transform:translateY(0) scale(1)}40%{transform:translateY(-12px) scale(1.05,.96)}}
.htw{transform-box:fill-box;transform-origin:center;animation:htw 1.8s ease-in-out infinite}@keyframes htw{50%{transform:scale(.5) rotate(30deg);opacity:.5}}
.hbob{animation:hbob 2.4s ease-in-out infinite}@keyframes hbob{50%{transform:translateY(-5px)}}
.hsteam{animation:hsteam 2.2s ease-in-out infinite}@keyframes hsteam{0%{opacity:0;transform:translateY(8px)}40%{opacity:.9}100%{opacity:0;transform:translateY(-18px)}}
@media (prefers-reduced-motion: reduce){.hglow,.hpop,.htw,.hbob,.hsteam{animation:none!important}}`;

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
<div style="width: ${W}px; height: ${H}px; position: relative; overflow: hidden; background: #E3F5EE; font-family: 'Jua', sans-serif">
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

// 휴대폰 패널 안에서는 작은 글자를 키운다 (panel()이 F를 정함)
let F = 1;
const T = (x, y, s, fs, fill = INK, anchor = 'middle', extra = '') => `<text x="${r(x)}" y="${r(y)}" text-anchor="${anchor}" font-size="${r(fs <= 30 ? fs * F : fs)}" fill="${fill}" class="h" ${extra}>${s}</text>`;
// 한자 한 글자 (그림자 + 본 글자)
const HJ = (x, y, ch, fs, fill = INK, sh = null) => (sh ? `<text x="${r(x)}" y="${r(y + fs * 0.04)}" text-anchor="middle" font-size="${r(fs)}" fill="${sh}" class="hj">${ch}</text>` : '')
  + `<text x="${r(x)}" y="${r(y)}" text-anchor="middle" font-size="${r(fs)}" fill="${fill}" class="hj">${ch}</text>`;

function card(x, y, w, h, fill = '#FFFFFF', rad = 28, sh = '#BFD9D0') {
  return `<rect x="${r(x)}" y="${r(y + 6)}" width="${r(w)}" height="${r(h)}" rx="${rad}" fill="${sh}" opacity=".6"/><rect x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${r(h)}" rx="${rad}" fill="${fill}"/>`;
}
function pill(x, y, w, h, c, sh, inner) {
  return `<rect x="${r(x)}" y="${r(y + 5)}" width="${r(w)}" height="${r(h)}" rx="${r(h / 2)}" fill="${sh}"/><rect x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${r(h)}" rx="${r(h / 2)}" fill="${c}"/><rect x="${r(x + h * 0.3)}" y="${r(y + h * 0.12)}" width="${r(w - h * 0.6)}" height="${r(h * 0.2)}" rx="${r(h * 0.1)}" fill="#FFFFFF" opacity=".3"/>${inner}`;
}
function closeBtn(cx, cy, R) {
  return `<circle cx="${cx}" cy="${cy + 4}" r="${R}" fill="#CFE3DA"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="#FFFFFF"/><path d="M${r(cx + R * 0.12)} ${r(cy - R * 0.32)} L${r(cx - R * 0.2)} ${cy} L${r(cx + R * 0.12)} ${r(cy + R * 0.32)}" stroke="${TEAL_SH}" stroke-width="${r(R * 0.16)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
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
  return `<rect x="${r(x)}" y="${r(y + 4)}" width="${r(w)}" height="${r(h)}" rx="${r(Math.min(28, h / 2))}" fill="#BCD3CB" opacity=".6"/><rect x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${r(h)}" rx="${r(Math.min(28, h / 2))}" fill="#FFFFFF"/>${tl}`
    + lines.map((l, k) => T(x + w / 2, ty + k * lh, l, fs)).join('');
}
const sparkle = (x, y, s, c = '#FFD84D', d = 0) => `<path class="htw" style="animation-delay:${d}s" d="M${r(x)} ${r(y - 10 * s)} Q${r(x + 2 * s)} ${r(y - 2 * s)} ${r(x + 10 * s)} ${r(y)} Q${r(x + 2 * s)} ${r(y + 2 * s)} ${r(x)} ${r(y + 10 * s)} Q${r(x - 2 * s)} ${r(y + 2 * s)} ${r(x - 10 * s)} ${r(y)} Q${r(x - 2 * s)} ${r(y - 2 * s)} ${r(x)} ${r(y - 10 * s)} Z" fill="${c}"/>`;
const face = (x, y, s = 1, open = false) => {
  const eye = (ex) => `<ellipse cx="${ex}" cy="0" rx="4.2" ry="4.8" fill="#FFFFFF"/><circle cx="${ex + 0.5}" cy="0.6" r="2.8" fill="${E}"/><circle cx="${ex + 1.5}" cy="-0.8" r="1" fill="#FFFFFF"/>`;
  const m = open ? `<path d="M-4 5 Q0 11 4 5 Z" fill="#8A2F3A"/>` : `<path d="M-3.2 5 Q0 8.4 3.2 5" stroke="${E}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
  return `<g transform="translate(${r(x)} ${r(y)}) scale(${s})">${eye(-7)}${eye(7)}<ellipse cx="-12" cy="5" rx="2.8" ry="1.7" fill="#FF8FA3" opacity=".85"/><ellipse cx="12" cy="5" rx="2.8" ry="1.7" fill="#FF8FA3" opacity=".85"/>${m}</g>`;
};

// 흰 한자 카드 (가운데 cx,cy, 한 변 s)
function hjCard(cx, cy, s, ch, color = INK, opt = {}) {
  const x = cx - s / 2, y = cy - s / 2, bg = opt.bg || '#FFFFFF', sh = opt.sh || '#C9DDD5';
  let g = `<rect x="${r(x)}" y="${r(y + s * 0.05)}" width="${r(s)}" height="${r(s)}" rx="${r(s * 0.2)}" fill="${sh}"/><rect x="${r(x)}" y="${r(y)}" width="${r(s)}" height="${r(s)}" rx="${r(s * 0.2)}" fill="${bg}"/>`
    + `<rect x="${r(x + s * 0.12)}" y="${r(y + s * 0.06)}" width="${r(s * 0.5)}" height="${r(s * 0.07)}" rx="${r(s * 0.035)}" fill="#FFFFFF" opacity=".5"/>`;
  if (opt.ring) g += `<rect x="${r(x - 6)}" y="${r(y - 6)}" width="${r(s + 12)}" height="${r(s + 12)}" rx="${r(s * 0.22 + 4)}" fill="none" stroke="${opt.ring}" stroke-width="5"/>`;
  return g + HJ(cx, cy + s * 0.27, ch, s * 0.68, color);
}
// 연잎 (가운데, 가로 반지름 R)
function pad(cx, cy, R, c = LEAF, sh = LEAF_SH) {
  const ry = R * 0.42, P = (a) => [r(cx + Math.cos(a) * R), r(cy + Math.sin(a) * ry)];
  const a1 = -1.32, a2 = -1.82, p1 = P(a1), p2 = P(a2);
  const leaf = `M${r(cx)} ${r(cy)} L${p1[0]} ${p1[1]} A${r(R)} ${r(ry)} 0 1 1 ${p2[0]} ${p2[1]} Z`;
  return `<path d="${leaf}" fill="${sh}" transform="translate(0 ${r(ry * 0.2)})"/><path d="${leaf}" fill="${c}"/>`
    + `<path d="M${r(cx)} ${r(cy)} L${r(cx - R * 0.6)} ${r(cy - ry * 0.4)} M${r(cx)} ${r(cy)} L${r(cx - R * 0.3)} ${r(cy + ry * 0.7)} M${r(cx)} ${r(cy)} L${r(cx + R * 0.4)} ${r(cy + ry * 0.66)}" stroke="#FFFFFF" stroke-opacity=".35" stroke-width="${r(Math.max(1.5, R * 0.03))}" stroke-linecap="round"/>`;
}
// 연꽃 봉오리 (아래 가운데 x,y, 높이 h)
function lotus(x, y, h, c = '#FF9DB0', sh = '#F07A92') {
  const w = h * 0.36;
  return `<path d="M${r(x)} ${r(y)} C${r(x - w * 1.2)} ${r(y - h * 0.3)} ${r(x - w * 0.6)} ${r(y - h * 0.8)} ${r(x)} ${r(y - h)} C${r(x + w * 0.6)} ${r(y - h * 0.8)} ${r(x + w * 1.2)} ${r(y - h * 0.3)} ${r(x)} ${r(y)} Z" fill="${c}"/>`
    + `<path d="M${r(x)} ${r(y)} C${r(x - w * 1.5)} ${r(y - h * 0.1)} ${r(x - w * 1.6)} ${r(y - h * 0.5)} ${r(x - w * 1.3)} ${r(y - h * 0.62)} C${r(x - w * 0.8)} ${r(y - h * 0.4)} ${r(x - w * 0.3)} ${r(y - h * 0.2)} ${r(x)} ${r(y)} Z M${r(x)} ${r(y)} C${r(x + w * 1.5)} ${r(y - h * 0.1)} ${r(x + w * 1.6)} ${r(y - h * 0.5)} ${r(x + w * 1.3)} ${r(y - h * 0.62)} C${r(x + w * 0.8)} ${r(y - h * 0.4)} ${r(x + w * 0.3)} ${r(y - h * 0.2)} ${r(x)} ${r(y)} Z" fill="${sh}"/>`
    + `<path d="M${r(x - w * 0.2)} ${r(y - h * 0.75)} Q${r(x - w * 0.35)} ${r(y - h * 0.5)} ${r(x - w * 0.25)} ${r(y - h * 0.3)}" stroke="#FFFFFF" stroke-opacity=".55" stroke-width="${r(Math.max(1.5, h * 0.05))}" fill="none" stroke-linecap="round"/>`;
}
// 만두 (가운데 아래 cx,by, 폭 w). ch가 있으면 몸통에 한자, gray면 실루엣
function dumpling(cx, by, w, ch = '', color = INK, opt = {}) {
  const h = w * 0.62, x0 = cx - w / 2, gray = opt.gray;
  const c = gray ? '#E4DED5' : (opt.c || CREAM), sh = gray ? '#D3CBC0' : (opt.sh || CREAM_SH);
  const body = `M${r(x0)} ${r(by - h * 0.12)} C${r(x0 + w * 0.02)} ${r(by - h * 0.9)} ${r(x0 + w * 0.28)} ${r(by - h)} ${r(cx)} ${r(by - h)} C${r(x0 + w * 0.72)} ${r(by - h)} ${r(x0 + w * 0.98)} ${r(by - h * 0.9)} ${r(x0 + w)} ${r(by - h * 0.12)} Q${r(cx)} ${r(by + h * 0.06)} ${r(x0)} ${r(by - h * 0.12)} Z`;
  let g = `<ellipse cx="${r(cx)}" cy="${r(by + h * 0.02)}" rx="${r(w * 0.44)}" ry="${r(h * 0.08)}" fill="#2E2A3A" opacity=".12"/>`
    + `<path d="${body}" fill="${sh}" transform="translate(0 ${r(h * 0.06)})"/><path d="${body}" fill="${c}"/>`;
  // 주름 (위쪽 물결)
  let pl = '';
  for (let k = 1; k < 6; k++) { const px = x0 + w * (0.16 + k * 0.12); pl += `M${r(px)} ${r(by - h * 0.98)} q${r(w * 0.03)} ${r(h * 0.12)} ${r(-w * 0.01)} ${r(h * 0.22)} `; }
  g += `<path d="${pl}" stroke="${sh}" stroke-width="${r(Math.max(1.4, w * 0.022))}" fill="none" stroke-linecap="round"/>`;
  g += `<path d="M${r(x0 + w * 0.14)} ${r(by - h * 0.5)} Q${r(x0 + w * 0.18)} ${r(by - h * 0.78)} ${r(x0 + w * 0.32)} ${r(by - h * 0.86)}" stroke="#FFFFFF" stroke-opacity=".75" stroke-width="${r(Math.max(2, w * 0.045))}" fill="none" stroke-linecap="round"/>`;
  if (gray) return g + T(cx, by - h * 0.24, '?', w * 0.3, '#B6AC9F');
  if (ch) g += HJ(cx, by - h * 0.16, ch, w * 0.36, color);
  if (opt.face) g += face(cx, by - h * 0.62, w / 70);
  return g;
}
// 대나무 찜기 (가운데 cx, 아래 by, 폭 w, 층 수 n). lid: 'on' | 'up' | 'none'
function steamer(cx, by, w, n = 1, lid = 'on', inside = '') {
  const th = w * 0.2, x0 = cx - w / 2;
  let g = `<ellipse cx="${r(cx)}" cy="${r(by + 4)}" rx="${r(w * 0.52)}" ry="${r(w * 0.06)}" fill="#2E2A3A" opacity=".12"/>`;
  for (let k = 0; k < n; k++) {
    const y = by - (k + 1) * th;
    g += `<rect x="${r(x0)}" y="${r(y)}" width="${r(w)}" height="${r(th)}" rx="${r(th * 0.22)}" fill="#E9C27A"/><rect x="${r(x0)}" y="${r(y + th * 0.68)}" width="${r(w)}" height="${r(th * 0.32)}" rx="${r(th * 0.16)}" fill="#D4A860"/>`
      + `<rect x="${r(x0 + w * 0.03)}" y="${r(y + th * 0.14)}" width="${r(w * 0.94)}" height="${r(th * 0.12)}" rx="${r(th * 0.06)}" fill="#FFFFFF" opacity=".35"/>`;
    for (let j = 1; j < 8; j++) g += `<path d="M${r(x0 + w * j / 8)} ${r(y + th * 0.34)} V${r(y + th * 0.62)}" stroke="#C99A4E" stroke-width="${r(Math.max(1.2, w * 0.008))}" stroke-linecap="round"/>`;
  }
  const top = by - n * th;
  if (inside) g += inside;
  if (lid === 'on') g += lidArt(cx, top, w);
  else if (lid === 'up') g += `<g transform="rotate(-14 ${r(cx - w * 0.5)} ${r(top - w * 0.2)}) translate(${r(-w * 0.1)} ${r(-w * 0.32)})">${lidArt(cx, top, w)}</g>`;
  return g;
}
function lidArt(cx, top, w) {
  const x0 = cx - w / 2, hh = w * 0.26;
  return `<path d="M${r(x0 - w * 0.02)} ${r(top)} C${r(x0 + w * 0.06)} ${r(top - hh)} ${r(x0 + w * 0.94)} ${r(top - hh)} ${r(x0 + w * 1.02)} ${r(top)} Z" fill="#D4A860"/><path d="M${r(x0 + w * 0.04)} ${r(top - 3)} C${r(x0 + w * 0.12)} ${r(top - hh * 0.9)} ${r(x0 + w * 0.88)} ${r(top - hh * 0.9)} ${r(x0 + w * 0.96)} ${r(top - 3)} Z" fill="#E9C27A"/>`
    + `<path d="M${r(x0 + w * 0.2)} ${r(top - hh * 0.45)} Q${r(cx)} ${r(top - hh * 0.95)} ${r(x0 + w * 0.8)} ${r(top - hh * 0.45)}" stroke="#C99A4E" stroke-width="${r(Math.max(1.2, w * 0.01))}" fill="none"/>`
    + `<rect x="${r(cx - w * 0.07)}" y="${r(top - hh * 0.98)}" width="${r(w * 0.14)}" height="${r(w * 0.05)}" rx="${r(w * 0.025)}" fill="#C99A4E"/>`
    + `<path d="M${r(x0 + w * 0.16)} ${r(top - hh * 0.4)} Q${r(x0 + w * 0.26)} ${r(top - hh * 0.72)} ${r(x0 + w * 0.42)} ${r(top - hh * 0.78)}" stroke="#FFFFFF" stroke-opacity=".5" stroke-width="${r(Math.max(2, w * 0.025))}" fill="none" stroke-linecap="round"/>`;
}
const steam = (x, y, s, d = 0) => `<path class="hsteam" style="animation-delay:${d}s" d="M${r(x)} ${r(y)} c${r(-8 * s)} ${r(-10 * s)} ${r(8 * s)} ${r(-16 * s)} 0 ${r(-28 * s)} c${r(-8 * s)} ${r(-10 * s)} ${r(8 * s)} ${r(-16 * s)} 0 ${r(-26 * s)}" stroke="#FFFFFF" stroke-opacity=".9" stroke-width="${r(5 * s)}" fill="none" stroke-linecap="round"/>`;
// 붉은 도장 자국 (가운데, 한 변 s). 흰 글자(음각)
function seal(cx, cy, s, ch, opt = {}) {
  const x = cx - s / 2, y = cy - s / 2, rot = opt.rot ?? -4;
  if (opt.empty) return `<rect x="${r(x)}" y="${r(y)}" width="${r(s)}" height="${r(s)}" rx="${r(s * 0.1)}" fill="#FBF3E6" stroke="#E2CDB0" stroke-width="3" stroke-dasharray="8 6"/>` + (ch ? HJ(cx, cy + s * 0.22, ch, s * 0.56, '#E8DCCB') : '');
  return `<g transform="rotate(${rot} ${r(cx)} ${r(cy)})"><rect x="${r(x)}" y="${r(y)}" width="${r(s)}" height="${r(s)}" rx="${r(s * 0.1)}" fill="${SEAL}"/>`
    + `<rect x="${r(x + s * 0.07)}" y="${r(y + s * 0.07)}" width="${r(s * 0.86)}" height="${r(s * 0.86)}" rx="${r(s * 0.06)}" fill="none" stroke="#FFFFFF" stroke-opacity=".9" stroke-width="${r(Math.max(1.5, s * 0.03))}"/>`
    + HJ(cx, cy + s * 0.22, ch, s * 0.6, '#FFFFFF')
    // 찍힌 자국 느낌: 가장자리 군데군데 흐림
    + `<circle cx="${r(x + s * 0.2)}" cy="${r(y + s * 0.93)}" r="${r(s * 0.05)}" fill="#FBF3E6" opacity=".7"/><circle cx="${r(x + s * 0.88)}" cy="${r(y + s * 0.12)}" r="${r(s * 0.04)}" fill="#FBF3E6" opacity=".6"/></g>`;
}
// 도장(손잡이 달린 도구)
function stampTool(cx, by, s) {
  return `<rect x="${r(cx - s * 0.36)}" y="${r(by - s * 0.3)}" width="${r(s * 0.72)}" height="${r(s * 0.3)}" rx="${r(s * 0.05)}" fill="${SEAL_SH}"/><rect x="${r(cx - s * 0.36)}" y="${r(by - s * 0.34)}" width="${r(s * 0.72)}" height="${r(s * 0.26)}" rx="${r(s * 0.05)}" fill="${SEAL}"/>`
    + `<rect x="${r(cx - s * 0.2)}" y="${r(by - s * 0.78)}" width="${r(s * 0.4)}" height="${r(s * 0.46)}" rx="${r(s * 0.08)}" fill="#C98B5A"/><rect x="${r(cx + s * 0.06)}" y="${r(by - s * 0.78)}" width="${r(s * 0.14)}" height="${r(s * 0.46)}" rx="${r(s * 0.06)}" fill="#A86F3A"/>`
    + `<circle cx="${r(cx)}" cy="${r(by - s * 0.88)}" r="${r(s * 0.2)}" fill="#A86F3A"/><circle cx="${r(cx)}" cy="${r(by - s * 0.92)}" r="${r(s * 0.2)}" fill="#C98B5A"/><ellipse cx="${r(cx - s * 0.07)}" cy="${r(by - s * 0.98)}" rx="${r(s * 0.07)}" ry="${r(s * 0.04)}" fill="#FFFFFF" opacity=".45"/>`
    + `<rect x="${r(cx - s * 0.3)}" y="${r(by - s * 0.3)}" width="${r(s * 0.3)}" height="${r(s * 0.05)}" rx="${r(s * 0.025)}" fill="#FFFFFF" opacity=".35"/>`;
}

// ---------- 그림들 ----------
function sunArt(cx, cy, R) {
  let g = '';
  for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; g += `<path d="M${r(cx + Math.cos(a) * R * 1.22)} ${r(cy + Math.sin(a) * R * 1.22)} L${r(cx + Math.cos(a) * R * 1.5)} ${r(cy + Math.sin(a) * R * 1.5)}" stroke="#FFB020" stroke-width="${r(R * 0.16)}" stroke-linecap="round"/>`; }
  return g + `<circle cx="${cx}" cy="${r(cy + R * 0.06)}" r="${R}" fill="#F08A2E"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="#FF9F43"/><ellipse cx="${r(cx - R * 0.35)}" cy="${r(cy - R * 0.45)}" rx="${r(R * 0.3)}" ry="${r(R * 0.16)}" fill="#FFFFFF" opacity=".45"/>` + face(cx, cy + R * 0.1, R / 26);
}
// 해 → 그림 글자(동그라미 + 가운데 점) → 네모 日 의 가운데 단계
function sunGlyph(cx, cy, R, c = '#F08A2E') {
  return `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${c}" stroke-width="${r(R * 0.2)}"/><circle cx="${cx}" cy="${cy}" r="${r(R * 0.16)}" fill="${c}"/>`;
}
function moonArt(cx, cy, R) {
  return `<path d="M${r(cx + R * 0.3)} ${r(cy - R)} A${R} ${R} 0 1 0 ${r(cx + R * 0.3)} ${r(cy + R)} A${r(R * 0.75)} ${r(R * 0.9)} 0 1 1 ${r(cx + R * 0.3)} ${r(cy - R)} Z" fill="#FFD84D"/>`;
}
function cake(cx, by, s) {
  return `<rect x="${r(cx - 26 * s)}" y="${r(by - 30 * s)}" width="${r(52 * s)}" height="${r(30 * s)}" rx="${r(6 * s)}" fill="#FFB3C4"/><path d="M${r(cx - 26 * s)} ${r(by - 22 * s)} q${r(6.5 * s)} ${r(8 * s)} ${r(13 * s)} 0 t${r(13 * s)} 0 t${r(13 * s)} 0 t${r(13 * s)} 0 V${r(by - 30 * s)} H${r(cx - 26 * s)} Z" fill="#FFFFFF"/>`
    + `<rect x="${r(cx - 2.5 * s)}" y="${r(by - 46 * s)}" width="${r(5 * s)}" height="${r(16 * s)}" rx="${r(2 * s)}" fill="#5AAEF0"/><path d="M${r(cx)} ${r(by - 56 * s)} q${r(5 * s)} ${r(6 * s)} 0 ${r(9 * s)} q${r(-5 * s)} ${r(-3 * s)} 0 ${r(-9 * s)} Z" fill="#FFB020"/>`;
}
function milk(cx, by, s) {
  return `<path d="M${r(cx - 16 * s)} ${r(by)} V${r(by - 40 * s)} L${r(cx - 8 * s)} ${r(by - 52 * s)} H${r(cx + 8 * s)} L${r(cx + 16 * s)} ${r(by - 40 * s)} V${r(by)} Z" fill="#FFFFFF"/><path d="M${r(cx - 16 * s)} ${r(by - 40 * s)} H${r(cx + 16 * s)}" stroke="#BFD9F2" stroke-width="${r(2 * s)}"/><rect x="${r(cx - 16 * s)}" y="${r(by - 30 * s)}" width="${r(32 * s)}" height="${r(16 * s)}" fill="#5AAEF0"/><rect x="${r(cx - 6 * s)}" y="${r(by - 58 * s)}" width="${r(12 * s)}" height="${r(7 * s)}" rx="${r(2 * s)}" fill="#5AAEF0"/>`;
}
function tree(cx, by, s) {
  return `<rect x="${r(cx - 5 * s)}" y="${r(by - 22 * s)}" width="${r(10 * s)}" height="${r(22 * s)}" rx="${r(3 * s)}" fill="#C98B5A"/><circle cx="${r(cx)}" cy="${r(by - 38 * s)}" r="${r(22 * s)}" fill="#6FC27A"/><circle cx="${r(cx)}" cy="${r(by - 41 * s)}" r="${r(20 * s)}" fill="#8ED68A"/><ellipse cx="${r(cx - 8 * s)}" cy="${r(by - 50 * s)}" rx="${r(6 * s)}" ry="${r(3.5 * s)}" fill="#FFFFFF" opacity=".45"/>`;
}
function waves(cx, by, s) {
  return `<path d="M${r(cx - 30 * s)} ${r(by - 10 * s)} q${r(7.5 * s)} ${r(-12 * s)} ${r(15 * s)} 0 t${r(15 * s)} 0 t${r(15 * s)} 0 t${r(15 * s)} 0 V${r(by)} H${r(cx - 30 * s)} Z" fill="#5BC0EB"/><path d="M${r(cx - 30 * s)} ${r(by - 26 * s)} q${r(7.5 * s)} ${r(-12 * s)} ${r(15 * s)} 0 t${r(15 * s)} 0 t${r(15 * s)} 0 t${r(15 * s)} 0" stroke="#7FD0F0" stroke-width="${r(6 * s)}" fill="none" stroke-linecap="round"/>`;
}
function lantern(cx, cy, s, ch = '', chc = '#FFFFFF') {
  return `<path d="M${r(cx)} ${r(cy - 34 * s)} V${r(cy - 24 * s)}" stroke="#8C6A4A" stroke-width="${r(2 * s)}"/><rect x="${r(cx - 8 * s)}" y="${r(cy - 26 * s)}" width="${r(16 * s)}" height="${r(6 * s)}" rx="${r(2 * s)}" fill="#8C6A4A"/>`
    + `<ellipse cx="${r(cx)}" cy="${r(cy + 2 * s)}" rx="${r(22 * s)}" ry="${r(24 * s)}" fill="${RED_SH}"/><ellipse cx="${r(cx)}" cy="${r(cy)}" rx="${r(22 * s)}" ry="${r(24 * s)}" fill="#FF7A6B"/><ellipse cx="${r(cx - 9 * s)}" cy="${r(cy - 12 * s)}" rx="${r(5 * s)}" ry="${r(3 * s)}" fill="#FFFFFF" opacity=".45"/>`
    + `<rect x="${r(cx - 8 * s)}" y="${r(cy + 22 * s)}" width="${r(16 * s)}" height="${r(6 * s)}" rx="${r(2 * s)}" fill="#8C6A4A"/>` + (ch ? HJ(cx, cy + 9 * s, ch, 26 * s, chc) : '');
}
function kite(cx, cy, s, ch) {
  return `<path d="M${r(cx)} ${r(cy + 30 * s)} q${r(-10 * s)} ${r(20 * s)} ${r(6 * s)} ${r(40 * s)} q${r(14 * s)} ${r(16 * s)} ${r(-4 * s)} ${r(34 * s)}" stroke="#8C6A4A" stroke-width="${r(1.8 * s)}" fill="none"/>`
    + `<path d="M${r(cx)} ${r(cy - 34 * s)} L${r(cx + 30 * s)} ${r(cy)} L${r(cx)} ${r(cy + 34 * s)} L${r(cx - 30 * s)} ${r(cy)} Z" fill="#FFD84D"/><path d="M${r(cx)} ${r(cy - 34 * s)} L${r(cx + 30 * s)} ${r(cy)} L${r(cx)} ${r(cy)} Z" fill="#FFC845"/>` + HJ(cx, cy + 10 * s, ch, 30 * s, '#B5473A');
}
function flag(x, y, s, ch) {
  return `<path d="M${r(x)} ${r(y)} V${r(y + 70 * s)}" stroke="#8C6A4A" stroke-width="${r(3 * s)}" stroke-linecap="round"/><path d="M${r(x)} ${r(y + 2 * s)} H${r(x + 44 * s)} Q${r(x + 36 * s)} ${r(y + 16 * s)} ${r(x + 44 * s)} ${r(y + 30 * s)} H${r(x)} Z" fill="#B79CF0"/>` + HJ(x + 20 * s, y + 25 * s, ch, 22 * s, '#FFFFFF');
}
function frog(cx, by, s) {
  return `<ellipse cx="${r(cx)}" cy="${r(by - 12 * s)}" rx="${r(18 * s)}" ry="${r(12 * s)}" fill="#5CC08A"/><circle cx="${r(cx - 9 * s)}" cy="${r(by - 24 * s)}" r="${r(6.5 * s)}" fill="#5CC08A"/><circle cx="${r(cx + 9 * s)}" cy="${r(by - 24 * s)}" r="${r(6.5 * s)}" fill="#5CC08A"/>`
    + `<circle cx="${r(cx - 9 * s)}" cy="${r(by - 25 * s)}" r="${r(3.6 * s)}" fill="#FFFFFF"/><circle cx="${r(cx - 8.4 * s)}" cy="${r(by - 24.6 * s)}" r="${r(2.2 * s)}" fill="${E}"/><circle cx="${r(cx + 9 * s)}" cy="${r(by - 25 * s)}" r="${r(3.6 * s)}" fill="#FFFFFF"/><circle cx="${r(cx + 9.6 * s)}" cy="${r(by - 24.6 * s)}" r="${r(2.2 * s)}" fill="${E}"/>`
    + `<path d="M${r(cx - 5 * s)} ${r(by - 13 * s)} q${r(5 * s)} ${r(4 * s)} ${r(10 * s)} 0" stroke="${E}" stroke-width="${r(1.4 * s)}" fill="none" stroke-linecap="round"/><ellipse cx="${r(cx - 12 * s)}" cy="${r(by - 10 * s)}" rx="${r(3 * s)}" ry="${r(1.8 * s)}" fill="#FF8FA3" opacity=".8"/><ellipse cx="${r(cx + 12 * s)}" cy="${r(by - 10 * s)}" rx="${r(3 * s)}" ry="${r(1.8 * s)}" fill="#FF8FA3" opacity=".8"/>`;
}
const cloud = (x, y, s) => `<g transform="translate(${r(x)} ${r(y)}) scale(${s})"><circle r="16" fill="#FFFFFF"/><circle cx="18" cy="4" r="13" fill="#FFFFFF"/><circle cx="-17" cy="5" r="11" fill="#FFFFFF"/><rect x="-28" y="4" width="58" height="12" rx="6" fill="#FFFFFF"/></g>`;
const check = (cx, cy, R, c = GREEN) => `<circle cx="${r(cx)}" cy="${r(cy)}" r="${R}" fill="${c}"/><path d="M${r(cx - R * 0.45)} ${r(cy)} l${r(R * 0.32)} ${r(R * 0.32)} l${r(R * 0.6)} ${r(-R * 0.62)}" stroke="#FFFFFF" stroke-width="${r(R * 0.26)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const speaker = (cx, cy, s, c = '#FFFFFF') => `<path d="M${r(cx - 9 * s)} ${r(cy - 5 * s)} h${r(5 * s)} l${r(7 * s)} ${r(-6 * s)} v${r(22 * s)} l${r(-7 * s)} ${r(-6 * s)} h${r(-5 * s)} Z" fill="${c}"/><path d="M${r(cx + 6 * s)} ${r(cy - 4 * s)} q${r(4 * s)} ${r(4 * s)} 0 ${r(8 * s)} M${r(cx + 9 * s)} ${r(cy - 8 * s)} q${r(8 * s)} ${r(8 * s)} 0 ${r(16 * s)}" stroke="${c}" stroke-width="${r(2.4 * s)}" fill="none" stroke-linecap="round" transform="translate(0 ${r(-1 * s)})"/>`;
const note = (x, y, s, c) => `<g transform="translate(${r(x)} ${r(y)}) scale(${s})"><ellipse cx="0" cy="0" rx="7" ry="5.5" fill="${c}" transform="rotate(-20)"/><rect x="5" y="-28" width="3" height="28" rx="1.5" fill="${c}"/><path d="M8 -28 q10 4 9 14" stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round"/></g>`;

// ---------- 배경 ----------
function bgPond(W, H, P) {
  let g = `<defs><linearGradient id="hsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#CFEFE6"/><stop offset="1" stop-color="#EAF8F2"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#hsky)"/>`;
  const k = P ? 1 : 0.48;
  // 먼 산
  g += `<path d="M0 ${r(H * 0.6)} L${r(W * 0.16)} ${r(H * 0.36)} L${r(W * 0.3)} ${r(H * 0.52)} L${r(W * 0.46)} ${r(H * 0.3)} L${r(W * 0.64)} ${r(H * 0.54)} L${r(W * 0.8)} ${r(H * 0.38)} L${W} ${r(H * 0.58)} V${H} H0 Z" fill="#BFE3D6"/>`;
  g += `<path d="M${r(W * 0.46)} ${r(H * 0.3)} L${r(W * 0.43)} ${r(H * 0.35)} L${r(W * 0.46)} ${r(H * 0.34)} L${r(W * 0.49)} ${r(H * 0.35)} Z" fill="#FFFFFF" opacity=".8"/>`;
  g += `<rect y="${r(H * 0.62)}" width="${W}" height="${r(H * 0.38)}" fill="#A9DDA4"/>`;
  // 연못 (아래)
  const py = H - (P ? 70 : 26);
  g += `<path d="M0 ${py} Q${W / 2} ${py - (P ? 22 : 8)} ${W} ${py} V${H} H0 Z" fill="${POND}"/>`;
  for (let x = P ? 60 : 30; x < W; x += P ? 170 : 110) g += `<path d="M${x} ${py + (P ? 34 : 12)} q${r(8 * k)} ${r(-6 * k)} ${r(16 * k)} 0 t${r(16 * k)} 0" stroke="#FFFFFF" stroke-width="${r(3 * k + 1)}" fill="none" stroke-linecap="round" opacity=".8"/>`;
  g += pad(P ? 120 : 50, py + (P ? 38 : 14), P ? 46 : 18) + pad(W - (P ? 140 : 60), py + (P ? 42 : 15), P ? 40 : 16) + lotus(W - (P ? 110 : 48), py + (P ? 30 : 11), P ? 40 : 15);
  // 대나무 (양쪽 끝)
  const bam = (x, h, w) => { let s = `<rect x="${x}" y="${H - h}" width="${w}" height="${h}" rx="${w / 2}" fill="#6FC27A"/><rect x="${x + w * 0.2}" y="${H - h}" width="${w * 0.22}" height="${h}" fill="#FFFFFF" opacity=".25"/>`; for (let y = H - h + 40 * k; y < H; y += 60 * k) s += `<rect x="${x - 1}" y="${r(y)}" width="${w + 2}" height="${r(4 * k + 1)}" fill="#4FA35E"/>`; return s; };
  g += bam(P ? 6 : 2, H * 0.8, P ? 16 : 8) + bam(P ? 28 : 12, H * 0.66, P ? 13 : 6) + bam(W - (P ? 22 : 10), H * 0.78, P ? 16 : 8) + bam(W - (P ? 42 : 19), H * 0.62, P ? 13 : 6);
  // 등 줄
  const ty = P ? 22 : 8, sag = P ? 18 : 8;
  g += `<path d="M-10 ${ty} Q${W / 2} ${ty + sag * 2} ${W + 10} ${ty}" stroke="#8C6A4A" stroke-width="${P ? 2.2 : 1.2}" fill="none"/>`;
  const n = P ? 9 : 9;
  for (let i = 0; i < n; i++) { const x = (i + 0.5) * W / n, t = x / W, y = ty + sag * 2 * 2 * t * (1 - t); g += `<g transform="translate(${r(x)} ${r(y + (P ? 18 : 8))}) scale(${P ? 0.42 : 0.2})">${lantern(0, 0, 1)}</g>`; }
  return g;
}
function bgShop(W, H, P) {
  const k = P ? 1 : 0.48;
  let g = `<rect width="${W}" height="${H}" fill="#FFF3E0"/>`;
  for (let x = 0; x < W; x += P ? 64 : 34) g += `<rect x="${x}" y="0" width="${P ? 30 : 16}" height="${H}" fill="#FBE7C8" opacity=".7"/>`;
  // 처마 (청록 기와)
  const eh = P ? 46 : 20;
  g += `<rect width="${W}" height="${eh}" fill="${TEAL_SH}"/>`;
  for (let x = 0; x < W + 40; x += P ? 44 : 22) g += `<path d="M${x} ${eh - 2} q${r(22 * k)} ${r(22 * k)} ${r(44 * k)} 0" fill="${TEAL}"/>`;
  g += `<rect y="${eh - (P ? 8 : 4)}" width="${W}" height="${P ? 6 : 3}" fill="#FFFFFF" opacity=".25"/>`;
  // 붉은 기둥 두 개
  g += `<rect x="${P ? 4 : 2}" y="${eh}" width="${P ? 22 : 10}" height="${H}" fill="${RED_SH}"/><rect x="${W - (P ? 26 : 12)}" y="${eh}" width="${P ? 22 : 10}" height="${H}" fill="${RED_SH}"/>`;
  // 아래 나무 계산대
  const cy = H - (P ? 70 : 24);
  g += `<rect y="${cy}" width="${W}" height="${H - cy}" fill="#C98B5A"/><rect y="${cy}" width="${W}" height="${P ? 12 : 5}" fill="#E3A874"/><rect y="${cy + (P ? 12 : 5)}" width="${W}" height="${P ? 4 : 2}" fill="#A86F3A"/>`;
  for (let x = P ? 60 : 30; x < W; x += P ? 220 : 120) g += `<rect x="${x}" y="${cy + (P ? 26 : 9)}" width="${P ? 160 : 86}" height="${P ? 30 : 10}" rx="${P ? 8 : 4}" fill="#B5743F"/>`;
  return g;
}

// ---------- 화면 틀 ----------
// 패널: 가상 좌표(vw × VH)로 그린 내용을 (x,y,W,H)에 맞춰 줄인다
function panel(x, y, W, H, VH, fn, fill = '#FFFFFF', sh = '#BFD9D0') {
  const s = H / VH, vw = W / s;
  F = s < 0.8 ? 1.35 : 1; const inner = fn(vw, VH); F = 1;
  return card(x, y, W, H, fill, Math.round(28 * Math.max(0.6, s)), sh) + `<g transform="translate(${x} ${y}) scale(${r(s * 1000) / 1000})">${inner}</g>`;
}
const STEPS = ['변신', '이름', '찾기', '쓰기'];
// 낱말 친구 시안은 5단계 (변신 이름 낱말 찾기 쓰기)
let STEPS_USE = null;
// 위쪽 막대: 닫기 + 제목 알약 + (연못) 4단계 / (가게) 진행 만두
function topBar(P, title, kind, step = 0, color = TEAL, colorSh = TEAL_SH) {
  let g = '';
  if (P) {
    g += closeBtn(58, 104, 30);
    const w = 70 + title.length * 26;
    g += pill(104, 72, w, 62, color, colorSh, T(104 + w / 2, 115, title, 30, '#FFFFFF'));
    if (kind === 'pond') (STEPS_USE || STEPS).forEach((s, i, a) => {
      const x = a.length > 4 ? 560 + i * 112 : 640 + i * 128, on = i === step, done = i < step;
      g += `${pad(x + 22, 108, 30, on ? '#FFD84D' : done ? LEAF : '#D8EEE4', on ? YEL_SH : done ? LEAF_SH : '#C2DED1')}` + T(x + 22, 115, done ? '✓' : String(i + 1), 22, on ? '#7A4E00' : done ? '#FFFFFF' : '#8FB3A4') + T(x + 74, 116, s, 22, on ? INK : '#7E978C');
    });
    else if (kind === 'shop') { for (let i = 0; i < 5; i++) g += i <= step ? dumpling(760 + i * 70, 124, 52) : `<ellipse cx="${760 + i * 70}" cy="110" rx="24" ry="14" fill="none" stroke="#E3C9A3" stroke-width="3" stroke-dasharray="6 5"/>`; g += T(1120, 116, `${step + 1} / 5`, 24, '#A86F3A'); }
    else if (kind) g += T(1120, 116, kind, 24, SUB, 'end');
  } else {
    g += closeBtn(34, 42, 20);
    const w = 44 + title.length * 17;
    g += pill(62, 22, w, 42, color, colorSh, T(62 + w / 2, 51, title, 20, '#FFFFFF'));
    if (kind === 'pond') (STEPS_USE || STEPS).forEach((s, i, a) => {
      const x = a.length > 4 ? 400 + i * 84 : 470 + i * 92, on = i === step, done = i < step;
      g += pad(x + 14, 44, 17, on ? '#FFD84D' : done ? LEAF : '#D8EEE4', on ? YEL_SH : done ? LEAF_SH : '#C2DED1') + T(x + 14, 49, done ? '✓' : String(i + 1), 14, on ? '#7A4E00' : done ? '#FFFFFF' : '#8FB3A4') + T(x + 46, 50, s, 15, on ? INK : '#7E978C');
    });
    else if (kind === 'shop') { for (let i = 0; i < 5; i++) g += i <= step ? dumpling(560 + i * 42, 56, 32) : `<ellipse cx="${560 + i * 42}" cy="48" rx="15" ry="9" fill="none" stroke="#E3C9A3" stroke-width="2" stroke-dasharray="4 3"/>`; g += T(808, 52, `${step + 1}/5`, 16, '#A86F3A', 'end'); }
    else if (kind) g += T(808, 52, kind, 16, SUB, 'end');
  }
  return g;
}
function question(P, text, hl) {
  const parts = text.split('|');
  // | 사이 글자는 강조색
  const render = (fs) => parts.map((p, i) => `<tspan fill="${i % 2 ? (hl || RED) : INK}" ${i % 2 && /[\u4e00-\u9fff]/.test(p) ? 'class="hj" font-size="' + r(fs * 1.1) + '"' : ''}>${p}</tspan>`).join('');
  if (P) return card(36, 152, 1110, 76, '#FFFFFF', 38) + `<text x="76" y="202" font-size="31" class="h" fill="${INK}">${render(31)}</text>`;
  return card(14, 74, 816, 46, '#FFFFFF', 23) + `<text x="36" y="105" font-size="19" class="h" fill="${INK}">${render(19)}</text>`;
}
// 문제 화면: 위 막대 + 질문 + 왼쪽/오른쪽 패널
function problem(P, o) {
  const W = P ? 1180 : 844, H = P ? 820 : 390;
  let g = (o.bg === 'shop' ? bgShop : bgPond)(W, H, P);
  g += topBar(P, o.title, o.kind, o.step, o.color, o.colorSh);
  if (o.q) g += question(P, o.q, o.hl);
  const L = P ? [36, 250, 560, 475] : [14, 132, 400, 246], R = P ? [616, 250, 530, 475] : [424, 132, 406, 246];
  g += panel(...L, 475, o.left, o.leftFill || '#FFFFFF', o.leftSh);
  g += panel(...R, 475, o.right, o.rightFill || '#FFFFFF', o.rightSh);
  return g;
}
// 오른쪽 아래 도우미 (펜토 + 말풍선)
function helper(w, text, y = 360) {
  const lines = Array.isArray(text) ? text : [text];
  const bw = Math.min(w - 150, 40 + Math.max(...lines.map((l) => l.length)) * 25 * F), bh = 34 + lines.length * 30 * F;
  y = Math.min(y, 462 - bh);
  return pento(28, y - 20, 70 * Math.min(F, 1.2)) + bubble(126 + (F - 1) * 40, y, bw, 34 + lines.length * 30, lines, 24);
}
// 보기 카드 4개 (가로 한 줄). each(cx, cy, s, i) 가 안쪽을 그림
function choices(w, n, y, s, each, sel = -1, wrong = -1) {
  const gap = (w - n * s) / (n + 1); let g = '';
  for (let i = 0; i < n; i++) {
    const cx = gap + s / 2 + i * (s + gap), cy = y + s / 2;
    const fill = i === sel ? '#E9FBEF' : i === wrong ? '#FFF0EC' : '#FFFFFF', sh = i === sel ? '#7FD69A' : i === wrong ? '#F5B7A6' : '#CFE3DA';
    g += `<rect x="${r(cx - s / 2)}" y="${r(y + 7)}" width="${s}" height="${s}" rx="${r(s * 0.18)}" fill="${sh}"/><rect x="${r(cx - s / 2)}" y="${y}" width="${s}" height="${s}" rx="${r(s * 0.18)}" fill="${fill}"/>`
      + `<rect x="${r(cx - s / 2)}" y="${y}" width="${s}" height="${s}" rx="${r(s * 0.18)}" fill="none" stroke="${i === sel ? GREEN : '#E2EEE9'}" stroke-width="${i === sel ? 5 : 3}"/>`;
    g += each(cx, cy, s, i);
  }
  return g;
}
function bigBtn(x, y, w, h, c, sh, label, icon = '') {
  return pill(x, y, w, h, c, sh, icon + T(x + w / 2 + (icon ? h * 0.25 : 0), y + h * 0.66, label, h * 0.44, '#FFFFFF'));
}
const playTri = (x, y, s) => `<path d="M${r(x - 8 * s)} ${r(y - 11 * s)} L${r(x - 8 * s)} ${r(y + 11 * s)} L${r(x + 11 * s)} ${y} Z" fill="#FFFFFF"/>`;

// 훈음 칩: [뜻] 날  [소리] 일
function hunEum(cx, y, hun, eum, s = 1) {
  const w = 112 * s, h = 64 * s, gap = 16 * s;
  const chip = (x, lab, word, c, sh) => `<rect x="${r(x)}" y="${r(y + 5 * s)}" width="${r(w)}" height="${r(h)}" rx="${r(18 * s)}" fill="${sh}"/><rect x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${r(h)}" rx="${r(18 * s)}" fill="${c}"/>`
    + `<rect x="${r(x + w / 2 - 26 * s)}" y="${r(y - 14 * s)}" width="${r(52 * s)}" height="${r(26 * s)}" rx="${r(13 * s)}" fill="#FFFFFF"/>` + T(x + w / 2, y + 5 * s, lab, 17 * s, c)
    + T(x + w / 2, y + h * 0.7, word, 36 * s, '#FFFFFF');
  return chip(cx - w - gap / 2, '뜻', hun, MEAN, '#1F8A50') + chip(cx + gap / 2, '소리', eum, SOUND, '#D95E16');
}

// ---------- 日 획 (100×100 상자) ----------
const HI_STROKES = ['M30 16 V86', 'M30 16 H70 V86', 'M30 51 H70', 'M30 86 H70'];
const strokeStart = (d) => { const m = d.match(/M(-?\d+) (-?\d+)/); return [+m[1], +m[2]]; };
function writePaper(cx, cy, S, done, cur) {
  const k = S / 100, x0 = cx - S / 2, y0 = cy - S / 2;
  const tr = (p) => `translate(${r(x0)} ${r(y0)}) scale(${r(k * 1000) / 1000})`;
  let g = `<rect x="${r(x0 - 14)}" y="${r(y0 - 8)}" width="${r(S + 28)}" height="${r(S + 28)}" rx="26" fill="${LEAF_SH}"/><rect x="${r(x0 - 14)}" y="${r(y0 - 14)}" width="${r(S + 28)}" height="${r(S + 28)}" rx="26" fill="${LEAF}"/>`
    + `<rect x="${r(x0)}" y="${r(y0)}" width="${S}" height="${S}" rx="14" fill="#FFFDF5"/>`
    + `<path d="M${r(cx)} ${r(y0 + 10)} V${r(y0 + S - 10)} M${r(x0 + 10)} ${r(cy)} H${r(x0 + S - 10)} M${r(x0 + 14)} ${r(y0 + 14)} L${r(x0 + S - 14)} ${r(y0 + S - 14)} M${r(x0 + S - 14)} ${r(y0 + 14)} L${r(x0 + 14)} ${r(y0 + S - 14)}" stroke="#D9EEDF" stroke-width="2" stroke-dasharray="10 8"/>`;
  // 흐린 글자 모양 (굵은 회색 획)
  g += `<g transform="${tr()}">` + HI_STROKES.map((d) => `<path d="${d}" stroke="#E6E9EE" stroke-width="13" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
  // 끝낸 획: 크레용 느낌 청록
  for (let i = 0; i < done; i++) g += `<path d="${HI_STROKES[i]}" stroke="${TEAL}" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${HI_STROKES[i]}" stroke="#FFFFFF" stroke-opacity=".35" stroke-width="2.4" stroke-dasharray="7 5 2 6" fill="none" stroke-linecap="round" transform="translate(-1 -1)"/>`;
  // 지금 쓸 획: 점선 + 반짝
  const d = HI_STROKES[cur];
  g += `<path class="hglow" d="${d}" stroke="#FFE27A" stroke-width="16" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/><path d="${d}" stroke="#FF7A59" stroke-width="3.2" stroke-dasharray="6 5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  g += `</g>`;
  // 지금 획 화살표 (오른쪽 끝에서 꺾여 아래로 → 끝 화살촉)
  const P2 = (x, y) => [x0 + x * k, y0 + y * k];
  const [ax, ay] = P2(70, 80);
  g += `<path d="M${r(ax - 9)} ${r(ay - 12)} L${r(ax)} ${r(ay + 2)} L${r(ax + 9)} ${r(ay - 12)}" stroke="#FF7A59" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  // 획 번호 동그라미 (출발점)
  const offs = [[-10, -4], [6, -12], [-12, 0], [-12, 0]];
  HI_STROKES.forEach((dd, i) => {
    const [sx, sy] = strokeStart(dd), [px, py] = P2(sx, sy), [ox, oy] = offs[i];
    if (i === cur) g += `<circle cx="${r(px)}" cy="${r(py)}" r="15" fill="${GREEN}"/><circle cx="${r(px)}" cy="${r(py)}" r="15" fill="none" stroke="#FFFFFF" stroke-width="3"/>` + T(px, py + 7, String(i + 1), 19, '#FFFFFF');
    else g += `<circle cx="${r(px + ox * k * 1.6)}" cy="${r(py + oy * k * 1.6)}" r="13" fill="${i < done ? TEAL : '#C9D3DE'}"/>` + T(px + ox * k * 1.6, py + oy * k * 1.6 + 6, String(i + 1), 16, '#FFFFFF');
  });
  return g;
}
function miniHi(cx, cy, S, upto, hl) {
  const k = S / 100, x0 = cx - S / 2, y0 = cy - S / 2;
  let g = `<rect x="${r(x0)}" y="${r(y0)}" width="${S}" height="${S}" rx="${r(S * 0.16)}" fill="${hl ? '#FFF6D6' : '#F4F8F6'}"/>` + (hl ? `<rect x="${r(x0)}" y="${r(y0)}" width="${S}" height="${S}" rx="${r(S * 0.16)}" fill="none" stroke="${YEL}" stroke-width="4"/>` : '');
  g += `<g transform="translate(${r(x0)} ${r(y0)}) scale(${r(k * 1000) / 1000})">`;
  HI_STROKES.forEach((d, i) => { if (i <= upto) g += `<path d="${d}" stroke="${i === upto ? '#FF7A59' : INK}" stroke-width="11" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`; });
  return g + '</g>';
}

// ================= 화면들 =================
const U = [
  { n: 1, name: '자연 그림 글자', icon: '日', list: ['日', '月', '山', '川', '水', '火', '木', '土'] },
  { n: 2, name: '숫자 한자', icon: '三', list: ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十'] },
  { n: 3, name: '내 몸', icon: '目', list: ['人', '口', '目', '耳', '手', '足'] },
  { n: 4, name: '크기와 자리', icon: '大', list: ['大', '中', '小', '上', '下'] },
  { n: 5, name: '요일 한자', icon: '火', list: ['月', '火', '水', '木', '金', '土', '日'] },
];
const HUN = { 日: '날 일', 月: '달 월', 山: '산 산', 川: '내 천', 水: '물 수', 火: '불 화', 木: '나무 목', 土: '흙 토' };

// 1. 한자 연못 입구
function pondEntry(P) {
  const W = P ? 1180 : 844, H = P ? 820 : 390;
  let g = bgPond(W, H, P);
  if (P) {
    g += closeBtn(58, 104, 30) + pill(104, 72, 236, 62, TEAL, TEAL_SH, HJ(146, 117, '日', 34, '#FFFFFF') + T(246, 115, '한자 연못', 31, '#FFFFFF'));
    g += pill(360, 72, 220, 62, YEL, YEL_SH, `<circle cx="398" cy="103" r="22" fill="#FFFFFF"/>` + HJ(398, 115, '字', 28, RED) + T(486, 114, '내 도장첩', 26, '#7A4E00'));
  } else {
    g += closeBtn(34, 42, 20) + pill(62, 22, 160, 42, TEAL, TEAL_SH, HJ(90, 52, '日', 22, '#FFFFFF') + T(156, 51, '한자 연못', 20, '#FFFFFF'));
    g += pill(234, 22, 150, 42, YEL, YEL_SH, `<circle cx="258" cy="43" r="14" fill="#FFFFFF"/>` + HJ(258, 51, '字', 18, RED) + T(320, 50, '내 도장첩', 17, '#7A4E00'));
  }
  // 왼쪽: 물 위 연잎 단원 5개
  const left = (w, h) => {
    let s = `<rect x="14" y="14" width="${r(w - 28)}" height="${h - 28}" rx="22" fill="#BFE9F7"/>`;
    for (let x = 50; x < w - 40; x += 120) s += `<path d="M${x} ${h - 60} q10 -7 20 0 t20 0" stroke="#FFFFFF" stroke-width="3" fill="none" opacity=".8" stroke-linecap="round"/>`;
    s += T(w / 2, 62, '어느 연잎으로 갈까?', 28, '#2F6F7E');
    const wide = false; // 패드·휴대폰 모두 두 줄(3+2)
    const pos = wide ? U.map((u, i) => [w * (0.12 + i * 0.19), i % 2 ? 300 : 250]) : [[w * 0.18, 200], [w * 0.5, 180], [w * 0.82, 200], [w * 0.32, 390], [w * 0.68, 390]];
    U.forEach((u, i) => {
      const [cx, cy] = pos[i], on = i === 0, R = wide ? 66 : 88, [c, sh] = UC[i];
      if (on) s += `<ellipse class="hglow" cx="${r(cx)}" cy="${r(cy + 6)}" rx="${R + 14}" ry="${r((R + 14) * 0.46)}" fill="#FFE27A"/>`;
      s += pad(cx, cy + 10, R, on ? '#9FE09A' : LEAF, LEAF_SH);
      s += `<g class="${on ? 'hbob' : ''}">` + hjCard(cx, cy - R * 0.42, R * 0.82, u.icon, c, { sh }) + `</g>`;
      s += `<circle cx="${r(cx - R * 0.52)}" cy="${r(cy - R * 0.82)}" r="17" fill="${c}"/>` + T(cx - R * 0.52, cy - R * 0.82 + 7, String(u.n), 20, '#FFFFFF');
      s += `<rect x="${r(cx - 76 * F)}" y="${r(cy + R * 0.4)}" width="${r(152 * F)}" height="${r(40 * F)}" rx="${r(20 * F)}" fill="#FFFFFF"/>` + T(cx, cy + R * 0.4 + 28 * F, u.name, 22, INK);
      if (i === 0) s += check(cx + R * 0.56, cy - R * 0.82, 15);
    });
    // 6 합체는 만두 가게에서
    s += `<rect x="${r(w - 24 - 236 * F)}" y="${r(h - 26 - 34 * F)}" width="${r(236 * F)}" height="${r(34 * F)}" rx="${r(17 * F)}" fill="#FFFFFF" opacity=".85"/>` + T(w - 24 - 118 * F, h - 26 - 11 * F, '6 한자 합체는 만두 가게에서!', 17, '#A86F3A');
    return s;
  };
  // 오른쪽: 펜토 + 오늘의 한자 + 단원 한자 목록
  const right = (w, h) => {
    const wide = w > 600;
    let s = pento(22, 18, 84, 'hbob') + bubble(130, 30, wide ? 380 : w - 152, 82, ['오늘은 火랑 水를', '만나 볼까?'], 24);
    s += `<rect x="22" y="140" width="${r(w - 44)}" height="${wide ? 220 : 270}" rx="22" fill="#F2FAF6"/>`;
    s += `<rect x="40" y="154" width="${wide ? 230 : 250}" height="40" rx="20" fill="${UC[0][0]}"/>` + T(wide ? 155 : 165, 182, '1 자연 그림 글자', 22, '#FFFFFF');
    s += T(w - 42, 182, '8자 중 4자', 20, SUB, 'end');
    const list = U[0].list, cols = wide ? 8 : 4, tw = wide ? 72 : 82, gap = (w - 60 - cols * tw) / (cols - 1);
    list.forEach((ch, i) => {
      const col = i % cols, row = Math.floor(i / cols), cx = 30 + tw / 2 + col * (tw + gap), cy = 248 + row * (tw + 32);
      const learned = i < 4, today = i === 4 || i === 5;
      if (today) s += `<rect class="hglow" x="${r(cx - tw / 2 - 6)}" y="${r(cy - tw / 2 - 6)}" width="${tw + 12}" height="${tw + 12}" rx="20" fill="#FFE27A"/>`;
      s += hjCard(cx, cy, tw, ch, learned ? UC[0][1] : today ? INK : '#CFC8BF', { bg: learned || today ? '#FFFFFF' : '#F1EEEA', sh: learned ? '#F2C7B0' : '#DCD6CE' });
      if (learned) s += check(cx + tw * 0.4, cy - tw * 0.4, 12);
      if (today) s += `<rect x="${r(cx - 26)}" y="${r(cy + tw / 2 - 2)}" width="52" height="24" rx="12" fill="${RED}"/>` + T(cx, cy + tw / 2 + 16, '오늘', 16, '#FFFFFF');
      else s += T(cx, cy + tw / 2 + 20, learned ? HUN[ch] : '', 15, SUB);
    });
    if (wide) s += bigBtn(w / 2 - 210, 382, 420, 74, GREEN, GREEN_SH, '오늘 한자 배우기', playTri(w / 2 - 150, 419, 1.1));
    return s;
  };
  if (P) { g += panel(36, 166, 664, 556, 556, left, '#FFFFFF') + panel(724, 166, 422, 556, 556, (w, h) => right(w, h) + bigBtn(40, 456, w - 80, 74, GREEN, GREEN_SH, '오늘 한자 배우기', playTri(110, 493, 1.1))); }
  else { g += panel(14, 78, 420, 302, 556, left) + panel(444, 78, 386, 302, 556, (w, h) => right(w, h)); }
  return g;
}

// 2. 만두 가게 입구
function shopEntry(P) {
  const W = P ? 1180 : 844, H = P ? 820 : 390;
  let g = bgShop(W, H, P);
  if (P) g += closeBtn(58, 104, 30) + pill(104, 72, 236, 62, RED, RED_SH, `<g transform="translate(146 108) scale(.5)">${dumpling(0, 20, 70)}</g>` + T(250, 115, '만두 가게', 31, '#FFFFFF'));
  else g += closeBtn(34, 42, 20) + pill(62, 22, 160, 42, RED, RED_SH, `<g transform="translate(92 46) scale(.34)">${dumpling(0, 20, 70)}</g>` + T(158, 51, '만두 가게', 20, '#FFFFFF'));
  const left = (w, h) => {
    const wide = w > 650;
    let s = `<rect x="14" y="14" width="${r(w - 28)}" height="${h - 28}" rx="22" fill="#FFF7EA"/>` + T(w / 2, 64, '오늘은 어떤 만두를 빚을까?', 28, '#A86F3A');
    const menu = [
      { t: '낱말 만두', sub: '숨은 한자 낱말 찾기', ex: ['생일', '日'], c: '#FF8A5B', sh: '#E56A3C' },
      { t: '합체 만두', sub: '한자 두 개를 합체!', ex: ['木+木', '林'], c: '#FFB020', sh: '#DE9206' },
    ];
    menu.forEach((m, i) => {
      const cw = (w - 90) / 2, cx = i ? w - 30 - cw / 2 : 30 + cw / 2, top = 100, ch = h - 150, on = i === 0;
      s += `<rect x="${r(cx - cw / 2)}" y="${top + 8}" width="${cw}" height="${ch}" rx="26" fill="${on ? '#F3C35A' : '#EAD7BC'}"/><rect x="${r(cx - cw / 2)}" y="${top}" width="${cw}" height="${ch}" rx="26" fill="${on ? '#FFF6D6' : '#FFFFFF'}"/>`;
      if (on) s += `<rect x="${r(cx - cw / 2)}" y="${top}" width="${cw}" height="${ch}" rx="26" fill="none" stroke="${YEL}" stroke-width="5"/>`;
      s += steamer(cx, top + 210, 190, 1, 'none', '') + dumpling(cx - 40, top + 178, 80, i ? '林' : '日', i ? '#2F8A50' : RED) + dumpling(cx + 44, top + 182, 70, '', INK, { face: true });
      s += steam(cx - 50, top + 110, 1, 0) + steam(cx + 40, top + 100, 1, 0.8);
      s += `<rect x="${r(cx - 90)}" y="${top + 232}" width="180" height="48" rx="24" fill="${m.c}"/>` + T(cx, top + 266, m.t, 28, '#FFFFFF');
      s += T(cx, top + 312, m.sub, 21, SUB);
      s += `<rect x="${r(cx - 90)}" y="${top + 330}" width="180" height="44" rx="14" fill="#F6EEDF"/>`;
      s += i ? HJ(cx - 40, top + 364, '木+木', 26, '#2F8A50') + T(cx + 26, top + 362, '→', 24, SUB) + HJ(cx + 60, top + 364, '林', 28, '#2F8A50')
        : T(cx - 30, top + 362, '생일', 24, INK) + T(cx + 18, top + 362, '→', 22, SUB) + HJ(cx + 56, top + 364, '日', 28, RED);
    });
    return s;
  };
  const right = (w, h) => {
    const wide = w > 600;
    let s = pento(26, 20, 92, 'hbob') + bubble(140, 34, wide ? 400 : w - 160, 88, ['연못에서 배운 한자로', '맛있는 만두를 빚자!'], 24);
    s += `<rect x="22" y="146" width="${r(w - 44)}" height="${wide ? 200 : 250}" rx="22" fill="#FFF7EA"/>` + T(42, 186, '빚을 수 있는 한자', 22, '#A86F3A', 'start') + T(w - 42, 186, '배운 한자 4자', 20, SUB, 'end');
    const got = ['日', '月', '山', '川'];
    const n = wide ? 6 : 4, tw = wide ? 92 : 84;
    for (let i = 0; i < n; i++) { const cx = 42 + tw / 2 + i * ((w - 84 - tw) / (n - 1)), by = wide ? 300 : 290; s += i < 4 ? dumpling(cx, by, tw, got[i], UC[0][1]) : dumpling(cx, by, tw, '', '', { gray: true }); }
    if (!wide) s += T(w / 2, 360, '연못에서 한자를 더 배우면 늘어나요', 19, SUB);
    s += bigBtn(wide ? w / 2 - 200 : 40, wide ? 372 : 412, wide ? 400 : w - 80, 72, RED, RED_SH, '낱말 만두 빚기', playTri(wide ? w / 2 - 130 : 120, wide ? 408 : 448, 1.1));
    return s;
  };
  if (P) g += panel(36, 166, 664, 556, 556, left, '#FFFFFF', '#E8CFAE') + panel(724, 166, 422, 556, 556, right, '#FFFFFF', '#E8CFAE');
  else g += panel(14, 78, 420, 286, 556, left, '#FFFFFF', '#E8CFAE') + panel(444, 78, 386, 286, 556, right, '#FFFFFF', '#E8CFAE');
  return g;
}

// 3-① 변신: 해 → 그림 글자 → 日
function morph(P) {
  return problem(P, {
    title: '자연 그림 글자 · 日', kind: 'pond', step: 0, q: '해님이 한자로 |변신|해요! 잘 봐!',
    left: (w) => {
      let s = `<rect x="14" y="14" width="${r(w - 28)}" height="447" rx="22" fill="#BFE9F7"/>` + cloud(w * 0.2, 70, 1.1) + cloud(w * 0.78, 54, 0.9);
      const xs = [w * 0.18, w * 0.5, w * 0.82], y = 270;
      xs.forEach((x) => { s += pad(x, y + 70, w > 650 ? 110 : 92); });
      s += `<g class="hbob">${sunArt(xs[0], y - 10, 46)}</g>`;
      s += sunGlyph(xs[1], y - 10, 46);
      s += `<g class="hpop">` + hjCard(xs[2], y - 10, 122, '日', '#E56A3C', { sh: '#F2C7B0', ring: '#FFD84D' }) + `</g>` + sparkle(xs[2] + 70, y - 80, 1.4) + sparkle(xs[2] - 74, y - 60, 1, '#FFD84D', 0.7);
      [0, 1].forEach((i) => { const x = (xs[i] + xs[i + 1]) / 2; s += `<path d="M${r(x - 18)} ${y - 10} H${r(x + 10)} M${r(x + 2)} ${y - 22} L${r(x + 16)} ${y - 10} L${r(x + 2)} ${y + 2}" stroke="#FF8A5B" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`; });
      ['해', '동그라미에 점 콕', '네모난 日'].forEach((t, i) => { s += `<rect x="${r(xs[i] - 86)}" y="${y + 104}" width="172" height="42" rx="21" fill="#FFFFFF"/>` + T(xs[i], y + 133, t, 22, i === 2 ? '#E56A3C' : INK); });
      return s;
    },
    right: (w) => {
      let s = T(w / 2, 70, '그림이 글자가 되었어요', 28, '#2F6F7E');
      s += `<rect x="30" y="96" width="${r(w - 60)}" height="170" rx="22" fill="#F2FAF6"/>`;
      s += sunArt(w / 2 - 110, 180, 34) + T(w / 2 - 30, 196, '→', 40, SUB) + HJ(w / 2 + 70, 220, '日', 110, '#E56A3C');
      s += helper(w, ['동그란 해님이', '네모난 日이 되었어!'], 286);
      const bw = (w - 84) / 2;
      s += pill(30, 398, bw, 58, TEAL, TEAL_SH, playTri(30 + bw / 2 - 56, 427, 0.9) + T(30 + bw / 2 + 14, 437, '다시 보기', 22, '#FFFFFF'));
      s += bigBtn(54 + bw, 398, bw, 58, GREEN, GREEN_SH, '다음', '');
      return s;
    },
  });
}

// 3-② 이름: 날 일 + 노래
function nameScreen(P) {
  return problem(P, {
    title: '자연 그림 글자 · 日', kind: 'pond', step: 1, q: '|日|의 이름은 무엇일까요? 뜻과 소리를 들어 봐!',
    left: (w) => {
      let s = `<rect x="14" y="14" width="${r(w - 28)}" height="447" rx="22" fill="#F2FAF6"/>`;
      s += pad(w / 2, 250, 190, '#C9EDC6', '#AEDCAA');
      s += `<g class="hbob">` + hjCard(w / 2, 170, 210, '日', '#E56A3C', { sh: '#F2C7B0' }) + `</g>` + sparkle(w / 2 + 128, 86, 1.3) + sparkle(w / 2 - 130, 120, 1, '#FFD84D', 0.6);
      s += hunEum(w / 2, 318, '날', '일', 1.2);
      s += T(w / 2, 446, '날 일', 34, INK);
      return s;
    },
    right: (w) => {
      let s = `<rect x="24" y="24" width="${r(w - 48)}" height="230" rx="24" fill="#FFF6D6"/>` + note(56, 82, 1, '#FF8A5B') + note(w - 60, 70, 0.9, '#5AAEF0');
      s += T(w / 2, 72, '日 노래', 26, '#A86F3A');
      s += T(w / 2, 128, '해가 뜨면 새날이 와요', 28, INK);
      s += `<text x="${r(w / 2)}" y="190" text-anchor="middle" font-size="40" class="h"><tspan fill="${MEAN}">날</tspan><tspan fill="${SOUND}"> 일</tspan><tspan fill="${INK}">!  </tspan><tspan fill="${MEAN}">날</tspan><tspan fill="${SOUND}"> 일</tspan><tspan fill="${INK}">!</tspan></text>`;
      s += T(w / 2, 232, '♪ 따라 불러 봐요', 20, SUB);
      const bw = (w - 84) / 2;
      s += pill(30, 278, bw, 62, MEAN, '#1F8A50', speaker(70, 306, 1.1) + T(30 + bw / 2 + 20, 318, '뜻 듣기', 24, '#FFFFFF'));
      s += pill(54 + bw, 278, bw, 62, SOUND, '#D95E16', speaker(94 + bw, 306, 1.1) + T(54 + bw * 1.5 + 20, 318, '소리 듣기', 24, '#FFFFFF'));
      s += pento(30, 360, 64) + bubble(118, 380, w - 330, 60, '같이 불러 볼까?', 22);
      s += bigBtn(w - 190, 382, 160, 58, GREEN, GREEN_SH, '다음', '');
      return s;
    },
  });
}

// 3-③ 찾기: 그림 속 숨은 日
function findScreen(P) {
  return problem(P, {
    title: '자연 그림 글자 · 日', kind: 'pond', step: 2, q: '그림 속에 숨은 |日|을 모두 찾아 봐!',
    left: (w) => {
      let s = `<defs><clipPath id="fsc${w | 0}"><rect x="14" y="14" width="${r(w - 28)}" height="447" rx="22"/></clipPath></defs><g clip-path="url(#fsc${w | 0})">`;
      s += `<rect x="14" y="14" width="${r(w - 28)}" height="447" fill="#D8F1FA"/><rect x="14" y="300" width="${r(w - 28)}" height="170" fill="${POND}"/>`;
      s += cloud(w * 0.14, 64, 1) + `<g transform="translate(${r(w * 0.62)} 50)"><circle r="26" fill="#FFFFFF"/><circle cx="30" cy="6" r="20" fill="#FFFFFF"/><circle cx="-28" cy="8" r="18" fill="#FFFFFF"/><rect x="-46" y="8" width="96" height="20" rx="10" fill="#FFFFFF"/>` + HJ(2, 22, '日', 30, '#5AAEF0') + `</g>`;
      // 줄에 걸린 등 두 개 (하나는 日, 하나는 目)
      s += `<path d="M14 110 Q${w / 2} 150 ${w - 14} 110" stroke="#8C6A4A" stroke-width="2.4" fill="none"/>`;
      s += lantern(w * 0.3, 166, 1.25, '日') + lantern(w * 0.52, 176, 1.25, '目');
      s += kite(w * 0.84, 150, 1.05, '日');
      s += flag(w * 0.08, 196, 1.1, '月');
      s += pad(w * 0.24, 372, 70) + HJ(w * 0.24, 372, '田', 34, '#2F8A50') + pad(w * 0.56, 400, 78) + frog(w * 0.56, 392, 1.6) + pad(w * 0.84, 360, 62) + HJ(w * 0.86, 362, '日', 34, '#2F8A50');
      s += `</g>`;
      // 찾은 것: 초록 동그라미
      const ring = (x, y, R) => `<circle cx="${r(x)}" cy="${r(y)}" r="${R}" fill="none" stroke="${GREEN}" stroke-width="6"/><circle cx="${r(x)}" cy="${r(y)}" r="${R + 6}" fill="none" stroke="#FFFFFF" stroke-width="3" opacity=".8"/>`;
      s += ring(w * 0.3, 168, 40) + ring(w * 0.84, 152, 44);
      // 잘못 누른 目: 살짝 흔들 + 빨간 점선
      s += `<circle cx="${r(w * 0.52)}" cy="178" r="40" fill="none" stroke="#FF8A6B" stroke-width="4" stroke-dasharray="8 6"/>`;
      return s;
    },
    right: (w) => {
      let s = T(w / 2, 66, '찾은 日', 28, '#2F6F7E');
      const n = 4, tw = 92, gap = (w - n * tw) / (n + 1);
      for (let i = 0; i < n; i++) { const cx = gap + tw / 2 + i * (tw + gap); s += i < 2 ? `<g class="${i === 1 ? 'hpop' : ''}">${hjCard(cx, 150, tw, '日', '#E56A3C', { sh: '#F2C7B0' })}</g>` + check(cx + tw * 0.4, 150 - tw * 0.4, 14) : `<rect x="${r(cx - tw / 2)}" y="104" width="${tw}" height="${tw}" rx="18" fill="#F2FAF6" stroke="#CFE3DA" stroke-width="3" stroke-dasharray="8 6"/>` + T(cx, 162, '?', 36, '#B9CFC5'); }
      s += T(w / 2, 248, '2개 찾았어요 · 2개 더!', 24, SUB);
      s += `<rect x="30" y="270" width="${r(w - 60)}" height="64" rx="18" fill="#FFF0EC"/>` + HJ(70, 316, '目', 40, '#E66F86') + T(98, 312, '은 눈 목! 가로줄이 하나 더 많아요', 21, '#C0566C', 'start');
      s += helper(w, ['日은 안에 줄이 하나!', '잘 세어 봐'], 362);
      return s;
    },
  });
}

// 3-④ 쓰기: 日 필순
function writeScreen(P) {
  return problem(P, {
    title: '자연 그림 글자 · 日', kind: 'pond', step: 3, q: '|日|을 순서대로 써 봐요! (2번째 획)',
    left: (w) => {
      let s = `<rect x="14" y="14" width="${r(w - 28)}" height="447" rx="22" fill="#F2FAF6"/>`;
      s += writePaper(w / 2, 240, 330, 1, 1);
      return s;
    },
    right: (w) => {
      let s = hjCard(76, 86, 92, '日', '#E56A3C', { sh: '#F2C7B0' }) + T(140, 82, '날 일', 30, INK, 'start') + T(140, 116, '모두 4획', 22, SUB, 'start');
      s += T(w / 2, 176, '쓰는 순서', 24, '#2F6F7E');
      const n = 4, tw = 86, gap = (w - n * tw) / (n + 1);
      for (let i = 0; i < n; i++) { const cx = gap + tw / 2 + i * (tw + gap); s += miniHi(cx, 236, tw, i, i === 1) + T(cx, 300, `${i + 1}`, 20, i === 1 ? '#FF7A59' : SUB); }
      s += helper(w, ['옆으로 가다가', '꺾어서 아래로 쭉!'], 330);
      return s;
    },
  });
}

// 3-⑤ 낱말: 日이 숨은 낱말 고르기 (만두 가게)
function wordScreen(P) {
  const words = [['생일', cake], ['우유', milk], ['나무', tree], ['바다', waves]];
  return problem(P, {
    bg: 'shop', title: '낱말 만두', kind: 'shop', step: 1, color: RED, colorSh: RED_SH, leftSh: '#E8CFAE', rightSh: '#E8CFAE',
    q: '|日|(날 일)이 숨어 있는 낱말을 골라 봐!',
    left: (w) => {
      let s = `<rect x="14" y="14" width="${r(w - 28)}" height="447" rx="22" fill="#FFF7EA"/>`;
      s += steamer(w / 2, 330, 300, 2, 'none', '') + `<g class="hbob">` + dumpling(w / 2, 214, 200, '日', '#E56A3C', { face: false }) + `</g>`;
      s += steam(w / 2 - 70, 120, 1.2) + steam(w / 2 + 60, 112, 1.2, 0.9);
      s += hunEum(w / 2, 372, '날', '일', 0.95);
      return s;
    },
    right: (w) => {
      let s = choices(w, 4, 50, w > 600 ? 150 : 112, (cx, cy, sz, i) => words[i][1](cx, cy + sz * 0.14, sz / 135) + T(cx, cy + sz * 0.38, words[i][0], sz * 0.2, INK));
      s += `<rect x="30" y="${w > 600 ? 236 : 196}" width="${r(w - 60)}" height="70" rx="20" fill="#FFF6D6"/>` + T(w / 2, w > 600 ? 280 : 240, '"일" 소리가 "날"이라는 뜻으로 쓰인 낱말!', 21, '#A86F3A');
      s += helper(w, ['내가 태어난 날을', '뭐라고 하지?'], w > 600 ? 330 : 320);
      return s;
    },
  });
}

// 3-⑥ 합체: 木 + 木 = ?
function mergeScreen(P) {
  const ops = ['林', '森', '本', '休'];
  return problem(P, {
    bg: 'shop', title: '합체 만두', kind: 'shop', step: 2, color: '#FFB020', colorSh: '#DE9206', leftSh: '#E8CFAE', rightSh: '#E8CFAE',
    q: '|木|과 |木|이 합체하면 어떤 한자가 될까?', hl: '#2F8A50',
    left: (w) => {
      let s = `<rect x="14" y="14" width="${r(w - 28)}" height="447" rx="22" fill="#FFF7EA"/>`;
      const y = 200;
      s += dumpling(w * 0.2, y, 130, '木', '#2F8A50', {});
      s += T(w * 0.35, y - 30, '+', 64, '#A86F3A');
      s += dumpling(w * 0.5, y, 130, '木', '#2F8A50', {});
      s += T(w * 0.65, y - 30, '=', 64, '#A86F3A');
      s += `<rect class="hglow" x="${r(w * 0.8 - 76)}" y="${y - 120}" width="152" height="140" rx="28" fill="#FFE27A"/><rect x="${r(w * 0.8 - 66)}" y="${y - 110}" width="132" height="120" rx="24" fill="#FFFFFF" stroke="#FFB020" stroke-width="4" stroke-dasharray="10 7"/>` + T(w * 0.8, y - 24, '?', 64, '#FFB020');
      s += `<rect x="40" y="340" width="${r(w - 80)}" height="90" rx="22" fill="#FFFFFF"/>` + tree(84, 418, 0.8) + tree(134, 418, 0.8) + T(180, 394, '나무가 두 그루 모이면…', 24, INK, 'start');
      return s;
    },
    right: (w) => {
      const sz = w > 600 ? 150 : 112;
      let s = choices(w, 4, 60, sz, (cx, cy, z, i) => HJ(cx, cy + z * 0.24, ops[i], z * 0.66, '#2F8A50'));
      s += T(w / 2, 60 + sz + 60, '골라서 찜기에 쏙!', 22, SUB);
      s += helper(w, ['나무 두 그루가 모인', '"수풀"을 찾아 봐!'], 330);
      return s;
    },
  });
}

// 3-⑦ 단원 2 숫자: 三만큼
function numberScreen(P) {
  return problem(P, {
    title: '숫자 한자 · 三', kind: '문제 3 / 10', color: UC[1][0], colorSh: UC[1][1], q: '|三|(석 삼)만큼 연꽃이 핀 연잎을 골라 봐!', hl: UC[1][1],
    left: (w) => {
      let s = `<rect x="14" y="14" width="${r(w - 28)}" height="447" rx="22" fill="#EAF4FF"/>`;
      s += `<g class="hbob">` + hjCard(w / 2, 170, 200, '三', UC[1][1], { sh: '#BFDDF7' }) + `</g>`;
      s += hunEum(w / 2, 320, '석', '삼', 1.1);
      s += T(w / 2, 446, '가로줄 하나가 1이에요', 22, SUB);
      return s;
    },
    right: (w) => {
      const cnt = [2, 3, 4, 5], sz = w > 600 ? 150 : 112;
      let s = choices(w, 4, 50, sz, (cx, cy, z, i) => { let t = pad(cx, cy + z * 0.2, z * 0.42); const n = cnt[i]; for (let k = 0; k < n; k++) { const a = (k - (n - 1) / 2) * z * 0.16; t += lotus(cx + a, cy + z * 0.2 - (k % 2) * z * 0.06, z * 0.3); } return t; });
      s += helper(w, ['三은 가로줄이 몇 개?', '하나씩 세어 봐!'], 320);
      return s;
    },
  });
}

// 3-⑧ 단원 5 요일: 화요일의 화
function weekScreen(P) {
  const days = ['월', '화', '수', '목', '금', '토', '일'], hj = ['月', '?', '水', '木', '金', '土', '日'];
  return problem(P, {
    title: '요일 한자', kind: '문제 2 / 10', color: UC[4][0], colorSh: UC[4][1], q: '|화|요일의 "화"는 어떤 한자일까요?', hl: '#E5604F',
    left: (w) => {
      let s = `<rect x="14" y="14" width="${r(w - 28)}" height="447" rx="22" fill="#EFFAF5"/>`;
      // 달력
      const cx0 = 40, cw = w - 80, top = 60;
      s += `<rect x="${cx0}" y="${top + 8}" width="${cw}" height="330" rx="22" fill="#BFE6D6"/><rect x="${cx0}" y="${top}" width="${cw}" height="330" rx="22" fill="#FFFFFF"/><rect x="${cx0}" y="${top}" width="${cw}" height="64" rx="22" fill="${UC[4][0]}"/><rect x="${cx0}" y="${top + 40}" width="${cw}" height="24" fill="${UC[4][0]}"/>`;
      s += T(cx0 + cw / 2, top + 44, '이번 주 달력', 26, '#FFFFFF');
      [0, 1].forEach((k) => { s += `<circle cx="${cx0 + 70 + k * (cw - 140)}" cy="${top}" r="10" fill="#8C6A4A"/>`; });
      const colW = cw / 7;
      days.forEach((d, i) => {
        const x = cx0 + colW * (i + 0.5), on = i === 1, c = i === 6 ? RED : i === 5 ? '#3F8FD6' : INK;
        if (on) s += `<rect class="hglow" x="${r(x - colW / 2 + 4)}" y="${top + 74}" width="${r(colW - 8)}" height="244" rx="16" fill="#FFF2C2"/>`;
        s += T(x, top + 116, d, 28, c);
        s += on ? `<rect x="${r(x - colW * 0.38)}" y="${top + 150}" width="${r(colW * 0.76)}" height="${r(colW * 0.76)}" rx="14" fill="#FFFFFF" stroke="#FFB020" stroke-width="4" stroke-dasharray="8 6"/>` + T(x, top + 150 + colW * 0.52, '?', colW * 0.5, '#FFB020')
          : HJ(x, top + 150 + colW * 0.6, hj[i], colW * 0.62, c);
        s += T(x, top + 290, `${14 + i}`, 20, '#A9B6C9');
      });
      return s;
    },
    right: (w) => {
      const ops = ['火', '水', '木', '金'], sz = w > 600 ? 150 : 112;
      let s = choices(w, 4, 50, sz, (cx, cy, z, i) => HJ(cx, cy + z * 0.24, ops[i], z * 0.66, INK));
      s += `<rect x="30" y="${50 + sz + 34}" width="${r(w - 60)}" height="70" rx="20" fill="#FFF0EC"/>` + T(w / 2, 50 + sz + 78, '수요일은 水(물 수) · 목요일은 木(나무 목)', 21, '#C0566C');
      s += helper(w, ['활활 타는 불 모양을', '찾아 봐!'], 330);
      return s;
    },
  });
}

// 4 보상: 한자 도장: 쾅!
function stampClear(P) {
  const W = P ? 1180 : 844, H = P ? 820 : 390;
  let g = bgPond(W, H, P);
  const s = P ? 1 : 0.46;
  g += `<g transform="translate(${W / 2} 0) scale(${s}) translate(-590 0)">`;
  g += T(590, 130, '한자를 익혔어요!', 54, '#2F6F7E');
  // 종이
  g += `<rect x="330" y="186" width="520" height="460" rx="24" fill="#E8DCC8"/><rect x="330" y="176" width="520" height="460" rx="24" fill="#FFF9EE"/>`;
  g += `<path d="M370 600 H810" stroke="#EADBC2" stroke-width="3" stroke-dasharray="10 8"/>` + T(590, 590, '', 0);
  // 쾅 효과
  for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5 + 0.3, r1 = 150, r2 = 196; g += `<path d="M${r(590 + Math.cos(a) * r1)} ${r(440 + Math.sin(a) * r1 * 0.8)} L${r(590 + Math.cos(a) * r2)} ${r(440 + Math.sin(a) * r2 * 0.8)}" stroke="#FFB020" stroke-width="9" stroke-linecap="round"/>`; }
  g += seal(590, 440, 210, '火', { rot: -5 });
  // 위로 튀어 오른 도장 도구
  g += `<g transform="translate(930 420) rotate(16)"><g class="hbob">${stampTool(0, 0, 150)}</g></g>`;
  g += `<text x="380" y="300" font-size="66" class="h" fill="${RED}" transform="rotate(-12 380 300)">쾅!</text>`;
  g += sparkle(380, 380, 1.6) + sparkle(820, 470, 1.4, '#FF8FA3', 0.5);
  g += T(590, 700, '火 도장 · 불 화', 36, INK);
  g += `</g>`;
  if (P) { g += pento(70, 560, 120, 'hbob') + bubble(30, 460, 250, 70, '도장 하나 더 모았다!', 22, 'down'); g += bigBtn(760, 726, 210, 66, YEL, YEL_SH, '도장첩 보기', '') + bigBtn(990, 726, 160, 66, GREEN, GREEN_SH, '계속하기', ''); }
  else g += pento(24, 250, 64) + bigBtn(596, 318, 116, 44, YEL, YEL_SH, '도장첩', '') + bigBtn(722, 318, 100, 44, GREEN, GREEN_SH, '계속', '');
  return g;
}
// 4 내 한자 도장첩
function stampBook(P) {
  const W = P ? 1180 : 844, H = P ? 820 : 390;
  let g = bgPond(W, H, P) + topBar(P, '내 한자 도장첩', '도장 5 / 36');
  const tabs = ['자연', '숫자', '내 몸', '크기', '요일', '합체'];
  const book = (w, h) => {
    let s = '';
    tabs.forEach((t, i) => { const tw = 110, x = 40 + i * (tw + 8); s += `<rect x="${x}" y="8" width="${tw}" height="44" rx="14" fill="${i === 0 ? UC[i][0] : '#E5F1EC'}"/>` + T(x + tw / 2, 38, t, 21, i === 0 ? '#FFFFFF' : '#5E8A7B'); });
    // 펼친 책
    const bx = 30, bw = w - 60, by = 66, bh = h - 86;
    s += `<rect x="${bx}" y="${by + 10}" width="${bw}" height="${bh}" rx="26" fill="#B5473A"/><rect x="${bx + 10}" y="${by}" width="${bw / 2 - 12}" height="${bh}" rx="20" fill="#FFF9EE"/><rect x="${bx + bw / 2 + 2}" y="${by}" width="${bw / 2 - 12}" height="${bh}" rx="20" fill="#FFF9EE"/><rect x="${bx + bw / 2 - 8}" y="${by}" width="16" height="${bh}" fill="#EADBC2"/>`;
    const list = U[0].list, got = [0, 1, 2, 3, 5];
    list.forEach((ch, i) => {
      const page = i < 4 ? 0 : 1, k = i % 4, col = k % 2, row = Math.floor(k / 2);
      const pw = bw / 2 - 12, px = page ? bx + bw / 2 + 2 : bx + 10, cx = px + pw * (0.28 + col * 0.44), cy = by + 120 + row * 180, sz = Math.min(120, pw * 0.34);
      s += got.includes(i) ? seal(cx, cy, sz, ch, { rot: (i % 3) * 3 - 4 }) + T(cx, cy + sz / 2 + 34, HUN[ch], 22, '#7A5A3A') : seal(cx, cy, sz, '', { empty: true }) + T(cx, cy + 12, '?', 40, '#E2CDB0') + T(cx, cy + sz / 2 + 34, '', 0);
    });
    s += T(bx + bw * 0.25, by + bh - 16, '1', 18, '#C9B79C') + T(bx + bw * 0.75, by + bh - 16, '2', 18, '#C9B79C');
    s += `<g transform="translate(${bx + bw - 40} ${by + bh - 60})">${stampTool(0, 0, 70)}</g>`;
    return s;
  };
  if (P) g += `<g transform="translate(60 150)">${book(1060, 640)}</g>`;
  else g += `<g transform="translate(14 74) scale(.47)">${book(1740, 650)}</g>`;
  return g;
}
// 5. 다음 날 복습
function reviewScreen(P) {
  return problem(P, {
    title: '어제 친구 복습', kind: '복습 1 / 2', q: '어제 만난 친구, |기억나|?', hl: TEAL_SH,
    left: (w) => {
      let s = `<rect x="14" y="14" width="${r(w - 28)}" height="447" rx="22" fill="#BFE9F7"/>` + cloud(w * 0.18, 70, 1) + cloud(w * 0.82, 60, 0.8);
      s += pad(w / 2, 360, 180) + lotus(w / 2 + 150, 350, 60) + lotus(w / 2 - 160, 356, 46, '#FFC2CF', '#FF9DB0');
      s += `<g class="hbob">` + hjCard(w / 2, 220, 220, '火', '#E5604F', { sh: '#F2C7B0', ring: '#FFD84D' }) + `</g>` + sparkle(w / 2 + 130, 110, 1.3) + sparkle(w / 2 - 136, 140, 1, '#FFD84D', 0.6);
      s += `<rect x="${r(w / 2 - 120)}" y="400" width="240" height="44" rx="22" fill="#FFFFFF"/>` + T(w / 2, 430, '어제 · 12월 20일', 22, '#2F6F7E');
      return s;
    },
    right: (w) => {
      const ops = ['물 수', '불 화', '나무 목', '날 일'];
      const bw = (w - 90) / 2, bh = 92; let s = '';
      ops.forEach((t, i) => { const x = 30 + (i % 2) * (bw + 30), y = 40 + Math.floor(i / 2) * (bh + 28); s += `<rect x="${r(x)}" y="${y + 6}" width="${r(bw)}" height="${bh}" rx="24" fill="#CFE3DA"/><rect x="${r(x)}" y="${y}" width="${r(bw)}" height="${bh}" rx="24" fill="#FFFFFF"/>` + `<text x="${r(x + bw / 2)}" y="${y + 60}" text-anchor="middle" font-size="36" class="h"><tspan fill="${MEAN}">${t.split(' ')[0]}</tspan><tspan fill="${SOUND}"> ${t.split(' ')[1]}</tspan></text>`; });
      s += T(w / 2, 300, '생각이 안 나면 그림을 떠올려 봐요', 21, SUB);
      s += helper(w, ['어제 노래 기억나?', '활활 타오르는…'], 330);
      return s;
    },
  });
}

// ---------- ③ 낱말 친구 (시안: 1단원 8자 × 낱말 3개) ----------
// 배우는 한자만 한자로, 나머지는 한글. 3장 모두 눌러 봐야 '다음'이 열림. 그림은 모두 새로 그린 광택 아이콘(가운데 0,0 · 100×100 상자).
const IG = (cx, cy, s, body) => `<g transform="translate(${r(cx)} ${r(cy)}) scale(${r(s * 1000) / 1000})">${body}</g>`;
const ISH = (rx = 34) => `<ellipse cx="0" cy="45" rx="${rx}" ry="6" fill="#2E2A3A" opacity=".12"/>`;
const tw = (x, y, s, c = '#FFFFFF', d = 0) => sparkle(x, y, s, c, d);
const ICON = {
  cake: () => ISH(40) + `<ellipse cx="0" cy="41" rx="42" ry="8" fill="#D5E3EE"/><ellipse cx="0" cy="38" rx="42" ry="7.5" fill="#FFFFFF"/>`
    + `<rect x="-34" y="4" width="68" height="34" rx="10" fill="#F07A92"/><rect x="-34" y="2" width="64" height="33" rx="10" fill="#FF9DB0"/>`
    + `<rect x="-34" y="0" width="68" height="10" rx="5" fill="#FFFFFF"/><circle cx="-24" cy="11" r="5" fill="#FFFFFF"/><circle cx="-7" cy="12" r="4" fill="#FFFFFF"/><circle cx="11" cy="11" r="5" fill="#FFFFFF"/><circle cx="27" cy="12" r="4" fill="#FFFFFF"/>`
    + `<rect x="-22" y="-22" width="44" height="26" rx="9" fill="#F2BE80"/><rect x="-22" y="-24" width="41" height="25" rx="9" fill="#FFD9A8"/>`
    + `<rect x="-23" y="-27" width="46" height="9" rx="4.5" fill="#FFFFFF"/><circle cx="-14" cy="-17" r="3.6" fill="#FFFFFF"/><circle cx="6" cy="-17" r="3.6" fill="#FFFFFF"/>`
    + `<circle cx="-11" cy="-31" r="6" fill="#E8573A"/><circle cx="-13" cy="-33" r="1.6" fill="#FFFFFF" opacity=".7"/><path d="M-14 -37 l3 3 l3 -3" stroke="#4FA35E" stroke-width="2.4" fill="none" stroke-linecap="round"/>`
    + `<rect x="5" y="-46" width="6" height="20" rx="3" fill="#5AAEF0"/><rect x="5" y="-40" width="6" height="3" fill="#FFFFFF" opacity=".6"/><path d="M8 -59 q6 7 0 11 q-6 -4 0 -11 Z" fill="#FFB020"/><path d="M8 -55 q3 4 0 6 q-3 -2 0 -6 Z" fill="#FFE58A"/>`
    + `<rect x="-28" y="12" width="14" height="4" rx="2" fill="#FFFFFF" opacity=".45"/>`,
  diary: () => ISH(36) + `<rect x="-26" y="-34" width="62" height="78" rx="8" fill="#FFF6E0"/><rect x="-26" y="-34" width="62" height="78" rx="8" fill="none" stroke="#EBD6B4" stroke-width="2"/>`
    + `<rect x="-32" y="-40" width="62" height="78" rx="9" fill="#3F8FD6"/><rect x="-32" y="-42" width="60" height="78" rx="9" fill="#5AAEF0"/><rect x="-32" y="-42" width="13" height="78" rx="6" fill="#3F8FD6"/>`
    + `<rect x="-12" y="-28" width="34" height="22" rx="6" fill="#FFFFFF"/><rect x="-7" y="-21" width="24" height="3" rx="1.5" fill="#BFD9F2"/><rect x="-7" y="-14" width="16" height="3" rx="1.5" fill="#BFD9F2"/>`
    + `<path d="M4 14 c-6 -8 -14 -1 -7 6 l7 6 l7 -6 c7 -7 -1 -14 -7 -6 Z" fill="#FF8FA3"/><rect x="-14" y="-38" width="30" height="4" rx="2" fill="#FFFFFF" opacity=".4"/>`
    + `<g transform="translate(34 6) rotate(24)"><rect x="-5" y="-30" width="10" height="44" rx="2" fill="#FFC845"/><rect x="-5" y="-30" width="4" height="44" fill="#FFD976"/><rect x="-5" y="-38" width="10" height="9" rx="3" fill="#FF8FA3"/><path d="M-5 14 L5 14 L0 26 Z" fill="#F2D2A6"/><path d="M-1.8 21.5 L1.8 21.5 L0 26 Z" fill="#4A4F63"/></g>`,
  cal: (d) => {
    const days = ['일', '월', '화', '수', '목', '금', '토'];
    let g = ISH(42) + `<rect x="-46" y="-30" width="92" height="74" rx="13" fill="#CFE0EA"/><rect x="-46" y="-34" width="92" height="74" rx="13" fill="#FFFFFF"/>`
      + `<rect x="-46" y="-34" width="92" height="24" rx="13" fill="#FF8A6B"/><rect x="-46" y="-20" width="92" height="10" fill="#FF8A6B"/><rect x="-38" y="-31" width="40" height="4" rx="2" fill="#FFFFFF" opacity=".4"/>`
      + `<rect x="-27" y="-42" width="6" height="15" rx="3" fill="#8C9BB0"/><rect x="21" y="-42" width="6" height="15" rx="3" fill="#8C9BB0"/>`;
    days.forEach((t, i) => {
      const x = -39 + i * 13, on = i === d;
      if (on) g += `<rect class="hglow" x="${x - 8}" y="-9" width="16" height="44" rx="7" fill="#FFE58A"/><rect x="${x - 7}" y="-8" width="14" height="42" rx="6" fill="#FFD84D"/>`;
      const c = on ? '#C2410C' : i === 0 ? '#E8573A' : i === 6 ? '#3F8FD6' : '#8FA0B5';
      g += `<text x="${x}" y="6" text-anchor="middle" font-size="${on ? 12 : 10}" fill="${c}" class="h">${t}</text><text x="${x}" y="26" text-anchor="middle" font-size="${on ? 12 : 10}" fill="${on ? '#7A4E00' : '#B6C3D2'}" class="h">${i + 3}</text>`;
    });
    return g + tw(-39 + d * 13 + 9, -16, 0.7, '#FFD84D') ;
  },
  fullmoon: () => `<circle cx="0" cy="-2" r="46" fill="#3E4C8A"/><circle cx="0" cy="-4" r="46" fill="#4A5BA8"/>` + tw(-30, -28, 0.5) + tw(32, -20, 0.4, '#FFFFFF', 0.5) + tw(-34, 6, 0.35, '#FFFFFF', 0.9)
    + `<circle cx="2" cy="-12" r="25" fill="#F2C230"/><circle cx="0" cy="-14" r="25" fill="#FFD84D"/><ellipse cx="-9" cy="-26" rx="8" ry="4.5" fill="#FFFFFF" opacity=".5"/>` + face(0, -12, 0.95)
    + `<circle cx="-14" cy="22" r="8" fill="#B98454"/><circle cx="0" cy="18" r="9" fill="#D9A86C"/><circle cx="14" cy="22" r="8" fill="#C98B5A"/><circle cx="-3" cy="15" r="2.4" fill="#FFFFFF" opacity=".4"/>`
    + `<path d="M-32 22 Q0 52 32 22 Z" fill="#A86F3A"/><path d="M-32 22 Q0 46 32 22" fill="#C98B5A"/><rect x="-22" y="26" width="12" height="3" rx="1.5" fill="#FFFFFF" opacity=".35"/>`,
  eclipse: () => `<circle cx="0" cy="2" r="46" fill="#2E3A6E"/><circle cx="0" cy="0" r="46" fill="#3A4889"/>` + tw(-30, -26, 0.5) + tw(30, 26, 0.45, '#FFFFFF', 0.6) + tw(28, -30, 0.35, '#FFFFFF', 1.1)
    + `<circle cx="-4" cy="2" r="27" fill="#FFD84D"/><ellipse cx="-16" cy="-10" rx="7" ry="4" fill="#FFFFFF" opacity=".5"/><circle cx="12" cy="-4" r="25" fill="#26315F"/><circle cx="12" cy="-4" r="25" fill="none" stroke="#FFFFFF" stroke-opacity=".18" stroke-width="3"/>`
    + `<g transform="translate(-16 6) scale(.62)"><ellipse cx="-7" cy="0" rx="3.4" ry="4" fill="${E}"/><ellipse cx="5" cy="0" rx="3.4" ry="4" fill="${E}"/><path d="M-5 8 Q0 5 4 8" stroke="${E}" stroke-width="1.8" fill="none" stroke-linecap="round"/></g>`,
  hike: () => ISH(44) + `<path d="M-46 40 L-6 -30 L36 40 Z" fill="#6FC27A"/><path d="M-6 -30 L36 40 L8 40 Z" fill="#4FA35E"/><path d="M-6 -30 L-17 -11 L-10 -14 L-5 -8 L1 -14 L6 -10 Z" fill="#FFFFFF"/>`
    + `<path d="M14 40 L32 6 L50 40 Z" fill="#8ED68A"/><path d="M32 6 L50 40 L38 40 Z" fill="#6FC27A"/>`
    + `<path d="M-28 38 Q-6 30 -16 18 Q-2 10 -10 -2 Q-2 -10 -6 -18" stroke="#FFFFFF" stroke-width="3.4" stroke-dasharray="4 5" fill="none" stroke-linecap="round"/>`
    + `<rect x="-7.5" y="-52" width="3" height="24" rx="1.5" fill="#8C6A4A"/><path d="M-4.5 -52 L14 -46 L-4.5 -39 Z" fill="#E8573A"/><path d="M-36 30 L-16 -4" stroke="#FFFFFF" stroke-opacity=".3" stroke-width="5" stroke-linecap="round"/>`,
  volcano: () => ISH(44) + `<circle cx="-4" cy="-38" r="9" fill="#CFD6E0"/><circle cx="8" cy="-46" r="11" fill="#DDE3EB"/><circle cx="21" cy="-56" r="9" fill="#E8ECF2"/><circle cx="5" cy="-49" r="3" fill="#FFFFFF" opacity=".7"/>`
    + `<path d="M-46 40 L-15 -20 H15 L46 40 Z" fill="#B5743F"/><path d="M15 -20 L46 40 H18 Z" fill="#96592A"/>`
    + `<path d="M-15 -20 Q0 -12 15 -20 L11 -27 Q0 -22 -11 -27 Z" fill="#FF7A2E"/><path d="M-11 -24 Q-14 -8 -20 4 Q-14 6 -12 -4 Q-8 -14 -4 -18 Z" fill="#FF8A3D"/><path d="M6 -18 Q9 -6 6 6 Q11 4 12 -8 Z" fill="#FF8A3D"/>`
    + `<path d="M-2 -30 q3 -8 6 0 Z" fill="#FFD84D"/><circle cx="-10" cy="-34" r="2.4" fill="#FFB020"/><circle cx="12" cy="-33" r="2" fill="#FFB020"/><path d="M-36 30 L-20 0" stroke="#FFFFFF" stroke-opacity=".25" stroke-width="5" stroke-linecap="round"/>`,
  sage: () => ISH(36) + `<path d="M-14 44 q0 -8 10 -8 q4 -8 14 -4 q12 -2 12 10 Z" fill="#FFFFFF" opacity=".9"/>`
    + `<rect x="30" y="-40" width="6" height="84" rx="3" fill="#A86F3A"/><rect x="30" y="-40" width="2.5" height="84" rx="1.2" fill="#C98B5A"/><circle cx="33" cy="-44" r="7" fill="#C98B5A"/><circle cx="31" cy="-46" r="2" fill="#FFFFFF" opacity=".5"/>`
    + `<path d="M-30 42 Q-30 -2 0 -4 Q30 -2 30 42 Z" fill="#8FA7DC"/><path d="M0 -4 Q30 -2 30 42 H10 Z" fill="#7891CC"/><rect x="-24" y="18" width="48" height="6" rx="3" fill="#FFC845"/>`
    + `<circle cx="0" cy="-20" r="18" fill="#F2C2A0"/><circle cx="-1" cy="-21" r="17.5" fill="#FFD7B8"/><circle cx="0" cy="-42" r="8" fill="#F1F3F7"/><path d="M-17 -26 q-4 -12 6 -18 M17 -26 q4 -12 -6 -18" stroke="#F1F3F7" stroke-width="5" fill="none" stroke-linecap="round"/>`
    + `<path d="M-10 -27 q4 -4 8 0 M2 -27 q4 -4 8 0" stroke="#FFFFFF" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M-9 -21 q3 3 6 0 M3 -21 q3 3 6 0" stroke="${E}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`
    + `<ellipse cx="-12" cy="-14" rx="3" ry="1.8" fill="#FF8FA3" opacity=".8"/><ellipse cx="12" cy="-14" rx="3" ry="1.8" fill="#FF8FA3" opacity=".8"/>`
    + `<circle cx="-9" cy="-6" r="8" fill="#FFFFFF"/><circle cx="9" cy="-6" r="8" fill="#FFFFFF"/><circle cx="-7" cy="5" r="9" fill="#FFFFFF"/><circle cx="7" cy="5" r="9" fill="#FFFFFF"/><circle cx="0" cy="14" r="9" fill="#FFFFFF"/><circle cx="0" cy="23" r="6" fill="#FFFFFF"/>`
    + `<path d="M-8 -11 q8 -4 16 0" stroke="#E3E7EE" stroke-width="2" fill="none" stroke-linecap="round"/>`,
  stream: () => ISH(44) + `<ellipse cx="0" cy="12" rx="48" ry="34" fill="#6FC27A"/><ellipse cx="0" cy="9" rx="48" ry="34" fill="#8ED68A"/>`
    + `<path d="M-22 -24 C8 -10 -32 10 8 42" stroke="#3FA6D8" stroke-width="20" fill="none" stroke-linecap="round"/><path d="M-22 -24 C8 -10 -32 10 8 42" stroke="#7FD0F0" stroke-width="13" fill="none" stroke-linecap="round"/>`
    + `<path d="M-14 -14 q4 2 6 0 M-10 12 q4 2 6 0 M2 30 q4 2 6 0" stroke="#FFFFFF" stroke-width="2.4" fill="none" stroke-linecap="round"/>`
    + `<g transform="translate(-6 20) rotate(-30)"><ellipse cx="0" cy="0" rx="7" ry="4" fill="#FF8A5B"/><path d="M6 0 l5 -4 v8 Z" fill="#FF8A5B"/><circle cx="-3" cy="-1" r="1.2" fill="${E}"/></g>`
    + `<path d="M28 -6 v-14 M33 -4 v-18 M38 -6 v-12" stroke="#4FA35E" stroke-width="3" stroke-linecap="round"/><ellipse cx="33" cy="-23" rx="2.6" ry="5" fill="#A86F3A"/><ellipse cx="-34" cy="22" rx="8" ry="5" fill="#B5C2D3"/><ellipse cx="-36" cy="20" rx="3" ry="1.6" fill="#FFFFFF" opacity=".6"/>`,
  citystream: () => ISH(46) + `<rect x="-42" y="-34" width="20" height="40" rx="4" fill="#B79CF0"/><rect x="-20" y="-46" width="22" height="52" rx="4" fill="#5AAEF0"/><rect x="4" y="-28" width="18" height="34" rx="4" fill="#FF9DB0"/><rect x="24" y="-40" width="18" height="46" rx="4" fill="#FFC845"/>`
    + [[-37, -26], [-30, -26], [-37, -16], [-30, -16], [-15, -38], [-7, -38], [-15, -26], [-7, -26], [-15, -14], [-7, -14], [9, -20], [9, -10], [29, -32], [36, -32], [29, -20], [36, -20]].map(([x, y]) => `<rect x="${x - 1.5}" y="${y}" width="5" height="6" rx="1.5" fill="#FFFFFF" opacity=".75"/>`).join('')
    + `<rect x="-48" y="2" width="96" height="10" rx="4" fill="#E3D3B8"/><rect x="-48" y="10" width="96" height="32" rx="12" fill="#3FA6D8"/><rect x="-48" y="10" width="96" height="28" rx="12" fill="#7FD0F0"/>`
    + [-28, -8, 12, 32].map((x, i) => `<ellipse cx="${x}" cy="${26 + (i % 2) * 2}" rx="8" ry="5" fill="#B5C2D3"/><ellipse cx="${x}" cy="${24 + (i % 2) * 2}" rx="8" ry="5" fill="#E3E8EE"/>`).join('')
    + `<path d="M-42 16 q4 -3 8 0 M20 16 q4 -3 8 0" stroke="#FFFFFF" stroke-width="2.2" fill="none" stroke-linecap="round"/>`,
  mtstream: () => ISH(44) + `<ellipse cx="0" cy="26" rx="48" ry="18" fill="#8ED68A"/>`
    + `<path d="M-46 20 L-10 -36 L26 20 Z" fill="#6FC27A"/><path d="M-10 -36 L26 20 L2 20 Z" fill="#4FA35E"/><path d="M-10 -36 L-19 -22 L-12 -24 L-6 -18 L-1 -24 Z" fill="#FFFFFF"/>`
    + `<path d="M4 20 L28 -14 L50 20 Z" fill="#A7E3A0"/><path d="M28 -14 L50 20 L36 20 Z" fill="#8ED68A"/>`
    + `<path d="M-14 16 H-4 Q8 26 -4 32 Q20 38 14 46 H-22 Q-10 38 -18 32 Q-28 24 -14 16 Z" fill="#7FD0F0"/><path d="M-10 26 q4 2 7 0 M-4 38 q4 2 7 0" stroke="#FFFFFF" stroke-width="2.2" fill="none" stroke-linecap="round"/>`
    + `<circle cx="34" cy="-36" r="9" fill="#FFB020"/><circle cx="34" cy="-37" r="9" fill="#FFC845"/>`,
  swimring: () => `<path d="M-48 14 q8 -7 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 V44 H-48 Z" fill="#7FD0F0"/>`
    + `<ellipse cx="0" cy="8" rx="26" ry="16" fill="none" stroke="#E56A3C" stroke-width="17"/><ellipse cx="0" cy="4" rx="26" ry="16" fill="none" stroke="#FF8A5B" stroke-width="17"/>`
    + `<ellipse cx="0" cy="4" rx="26" ry="16" fill="none" stroke="#FFFFFF" stroke-width="17" stroke-dasharray="11 22"/><path d="M-22 -8 Q-8 -16 8 -14" stroke="#FFFFFF" stroke-opacity=".6" stroke-width="3" fill="none" stroke-linecap="round"/>`
    + `<path d="M-48 24 q8 -7 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 V44 Q0 50 -48 44 Z" fill="#5BC0EB" opacity=".9"/><path d="M-40 34 q4 -3 8 0 M14 36 q4 -3 8 0" stroke="#FFFFFF" stroke-width="2.4" fill="none" stroke-linecap="round"/>`
    + `<circle cx="34" cy="-18" r="5" fill="none" stroke="#7FD0F0" stroke-width="2.4"/><circle cx="40" cy="-30" r="3" fill="none" stroke="#7FD0F0" stroke-width="2"/><circle cx="-36" cy="-14" r="4" fill="none" stroke="#7FD0F0" stroke-width="2.2"/>`,
  fountain: () => ISH(42) + `<path d="M0 -12 Q-6 -50 -30 12" stroke="#5BC0EB" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M0 -12 Q6 -50 30 12" stroke="#5BC0EB" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M0 -12 V-50" stroke="#7FD0F0" stroke-width="6" stroke-linecap="round"/>`
    + `<circle cx="0" cy="-54" r="4" fill="#BFE6FA"/><circle cx="-26" cy="-26" r="2.6" fill="#7FD0F0"/><circle cx="27" cy="-24" r="2.6" fill="#7FD0F0"/><circle cx="-36" cy="4" r="2.4" fill="#7FD0F0"/><circle cx="37" cy="2" r="2.4" fill="#7FD0F0"/>`
    + `<rect x="-5" y="-12" width="10" height="34" rx="3" fill="#B5C6DC"/><ellipse cx="0" cy="-12" rx="13" ry="4" fill="#C9D8EA"/>`
    + `<path d="M-42 18 Q0 54 42 18 Z" fill="#8EA6C6"/><path d="M-42 18 Q0 48 42 18 Z" fill="#A9BDD8"/><ellipse cx="0" cy="18" rx="42" ry="9" fill="#C9D8EA"/><ellipse cx="0" cy="18" rx="35" ry="6" fill="#7FD0F0"/>`
    + `<path d="M-14 17 q3 -2 6 0 M8 19 q3 -2 6 0" stroke="#FFFFFF" stroke-width="2" fill="none" stroke-linecap="round"/><rect x="-32" y="28" width="12" height="3" rx="1.5" fill="#FFFFFF" opacity=".4"/>`,
  bottle: () => ISH(26) + `<rect x="-9" y="-44" width="18" height="16" rx="4" fill="#A8DDF7"/><rect x="-12" y="-54" width="24" height="13" rx="4" fill="#2F7FC4"/><rect x="-12" y="-56" width="24" height="12" rx="4" fill="#3F8FD6"/><rect x="-8" y="-54" width="8" height="2.6" rx="1.3" fill="#FFFFFF" opacity=".4"/>`
    + `<rect x="-20" y="-32" width="40" height="76" rx="14" fill="#A8DDF7"/><rect x="2" y="-32" width="18" height="76" rx="12" fill="#8DCFF0"/><rect x="-16" y="-14" width="32" height="54" rx="10" fill="#7FD0F0" opacity=".55"/>`
    + `<rect x="-20" y="-6" width="40" height="22" fill="#5AAEF0"/><path d="M0 -2 q6 7 0 13 q-6 -6 0 -13 Z" fill="#FFFFFF"/>`
    + `<rect x="-14" y="-28" width="5" height="62" rx="2.5" fill="#FFFFFF" opacity=".65"/>`,
  extinguisher: () => ISH(30) + `<path d="M6 -36 Q-30 -40 -28 -10 Q-27 10 -22 18" stroke="#3A3F52" stroke-width="5" fill="none" stroke-linecap="round"/><rect x="-27" y="16" width="10" height="12" rx="3" fill="#3A3F52"/>`
    + `<rect x="-6" y="-40" width="14" height="12" rx="3" fill="#4A4F63"/><path d="M-6 -42 H22 l6 -7" stroke="#4A4F63" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
    + `<rect x="-16" y="-30" width="34" height="72" rx="15" fill="#B5473A"/><rect x="-18" y="-32" width="32" height="72" rx="15" fill="#E8573A"/>`
    + `<circle cx="-2" cy="-14" r="8" fill="#FFFFFF"/><path d="M-2 -14 l4 -4" stroke="#4CC36E" stroke-width="2.4" stroke-linecap="round"/>`
    + `<rect x="-13" y="2" width="22" height="20" rx="5" fill="#FFFFFF"/><path d="M-2 6 q6 6 1 12 q-7 -1 -6 -6 q1 3 3 2 q-2 -4 2 -8 Z" fill="#FF8A3D"/>`
    + `<rect x="-14" y="-26" width="5" height="56" rx="2.5" fill="#FFFFFF" opacity=".35"/>`,
  horse: () => ISH(36) + `<path d="M0 -50 V46" stroke="#FFC845" stroke-width="6" stroke-linecap="round"/><path d="M0 -50 V46" stroke="#FF9DB0" stroke-width="6" stroke-dasharray="5 7"/><circle cx="0" cy="-52" r="6" fill="#FFB020"/>`
    + `<ellipse cx="6" cy="10" rx="26" ry="15" fill="#E2E8F0"/><ellipse cx="6" cy="7" rx="26" ry="15" fill="#FFFFFF"/>`
    + `<rect x="-14" y="14" width="7" height="22" rx="3.5" fill="#FFFFFF"/><rect x="-3" y="16" width="7" height="18" rx="3.5" fill="#F1F4F8" transform="rotate(20 0 16)"/><rect x="14" y="16" width="7" height="20" rx="3.5" fill="#F1F4F8"/><rect x="24" y="14" width="7" height="22" rx="3.5" fill="#FFFFFF" transform="rotate(-18 27 14)"/>`
    + `<rect x="-14" y="32" width="7" height="5" rx="2" fill="#8C6A4A"/><rect x="14" y="32" width="7" height="5" rx="2" fill="#8C6A4A"/>`
    + `<path d="M-14 4 L-24 -20 L-10 -26 L2 -2 Z" fill="#FFFFFF"/><ellipse cx="-24" cy="-24" rx="14" ry="10" fill="#FFFFFF" transform="rotate(-24 -24 -24)"/><ellipse cx="-34" cy="-18" rx="7" ry="6" fill="#FBE3EC"/><path d="M-20 -32 l2 -10 l5 8 Z" fill="#FFFFFF"/>`
    + `<circle cx="-24" cy="-26" r="2.4" fill="${E}"/><circle cx="-23.3" cy="-26.8" r=".8" fill="#FFFFFF"/><ellipse cx="-29" cy="-20" rx="2.6" ry="1.6" fill="#FF8FA3" opacity=".8"/><circle cx="-36" cy="-19" r="1.1" fill="#C98BA0"/>`
    + `<circle cx="-14" cy="-32" r="5" fill="#FF9DB0"/><circle cx="-9" cy="-23" r="5" fill="#B79CF0"/><circle cx="-4" cy="-13" r="5" fill="#FF9DB0"/><circle cx="1" cy="-5" r="4.5" fill="#B79CF0"/>`
    + `<circle cx="32" cy="4" r="6" fill="#B79CF0"/><circle cx="36" cy="12" r="5" fill="#FF9DB0"/><circle cx="35" cy="20" r="4" fill="#B79CF0"/>`
    + `<rect x="-4" y="-10" width="22" height="11" rx="5" fill="#FF8FA3"/><rect x="0" y="-8" width="12" height="2.4" rx="1.2" fill="#FFFFFF" opacity=".5"/><path d="M0 -50 V-9" stroke="#FFC845" stroke-width="6"/><path d="M0 -50 V-9" stroke="#FF9DB0" stroke-width="6" stroke-dasharray="5 7"/>`,
  sapling: () => ISH(44) + `<path d="M-42 40 Q0 6 42 40 Z" fill="#A86F3A"/><path d="M-42 40 Q0 10 42 40 Q0 30 -42 40 Z" fill="#C98B5A"/><ellipse cx="-16" cy="26" rx="8" ry="2.6" fill="#FFFFFF" opacity=".3"/>`
    + `<path d="M-2 26 Q-4 4 0 -16" stroke="#4FA35E" stroke-width="4.5" fill="none" stroke-linecap="round"/>`
    + `<ellipse cx="-12" cy="-10" rx="11" ry="6" fill="#6FC27A" transform="rotate(-25 -12 -10)"/><ellipse cx="11" cy="-20" rx="12" ry="6.5" fill="#8ED68A" transform="rotate(-35 11 -20)"/><ellipse cx="-2" cy="-30" rx="6" ry="10" fill="#8ED68A"/><ellipse cx="-4" cy="-33" rx="2" ry="4" fill="#FFFFFF" opacity=".5"/>`
    + `<g transform="translate(28 10) rotate(18)"><rect x="-2.5" y="-36" width="5" height="30" rx="2.5" fill="#C98B5A"/><rect x="-7" y="-40" width="14" height="6" rx="3" fill="#FFB020"/><path d="M-9 -8 H9 L6 10 Q0 16 -6 10 Z" fill="#B5C2D3"/><path d="M-6 -6 L-4 8" stroke="#FFFFFF" stroke-opacity=".6" stroke-width="2" stroke-linecap="round"/></g>`
    + `<path d="M-30 -36 q3 5 0 8 q-3 -3 0 -8 Z" fill="#7FD0F0"/><path d="M-22 -44 q3 5 0 8 q-3 -3 0 -8 Z" fill="#7FD0F0"/>`,
  clay: () => ISH(44) + `<rect x="-46" y="22" width="92" height="20" rx="8" fill="#D9BE96"/><rect x="-46" y="19" width="92" height="19" rx="8" fill="#EBD6B4"/>`
    + `<circle cx="-24" cy="6" r="14" fill="#F07A92"/><circle cx="-25" cy="4" r="13.5" fill="#FF8FA3"/><ellipse cx="-30" cy="-2" rx="4" ry="2.4" fill="#FFFFFF" opacity=".5"/><ellipse cx="-20" cy="8" rx="3" ry="2" fill="#E66F86"/>`
    + `<circle cx="2" cy="-2" r="16" fill="#3F8FD6"/><circle cx="1" cy="-4" r="15.5" fill="#5AAEF0"/><ellipse cx="-5" cy="-12" rx="5" ry="2.8" fill="#FFFFFF" opacity=".5"/>` + face(1, -2, 0.62)
    + `<circle cx="26" cy="8" r="12" fill="#E2A62A"/><circle cx="25" cy="6" r="11.5" fill="#FFD84D"/><ellipse cx="21" cy="1" rx="3.4" ry="2" fill="#FFFFFF" opacity=".55"/><ellipse cx="29" cy="9" rx="2.6" ry="1.8" fill="#E2A62A"/>`
    + `<path d="M-34 30 Q-16 22 2 30 T38 28" stroke="#6FC27A" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M-30 28 Q-16 22 -2 27" stroke="#FFFFFF" stroke-opacity=".45" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
  mound: () => ISH(46) + `<path d="M-46 40 Q-30 -8 0 -10 Q30 -8 46 40 Z" fill="#C98F2E"/><path d="M-46 40 Q-30 -8 0 -10 Q12 -9 22 -2 Q-6 6 -18 40 Z" fill="#E0AC4A"/>`
    + [[-20, 10], [-8, 22], [10, 8], [20, 26], [-30, 30], [4, 32], [28, 14]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2" fill="#A8741E" opacity=".7"/>`).join('')
    + `<path d="M-30 20 Q-22 0 -6 -4" stroke="#FFFFFF" stroke-opacity=".35" stroke-width="4" fill="none" stroke-linecap="round"/>`
    + `<g transform="translate(-2 -14) rotate(-14)"><rect x="-2.5" y="-34" width="5" height="28" rx="2.5" fill="#FFC845"/><path d="M-8 -8 H8 L6 8 Q0 13 -6 8 Z" fill="#E8573A"/></g>`
    + `<path d="M28 18 L46 18 L43 42 L31 42 Z" fill="#5AAEF0"/><path d="M28 18 L37 18 L35 42 L31 42 Z" fill="#7FC3F5"/><path d="M28 19 Q37 4 46 19" stroke="#3F8FD6" stroke-width="2.4" fill="none"/><ellipse cx="37" cy="18" rx="9" ry="2.6" fill="#3F8FD6"/>`,
};
// 1단원 낱말 (낱말 · 한 줄 뜻 · 한자 잇는 말 · 그림)
const WORDS1 = {
  日: [['생日', '내가 태어난 날', "日은 '날'이라는 뜻!", '그래서 태어난 날이에요', 'cake'], ['日기', '그날 있었던 일을 적는 글', "日은 '날'이라는 뜻!", '날마다 하루를 적어요', 'diary'], ['日요일', '한 주의 첫날, 쉬는 날', "해님 日이 들어간 요일!", '달력의 일요일이에요', ['cal', 0]]],
  月: [['月요일', '한 주를 시작하는 날', "달님 月이 들어간 요일!", '달력의 월요일이에요', ['cal', 1]], ['정月 대보름', '새해 첫 보름달이 뜨는 날', "月은 '달'이라는 뜻!", '한 해의 첫 달에 뜬 보름달', 'fullmoon'], ['月식', '달이 그림자에 쏙 가려지는 일', "月은 '달'이라는 뜻!", '달님이 숨바꼭질해요', 'eclipse']],
  山: [['등山', '산에 올라가는 것', "山은 '산'이라는 뜻!", '산에 오르는 거예요', 'hike'], ['화山', '뜨거운 불을 뿜는 산', "山은 '산'이라는 뜻!", '불을 뿜는 산이에요', 'volcano'], ['山신령', '옛이야기 속 산을 지키는 할아버지', "山은 '산'이라는 뜻!", '산에 사는 신령님이에요', 'sage']],
  川: [['하川', '흘러가는 냇물과 강', "川은 '내'라는 뜻!", '물이 흐르는 냇물이에요', 'stream'], ['청계川', '서울 가운데를 흐르는 맑은 냇물', "川은 '내'라는 뜻!", '맑은 냇물의 이름이에요', 'citystream'], ['산川', '산과 냇물, 우리 자연', "川은 '내'라는 뜻!", '산과 냇물을 함께 말해요', 'mtstream']],
  水: [['水영', '물에서 헤엄치는 것', "水는 '물'이라는 뜻!", '물에서 헤엄쳐요', 'swimring'], ['분水', '물이 위로 퐁퐁 솟는 것', "水는 '물'이라는 뜻!", '물이 솟아올라요', 'fountain'], ['생水', '깨끗해서 바로 마시는 물', "水는 '물'이라는 뜻!", '마시는 물이에요', 'bottle']],
  火: [['火산', '뜨거운 불을 뿜는 산', "火는 '불'이라는 뜻!", '불을 뿜는 산이에요', 'volcano'], ['소火기', '불을 끄는 빨간 통', "火는 '불'이라는 뜻!", '불을 끄는 도구예요', 'extinguisher'], ['火요일', '월요일 다음 날', "불 火가 들어간 요일!", '달력의 화요일이에요', ['cal', 2]]],
  木: [['木요일', '수요일 다음 날', "나무 木이 들어간 요일!", '달력의 목요일이에요', ['cal', 4]], ['회전木마', '빙글빙글 도는 나무 말', "木은 '나무'라는 뜻!", '나무로 만든 말이에요', 'horse'], ['식木일', '나무를 심는 날', "木은 '나무'라는 뜻!", '나무를 심는 날이에요', 'sapling']],
  土: [['土요일', '주말이 시작되는 날', "흙 土가 들어간 요일!", '달력의 토요일이에요', ['cal', 6]], ['점土', '조물조물 모양을 만드는 흙', "土는 '흙'이라는 뜻!", '모양을 빚는 흙이에요', 'clay'], ['황土', '누런 빛깔의 흙', "土는 '흙'이라는 뜻!", '누런 흙이에요', 'mound']],
};
const HJC = UC[0][1];
const jo = (ch, a, b) => { const e = (HUN[ch] || ' ').slice(-1).charCodeAt(0) - 0xac00; return e >= 0 && e % 28 ? a : b; }; // 1단원 한자 색
const icon = (spec, cx, cy, s) => { const [k, a] = Array.isArray(spec) ? spec : [spec]; return IG(cx, cy, s, ICON[k](a)); };
// 낱말 글자: 배우는 한자만 한자(색·굵게), 나머지는 한글
function wordT(x, y, word, ch, fs, anchor = 'middle', ink = INK) {
  const f = fs <= 30 ? fs * F : fs;
  const parts = word.split(ch);
  const body = parts.map((p, i) => (p ? `<tspan fill="${ink}">${p}</tspan>` : '') + (i < parts.length - 1 ? `<tspan class="hj" fill="${HJC}" font-size="${r(f * 1.06)}">${ch}</tspan>` : '')).join('');
  return `<text x="${r(x)}" y="${r(y)}" text-anchor="${anchor}" font-size="${r(f)}" class="h">${body}</text>`;
}
const TINT = ['#FFEBDD', '#E3F2FF', '#E6F6E0'], TINT_SH = ['#F6D2BA', '#C6E0F7', '#C8E7BE'];
// 작은 빨간 확인 도장
const seenStamp = (cx, cy, R) => `<g transform="rotate(-12 ${r(cx)} ${r(cy)})"><circle cx="${r(cx)}" cy="${r(cy + 2)}" r="${R}" fill="${SEAL_SH}"/><circle cx="${r(cx)}" cy="${r(cy)}" r="${R}" fill="${SEAL}"/><circle cx="${r(cx)}" cy="${r(cy)}" r="${r(R * 0.78)}" fill="none" stroke="#FFFFFF" stroke-opacity=".8" stroke-width="${r(R * 0.08)}"/>`
  + `<path d="M${r(cx - R * 0.4)} ${r(cy)} l${r(R * 0.28)} ${r(R * 0.3)} l${r(R * 0.55)} ${r(-R * 0.58)}" stroke="#FFFFFF" stroke-width="${r(R * 0.2)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;
// 스티커 카드 (state: idle / cur / seen / curseen)
function wordCard(x, y, cw, chh, ch, w, i, state) {
  const cur = state.includes('cur'), seen = state.includes('seen');
  const lift = cur ? -14 : 0, yy = y + lift;
  let g = cur ? '' : '';
  g += `<ellipse cx="${r(x + cw / 2)}" cy="${r(y + chh + 14)}" rx="${r(cw * 0.36)}" ry="7" fill="#2E2A3A" opacity="${cur ? 0.08 : 0.12}"/>`;
  if (cur) g += `<rect x="${r(x - 7)}" y="${r(yy - 7)}" width="${r(cw + 14)}" height="${r(chh + 14)}" rx="34" fill="#FFE58A" class="hglow"/>`;
  g += `<rect x="${r(x)}" y="${r(yy + 7)}" width="${r(cw)}" height="${r(chh)}" rx="28" fill="${cur ? YEL_SH : '#CFE3DA'}"/><rect x="${r(x)}" y="${r(yy)}" width="${r(cw)}" height="${r(chh)}" rx="28" fill="#FFFFFF"/>`;
  if (cur) g += `<rect x="${r(x)}" y="${r(yy)}" width="${r(cw)}" height="${r(chh)}" rx="28" fill="none" stroke="#FFC845" stroke-width="6"/>`;
  // 스티커 바느질선 + 그림 칸
  g += `<rect x="${r(x + 7)}" y="${r(yy + 7)}" width="${r(cw - 14)}" height="${r(chh - 14)}" rx="22" fill="none" stroke="${TINT_SH[i]}" stroke-width="2.4" stroke-dasharray="7 6"/>`;
  const ih = chh * 0.62;
  g += `<rect x="${r(x + 14)}" y="${r(yy + 14)}" width="${r(cw - 28)}" height="${r(ih)}" rx="20" fill="${TINT[i]}"/><rect x="${r(x + 26)}" y="${r(yy + 20)}" width="${r(cw * 0.36)}" height="6" rx="3" fill="#FFFFFF" opacity=".7"/>`;
  g += icon(w[4], x + cw / 2, yy + 14 + ih / 2 + 2, Math.min(cw - 40, ih - 14) / 104);
  const long = w[0].length > 4;
  g += wordT(x + cw / 2, yy + 14 + ih + (chh - 14 - ih) / 2 + 12, w[0], ch, long ? 25 : 30);
  if (seen) g += seenStamp(x + cw - 14, yy + 18, 19);
  if (cur) g += sparkle(x + cw + 6, yy - 6, 1.3) + sparkle(x - 8, yy + 40, 0.9, '#FFD84D', 0.5) + sparkle(x + cw - 30, yy + chh + 4, 0.7, '#FF9DB0', 0.9);
  return g;
}
const lockIcon = (cx, cy, s) => `<path d="M${r(cx - 6 * s)} ${r(cy - 2 * s)} v${r(-5 * s)} a${r(6 * s)} ${r(6 * s)} 0 0 1 ${r(12 * s)} 0 v${r(5 * s)}" stroke="#FFFFFF" stroke-width="${r(2.6 * s)}" fill="none"/><rect x="${r(cx - 9 * s)}" y="${r(cy - 3 * s)}" width="${r(18 * s)}" height="${r(14 * s)}" rx="${r(3.5 * s)}" fill="#FFFFFF"/>`;
// 낱말 친구 화면 (cur: 지금 누른 카드, seen: 본 카드들)
function wordsScreen(P, ch, cur, seen) {
  const list = WORDS1[ch], all = seen.length === 3;
  STEPS_USE = ['변신', '이름', '낱말', '찾기', '쓰기'];
  const out = problem(P, {
    title: `자연 그림 글자 · ${ch}`, kind: 'pond', step: 2,
    q: `|${ch}|${jo(ch, '이', '가')} 숨어 있는 낱말 친구들이야! 3장 모두 눌러 봐!`, hl: HJC,
    left: (w) => {
      let s = `<rect x="14" y="14" width="${r(w - 28)}" height="447" rx="22" fill="#F2FAF6"/>`;
      s += pad(w / 2, 418, Math.min(190, w * 0.3), '#C9EDC6', '#AEDCAA');
      const cw = Math.min(176, (w - 90) / 3), chh = cw * 1.42, gap = (w - 3 * cw) / 4, y = 58;
      list.forEach((wd, i) => { const st = (i === cur ? 'cur' : '') + (seen.includes(i) ? 'seen' : ''); s += wordCard(gap + i * (cw + gap), y, cw, chh, ch, wd, i, st || 'idle'); });
      // 진행: 본 낱말 n / 3
      const py = y + chh + 52;
      for (let i = 0; i < 3; i++) { const cx = w / 2 - 20 - (3 - i) * 40 * F; s += seen.includes(i) ? seenStamp(cx, py, 14 * F) : `<circle cx="${cx}" cy="${py}" r="${14 * F}" fill="none" stroke="#B9D3C7" stroke-width="3" stroke-dasharray="5 4"/>`; }
      s += T(w / 2 + 6, py + 9, `본 낱말 ${seen.length} / 3`, 24, all ? MEAN : SUB, 'start');
      return s;
    },
    right: (w) => {
      let s = '';
      if (cur < 0) {
        s += `<rect x="30" y="28" width="${r(w - 60)}" height="250" rx="24" fill="#F2FAF6" stroke="#CFE3DA" stroke-width="3" stroke-dasharray="10 8"/>`;
        s += hjCard(w / 2, 118, 104, ch, HJC, { sh: '#F2C7B0' }) + sparkle(w / 2 + 70, 72, 1.1) + sparkle(w / 2 - 74, 96, 0.8, '#FFD84D', 0.6);
        s += T(w / 2, 222, '낱말을 눌러 봐!', 30, '#2F6F7E') + T(w / 2, 258, '뜻이 여기 나와요', 22, SUB);
        const bw2 = Math.min(w - 170, 290 * F), bx2 = 124 + (F - 1) * 40; s += pento(30, 300, 70 * Math.min(F, 1.2), 'hbob') + `<path d="M${r(bx2 + 2)} 336 L${r(bx2 - 16)} 352 L${r(bx2 + 4)} 360 Z" fill="#E3F5EE"/><rect x="${r(bx2)}" y="318" width="${r(bw2)}" height="${r(62 * F)}" rx="${r(31 * F)}" fill="#E3F5EE"/>` + `<text x="${r(bx2 + bw2 / 2)}" y="${r(318 + 31 * F + 8 * F)}" text-anchor="middle" font-size="${r(22 * F)}" class="h" fill="${INK}"><tspan class="hj" fill="${HJC}">${ch}</tspan> 친구 찾으러 가자!</text>`;
      } else {
        const wd = list[cur];
        s += `<rect x="30" y="28" width="${r(w - 60)}" height="250" rx="24" fill="${TINT[cur]}"/><rect x="50" y="40" width="${r((w - 60) * 0.4)}" height="8" rx="4" fill="#FFFFFF" opacity=".6"/>`;
        s += `<circle cx="${r(30 + (w - 60) * 0.25)}" cy="140" r="86" fill="#FFFFFF" opacity=".7"/>` + icon(wd[4], 30 + (w - 60) * 0.25, 140, 1.45);
        s += wordT(30 + (w - 60) * 0.68, 150, wd[0], ch, wd[0].length > 4 ? 46 : 60);
        s += `<rect x="50" y="214" width="${r(w - 100)}" height="48" rx="24" fill="#FFFFFF"/>` + T(w / 2, 247, wd[1], 24, INK);
        // 한자 잇는 말
        s += `<rect x="30" y="292" width="${r(w - 60)}" height="88" rx="22" fill="#FFF6D6"/>` + hjCard(84, 336, 64, ch, HJC, { sh: '#F2C7B0' });
        const lead = wd[2].split(ch);
        s += `<text x="130" y="${330 + (F - 1) * -6}" font-size="${r(24 * F)}" class="h">${lead.map((p, i) => `<tspan fill="#A86F3A">${p}</tspan>` + (i < lead.length - 1 ? `<tspan class="hj" fill="${HJC}">${ch}</tspan>` : '')).join('')}</text>` + T(130, 366 + (F - 1) * 8, wd[3], 22, INK, 'start');
      }
      // 아래: 다음 (3장 다 봐야 열림)
      const bw = 200, bx = w - 30 - bw, by = 398;
      if (all) s += `<g class="hpop">${bigBtn(bx, by, bw, 60, GREEN, GREEN_SH, '다음')}</g>` + sparkle(bx + bw + 6, by - 4, 1.1) + sparkle(bx - 10, by + 10, 0.8, '#FFD84D', 0.6)
        + T(bx - 24, by + 40, '3장 다 봤어! 최고!', 24, MEAN, 'end');
      else s += pill(bx, by, bw, 60, '#C9D6D0', '#AFC0B8', lockIcon(bx + 56, by + 30, 1.3) + T(bx + bw / 2 + 18, by + 40, '다음', 26, '#FFFFFF'))
        + T(bx - 24, by + 40, `${3 - seen.length}장 더 눌러 봐!`, 22, SUB, 'end');
      return s;
    },
  });
  STEPS_USE = null;
  return out;
}
// 1단원 낱말 그림 모음 (패드만)
function wordsIcons() {
  const W = 1180, H = 820;
  let g = `<rect width="${W}" height="${H}" fill="#F2FAF6"/>` + T(40, 58, '③ 낱말 친구 · 1단원 그림 24개', 34, '#2F6F7E', 'start') + T(40, 92, '배우는 한자만 한자로, 나머지는 한글 · 그림은 모두 새로 그림', 20, SUB, 'start');
  const keys = Object.keys(WORDS1), cw = (W - 40) / 8;
  keys.forEach((ch, c) => {
    const cx = 20 + cw * c + cw / 2;
    g += `<rect x="${r(cx - cw / 2 + 5)}" y="112" width="${r(cw - 10)}" height="690" rx="22" fill="#FFFFFF"/>`;
    g += hjCard(cx, 160, 62, ch, HJC, { sh: '#F2C7B0' }) + T(cx, 218, HUN[ch], 22, INK);
    WORDS1[ch].forEach((wd, i) => {
      const y = 240 + i * 186;
      g += `<rect x="${r(cx - cw / 2 + 14)}" y="${y}" width="${r(cw - 28)}" height="104" rx="18" fill="${TINT[i]}"/>` + icon(wd[4], cx, y + 53, 0.88);
      g += wordT(cx, y + 132, wd[0], ch, wd[0].length > 4 ? 18 : 22);
      const ws = wd[1].split(' '), l1 = []; let k = 0; while (k < ws.length && (l1.join(' ') + ' ' + ws[k]).trim().length <= 10) l1.push(ws[k++]); [l1.join(' '), ws.slice(k).join(' ')].forEach((t, j) => { if (t) g += T(cx, y + 152 + j * 15, t, 12.5, SUB); });
    });
  });
  return g;
}

// ---------- 만들기 ----------
const SCR = [
  ['HanjaPond', '한자 마을 · 한자 연못 입구 (단원 고르기)', pondEntry],
  ['HanjaShop', '한자 마을 · 만두 가게 입구 (낱말·합체 고르기)', shopEntry],
  ['HanjaMorph', '한자 연못 · ① 변신 (해 → 日)', morph],
  ['HanjaName', '한자 연못 · ② 이름 (날 일 노래)', nameScreen],
  ['HanjaFind', '한자 연못 · ③ 찾기 (그림 속 숨은 日)', findScreen],
  ['HanjaWrite', '한자 연못 · ④ 쓰기 (日 필순)', writeScreen],
  ['HanjaWord', '만두 가게 · ⑤ 낱말 (日이 숨은 낱말)', wordScreen],
  ['HanjaMerge', '만두 가게 · 한자 합체 (木 + 木)', mergeScreen],
  ['HanjaNumber', '한자 연못 · 2단원 숫자 한자 (三)', numberScreen],
  ['HanjaWeek', '한자 연못 · 5단원 요일 한자 (화요일)', weekScreen],
  ['HanjaReview', '한자 연못 · 다음 날 복습', reviewScreen],
  ['HanjaRewardStamp', '보상 · 한자 도장 쾅!', stampClear],
  ['HanjaStampBook', '보상 · 내 한자 도장첩', stampBook],
  ['HanjaWords', '한자 연못 · ③ 낱말 친구 (처음: 낱말을 눌러 봐)', (P) => wordsScreen(P, '日', -1, [])],
  ['HanjaWordsTap', '한자 연못 · ③ 낱말 친구 (생日을 누름 · 다음 잠김)', (P) => wordsScreen(P, '日', 0, [0])],
  ['HanjaWordsDone', '한자 연못 · ③ 낱말 친구 (3장 다 봄 · 다음 열림)', (P) => wordsScreen(P, '日', 2, [0, 1, 2])],
];
const only = process.argv[2];
for (const [n, t, f] of SCR) {
  if (only && !n.includes(only)) continue;
  board(n, t, 1180, 820, f(true));
  board('Phone' + n, t + ' (휴대폰)', 844, 390, f(false));
}
if (!only || 'HanjaWordsIcons'.includes(only) || only === 'HanjaWords') board('HanjaWordsIcons', '한자 연못 · ③ 낱말 친구 그림 모음 (1단원 24개)', 1180, 820, wordsIcons());
module.exports = { SCR };
