// @ts-nocheck
// 한자 마을 그림 (SVG 문자열). design/generators/hanja.js의 그리기 함수를 그대로 옮기고, 누르는 자리(hit)를 함께 모은다.
import { CHARS } from '../chars';

// ---- 누르는 자리: 그림을 그리는 동안 hit(id, x, y, w, h)로 모은다 (패널 안이면 패널 좌표 → 화면 좌표)
let PX = { x: 0, y: 0, s: 1 };
let HITS = {};
export function hit(id, x, y, w, h) { HITS[id] = [PX.x + x * PX.s, PX.y + y * PX.s, w * PX.s, h * PX.s]; }
/** 그림 함수를 부르고 그림과 누르는 자리를 같이 돌려준다 */
export function inPX(x, y, s, fn) { const o = PX; PX = { x: o.x + x * o.s, y: o.y + y * o.s, s: o.s * s }; const out = fn(); PX = o; return out; }
export function draw(fn) { HITS = {}; PX = { x: 0, y: 0, s: 1 }; const svg = fn(); return { svg, hits: HITS }; }

const E = '#2E2A3A', INK = '#2B3560', SUB = '#6F7F99';
const r = (n) => Math.round(n * 10) / 10;

// 한자 마을 지도와 같은 색
const TEAL = '#3FA796', TEAL_SH = '#2F8A7B', RED = '#E8573A', RED_SH = '#B5473A', LEAF = '#8ED68A', LEAF_SH = '#6FC27A';
const POND = '#7FD0F0', POND_SH = '#5BC0EB', YEL = '#FFC845', YEL_SH = '#E2A62A', GREEN = '#4CC36E', GREEN_SH = '#34A055';
const MEAN = '#2FA866', SOUND = '#FF7A2E', CREAM = '#FFF4E2', CREAM_SH = '#EBD6B4', SEAL = '#D9443A', SEAL_SH = '#A8322B';
// 단원 색 (1 자연, 2 숫자, 3 몸, 4 크기, 5 요일, 6 합체)
const UC = [['#FF8A5B', '#E56A3C'], ['#5AAEF0', '#3F8FD6'], ['#FF8FA3', '#E66F86'], ['#B79CF0', '#987CD8'], ['#4CC3A0', '#2FA582'], ['#FFB020', '#DE9206']];

// 휴대폰 패널 안에서는 작은 글자를 키운다 (panel()이 F를 정함)
let F = 1;
const T = (x, y, s, fs, fill = INK, anchor = 'middle', extra = '') => `<text x="${r(x)}" y="${r(y)}" text-anchor="${anchor}" font-size="${r(fs <= 30 ? fs * F : fs)}" fill="${fill}" class="h" ${extra}>${String(s).replace(/([\u4e00-\u9fff]+)/g, '<tspan class="hj">$1</tspan>')}</text>`;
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
  hit('close', cx - R - 8, cy - R - 8, R * 2 + 16, R * 2 + 16);
  return `<circle cx="${cx}" cy="${cy + 4}" r="${R}" fill="#CFE3DA"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="#FFFFFF"/><path d="M${r(cx + R * 0.12)} ${r(cy - R * 0.32)} L${r(cx - R * 0.2)} ${cy} L${r(cx + R * 0.12)} ${r(cy + R * 0.32)}" stroke="${TEAL_SH}" stroke-width="${r(R * 0.16)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
}
function pento(x, y, w, mood = '') {
  const h = w * 170 / 120;
  return `<g class="wrc ${mood}"><ellipse cx="${r(x + w / 2)}" cy="${r(y + h - 2)}" rx="${r(w * 0.34)}" ry="${r(w * 0.06)}" fill="#2E2A3A" opacity=".12"/><svg x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${r(h)}" viewBox="0 0 120 170" overflow="visible"><g class="body">${CHARS.pento.inner}</g></svg></g>`;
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
  F = s < 0.8 ? 1.35 : 1; const old = PX; PX = { x, y, s }; const inner = fn(vw, VH); PX = old; F = 1;
  return card(x, y, W, H, fill, Math.round(28 * Math.max(0.6, s)), sh) + `<g transform="translate(${x} ${y}) scale(${r(s * 1000) / 1000})">${inner}</g>`;
}
const STEPS = ['변신', '이름', '낱말', '찾기', '쓰기']; // ③ 낱말 친구 (2026-12-22)
// 위쪽 막대: 닫기 + 제목 알약 + (연못) 5단계 / (가게) 진행 만두
function topBar(P, title, kind, step = 0, color = TEAL, colorSh = TEAL_SH, total = 5) {
  let g = '';
  if (P) {
    g += closeBtn(58, 104, 30);
    const w = 70 + title.length * 26;
    g += pill(104, 72, w, 62, color, colorSh, T(104 + w / 2, 115, title, 30, '#FFFFFF'));
    if (kind === 'pond') STEPS.forEach((s, i) => {
      const x = 560 + i * 112, on = i === step, done = i < step;
      g += `${pad(x + 22, 108, 30, on ? '#FFD84D' : done ? LEAF : '#D8EEE4', on ? YEL_SH : done ? LEAF_SH : '#C2DED1')}` + T(x + 22, 115, done ? '✓' : String(i + 1), 22, on ? '#7A4E00' : done ? '#FFFFFF' : '#8FB3A4') + T(x + 74, 116, s, 22, on ? INK : '#7E978C');
    });
    else if (kind === 'shop') { for (let i = 0; i < total; i++) g += i <= step ? dumpling(760 + i * 70, 124, 52) : `<ellipse cx="${760 + i * 70}" cy="110" rx="24" ry="14" fill="none" stroke="#E3C9A3" stroke-width="3" stroke-dasharray="6 5"/>`; g += T(1120, 116, `${step + 1} / ${total}`, 24, '#A86F3A'); }
    else if (kind) g += T(1120, 116, kind, 24, SUB, 'end');
  } else {
    g += closeBtn(34, 42, 20);
    const w = 44 + title.length * 17;
    g += pill(62, 22, w, 42, color, colorSh, T(62 + w / 2, 51, title, 20, '#FFFFFF'));
    if (kind === 'pond') STEPS.forEach((s, i) => {
      const x = 400 + i * 84, on = i === step, done = i < step;
      g += pad(x + 14, 44, 17, on ? '#FFD84D' : done ? LEAF : '#D8EEE4', on ? YEL_SH : done ? LEAF_SH : '#C2DED1') + T(x + 14, 49, done ? '✓' : String(i + 1), 14, on ? '#7A4E00' : done ? '#FFFFFF' : '#8FB3A4') + T(x + 46, 50, s, 15, on ? INK : '#7E978C');
    });
    else if (kind === 'shop') { for (let i = 0; i < total; i++) g += i <= step ? dumpling(560 + i * 42, 56, 32) : `<ellipse cx="${560 + i * 42}" cy="48" rx="15" ry="9" fill="none" stroke="#E3C9A3" stroke-width="2" stroke-dasharray="4 3"/>`; g += T(808, 52, `${step + 1}/${total}`, 16, '#A86F3A', 'end'); }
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
  g += topBar(P, o.title, o.kind, o.step, o.color, o.colorSh, o.total || 5);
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
    hit('c' + i, cx - s / 2, y, s, s);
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


export { E, INK, SUB, r, TEAL, TEAL_SH, RED, RED_SH, LEAF, LEAF_SH, POND, POND_SH, YEL, YEL_SH, GREEN, GREEN_SH, MEAN, SOUND, CREAM, CREAM_SH, SEAL, SEAL_SH, UC, T, HJ, card, pill, closeBtn, pento, bubble, sparkle, face, hjCard, pad, lotus, dumpling, steamer, steam, seal, stampTool, sunArt, sunGlyph, moonArt, cake, milk, tree, waves, lantern, kite, flag, frog, cloud, check, speaker, note, bgPond, bgShop, panel, topBar, question, problem, helper, choices, bigBtn, playTri, hunEum };
export const setF = (v) => { F = v; };
export const getF = () => F;
