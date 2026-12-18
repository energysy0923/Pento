// @ts-nocheck
// Ported from design/generators/toast.js (bread friends: slice, loaf…).
// 식빵 drawings (참고/식빵.png 느낌: 3/4 시점 통식빵, 두께 있는 조각, 눕혀 쌓은 조각). origin = bottom centre.
const INK = '#1F2A44';
const S = (w = 3.5) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const CRUST = '#E39239', CRUST_D = '#C9732A', CRUMB = '#FFF1D2', PORE = '#EBCF9C';
// slice silhouette: straight sides, puffy top (≈100 wide, 100 tall)
const SL = 'M-40 0 V-50 C-56 -54 -58 -84 -36 -90 C-22 -102 22 -102 36 -90 C58 -84 56 -54 40 -50 V0 Z';
const SLI = 'M-32 -8 V-55 C-45 -58 -47 -79 -30 -83 C-18 -93 18 -93 30 -83 C47 -79 45 -58 32 -55 V-8 Z';
const pores = (pts) => pts.map(([x, y, rx]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * 0.7}" fill="${PORE}"/>`).join('');
const P1 = pores([[-16, -64, 2.6], [14, -72, 2.2], [18, -38, 2.6], [-12, -30, 2.2]]);
const sh = (d, dx, dy) => d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (m, x, y) => (+x + dx) + " " + (+y + dy));
// standing slice: back outline peeks out behind (thickness), clean single outlines
const GR = '<defs><linearGradient id="tcr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F2AC55"/><stop offset="1" stop-color="#D47F2F"/></linearGradient><linearGradient id="tcs" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#C46E27"/><stop offset="1" stop-color="#A95A1E"/></linearGradient></defs>';
const crumb = (o = {}) => '<path d="' + SLI + '" fill="#F2D6A2"/><path d="' + SLI + '" transform="translate(-2.5 -3) scale(.95)" fill="' + (o.crumb || CRUMB) + '"/>';
import * as T2 from './toast2';
// cute face on every cut face (eyes with shine, smile, blush)
const FACE = `<g class="tbeye"><circle cx="-12" cy="-50" r="4.2" fill="${INK}"/><circle cx="-10.8" cy="-51.6" r="1.5" fill="#fff"/><circle cx="12" cy="-50" r="4.2" fill="${INK}"/><circle cx="13.2" cy="-51.6" r="1.5" fill="#fff"/></g><path d="M-5 -41 Q0 -35.5 5 -41" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/><ellipse cx="-21" cy="-40" rx="5" ry="3" fill="#FF8FA3" opacity=".85"/><ellipse cx="21" cy="-40" rx="5" ry="3" fill="#FF8FA3" opacity=".85"/>`;
let TBN = 0; const dl = () => 'animation-delay: -' + ((TBN++ * 0.53) % 2.4).toFixed(2) + 's';
const wob = (g) => '<g class="tb" style="' + dl() + '">' + g + '</g>';
// glossy slice (2026-12-18): no outline, flat colours + shine (no gradient ids, so it is safe anywhere)
const GFACE = '<g class="tbeye"><circle cx="-13" cy="-50" r="5.5" fill="#3B2A1E"/><circle cx="13" cy="-50" r="5.5" fill="#3B2A1E"/><circle cx="-11.3" cy="-52" r="2" fill="#FFFFFF"/><circle cx="14.7" cy="-52" r="2" fill="#FFFFFF"/></g><path d="M-6 -40 Q0 -34 6 -40" stroke="#3B2A1E" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="-22" cy="-40" rx="6" ry="3.6" fill="#FF8FA3" opacity=".7"/><ellipse cx="22" cy="-40" rx="6" ry="3.6" fill="#FF8FA3" opacity=".7"/>';
const gslice = (x, y, s, inner = '', o = {}) => '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><ellipse cx="0" cy="3" rx="46" ry="6" fill="#A0622A" opacity=".18"/><path d="' + SL + '" fill="#E99A45"/><path d="M40 -50 C56 -54 58 -84 36 -90 C40 -80 44 -64 32 -55 V-8 H40 Z" fill="#D9822F"/><path d="' + SLI + '" fill="' + (o.crumb || '#FFF5DC') + '"/><path d="M-32 -30 V-8 H32 V-30 Z" fill="#FBE6B8" opacity=".6"/><path d="M-44 -70 C-46 -82 -36 -90 -26 -93" stroke="#FFFFFF" stroke-opacity=".7" stroke-width="5" fill="none" stroke-linecap="round"/>' + (inner ? '' : '<ellipse cx="18" cy="-74" rx="3" ry="2" fill="#F0CC8A"/><ellipse cx="-17" cy="-24" rx="3" ry="2" fill="#F0CC8A"/>') + (inner || GFACE) + '</g>';
const slice = (x, y, s, inner = '', o = {}) => wob(gslice(x, y, s, inner, o)), lying = (x, y, s) => T2.lying(x, y, s, 14), loaf = (x, y, s, n = 3) => '<g class="tbl">' + T2.loaf(x, y, s, n, FACE) + '</g>';
// knife cutting down, tip at (x, y)
const knife = (x, y, s = 1, rot = -14) => `<g class="tbkn"><g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><g class="tbk"><path d="M0 0 C-3 -20 -4 -50 -2 -72 H14 V-12 C14 -6 8 -1 0 0 Z" fill="#E4EAF0" stroke="#2A1F1A" stroke-width="4" stroke-linejoin="round"/><path d="M2 -10 C1 -30 1 -50 2 -66" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round"/><rect x="-6" y="-80" width="24" height="9" rx="3" fill="#B9C3CE" stroke="#2A1F1A" stroke-width="3.5"/><rect x="-3" y="-118" width="18" height="40" rx="8" fill="#FF8FA3" stroke="#2A1F1A" stroke-width="4"/><circle cx="6" cy="-106" r="2.6" fill="#FFFFFF"/><circle cx="6" cy="-92" r="2.6" fill="#FFFFFF"/></g></g></g>`;

const jam = (d, c) => `<path d="${d}" stroke="${INK}" stroke-width="15" stroke-linecap="round" fill="none"/><path d="${d}" stroke="${c}" stroke-width="9.5" stroke-linecap="round" fill="none"/>`;

const badge = (sym, c) => '<circle cx="0" cy="-36" r="15" fill="#fff" stroke="' + INK + '" stroke-width="3.5"/>' + (sym === '+' ? '<path d="M0 -44 V-28 M-8 -36 H8" stroke="' + c + '" stroke-width="5" stroke-linecap="round"/>' : '<path d="M-8 -36 H8" stroke="' + c + '" stroke-width="5" stroke-linecap="round"/>');
const SLD = 'M-40 0 V-50 C-56 -54 -58 -84 -36 -90 C-22 -102 22 -102 36 -90 C58 -84 56 -54 40 -50 V0 Z';
const bitten = (id, x, y, sc) => '<g transform="translate(' + x + ' ' + y + ') scale(' + sc + ')"><defs><mask id="' + id + 'm" maskUnits="userSpaceOnUse" x="-90" y="-140" width="200" height="160"><rect x="-90" y="-140" width="200" height="160" fill="#fff"/><circle cx="-30" cy="-92" r="20" fill="#000"/><circle cx="-52" cy="-68" r="18" fill="#000"/></mask><clipPath id="' + id + 'c"><path d="' + SLD + '"/></clipPath></defs><g mask="url(#' + id + 'm)">' + slice(0, 0, 1) + '<g clip-path="url(#' + id + 'c)" fill="none" stroke="' + OL2 + '" stroke-width="8.4"><circle cx="-30" cy="-92" r="20"/><circle cx="-52" cy="-68" r="18"/></g></g></g>';
const OL2 = '#2A1F1A';
const mk2 = (sym, x, c) => '<g class="tbm" style="animation-delay: -' + ((x + 100) % 50) / 100 + 's"><circle cx="' + x + '" cy="-22" r="11" fill="#fff" stroke="' + INK + '" stroke-width="3"/>' + (sym === '+' ? '<path d="M' + x + ' -27.5 V-16.5 M' + (x - 5.5) + ' -22 H' + (x + 5.5) + '" stroke="' + c + '" stroke-width="3.6" stroke-linecap="round"/>' : sym === 'x' ? '<path d="M' + (x - 4.5) + ' -26.5 L' + (x + 4.5) + ' -17.5 M' + (x + 4.5) + ' -26.5 L' + (x - 4.5) + ' -17.5" stroke="' + c + '" stroke-width="3.6" stroke-linecap="round"/>' : sym === '-' ? '<path d="M' + (x - 5.5) + ' -22 H' + (x + 5.5) + '" stroke="' + c + '" stroke-width="3.6" stroke-linecap="round"/>' : '<path d="M' + (x - 5.5) + ' -25 H' + (x + 5.5) + ' M' + (x - 5.5) + ' -19 H' + (x + 5.5) + '" stroke="' + INK + '" stroke-width="3.2" stroke-linecap="round"/>') + '</g>';
const SS = 0.44; const up = (g) => '<g transform="translate(0 -54)">' + g + '</g>';
// 빵 + 빵 = 빵 빵
const addEq = () => up(slice(-44, 0, SS) + slice(46, 0, SS) + mk2('+', 2, '#FF5D73')) + slice(6, 0, SS) + slice(36, 0, SS) + mk2('=', -36, '');
// 빵 빵 − 빵 = 빵
// 빵 빵 × 빵 빵 = 빵 ×4
const MS = 0.4;
const mulEq = () => up(slice(-64, 0, MS) + slice(-40, 0, MS) + slice(40, 0, MS) + slice(64, 0, MS) + mk2('x', 0, '#9B6BFF')) + [-26, 0, 26, 52].map((xx) => slice(xx, 0, MS)).join('') + mk2('=', -58, '');
const subEq = () => up(slice(-58, 0, SS) + slice(-30, 0, SS) + slice(52, 0, SS) + mk2('-', 14, '#5B8DEF')) + slice(18, 0, SS) + mk2('=', -32, '');
const ART = [
  // 수 세기: three same-size slices standing in a row
  () => slice(-48, 0, 0.6) + slice(0, 0, 0.6) + slice(48, 0, 0.6),
  // 순서: three standing slices getting bigger
  () => slice(-50, 0, 0.5) + slice(-12, 0, 0.7) + slice(38, 0, 0.92),
  // 가르기·모으기: a loaf with one slice cut off and pulled forward
  () => loaf(-16, -4, 0.72, 2) + knife(-38, -34, 0.78, 22) + slice(-56, 8, 0.68),
  // 덧셈: 빵 + 빵
  () => addEq(),
  // 뺄셈: 빵 − 한 입 먹은 빵
  () => subEq(),
  // 곱셈: 빵 2 × 빵 2 = 빵 4
  () => mulEq(),
];

const VARIANTS = [
  ['A', '조각 식빵', '두께 있는 조각 + 속 구멍', () => slice(0, 0, 1.45)],
  ['B', '통식빵', '3/4 시점 · 봉긋한 윗면', () => loaf(-36, 0, 1.15)],
  ['C', '조각 세 개', '수 세기용', () => slice(-62, 0, 0.82) + slice(0, 0, 0.82) + slice(62, 0, 0.82)],
  ['D', '통식빵 + 조각 + 칼', '가르기용', () => loaf(-6, -4, 1.02, 2) + knife(-42, -46, 1.08, 22) + slice(-62, 8, 0.92)],
      ['E', '빵 + 빵 = 빵 빵 / 빵 빵 − 빵 = 빵', '덧셈·뺄셈용', () => '<g transform="translate(-86 -10) scale(.95)">' + addEq() + '</g><g transform="translate(96 -10) scale(.95)">' + subEq() + '</g><path d="M4 -130 V-6" stroke="#E5D9C4" stroke-width="2" stroke-dasharray="5 5"/>'],
  ['F', '얼굴 식빵', '캐릭터로 쓸 때', () => slice(0, 0, 1.4, `<circle cx="-12" cy="-52" r="3.8" fill="${INK}"/><circle cx="-11" cy="-53.4" r="1.3" fill="#fff"/><circle cx="12" cy="-52" r="3.8" fill="${INK}"/><circle cx="13" cy="-53.4" r="1.3" fill="#fff"/><path d="M-4 -44 Q0 -39 4 -44" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="-20" cy="-43" rx="4.5" ry="2.6" fill="#FF8FA3"/><ellipse cx="20" cy="-43" rx="4.5" ry="2.6" fill="#FF8FA3"/>`, { pores: false })],
];

export { SL, slice, lying, loaf, ART, VARIANTS, CRUST, CRUMB };

export const CSS = '.tb{animation:tbhop 2.4s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}@keyframes tbhop{0%,55%,100%{transform:translateY(0) scale(1,1)}62%{transform:translateY(0) scale(1.06,.92)}72%{transform:translateY(-7%) scale(.96,1.05)}82%{transform:translateY(0) scale(1.03,.97)}90%{transform:translateY(0) scale(1,1)}}.tbl{animation:tbsway 3.2s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}@keyframes tbsway{0%,100%{transform:rotate(0)}30%{transform:rotate(-1.6deg)}70%{transform:rotate(1.6deg)}}.tbeye{animation:tbblink 3.6s infinite;transform-box:fill-box;transform-origin:50% 50%}@keyframes tbblink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}.tbk{animation:tbsaw 1.1s ease-in-out infinite}@keyframes tbsaw{0%,100%{transform:translate(0,0)}50%{transform:translate(3px,-9px)}}@media (prefers-reduced-motion: reduce){.tb,.tbl,.tbeye,.tbk{animation:none}}';
