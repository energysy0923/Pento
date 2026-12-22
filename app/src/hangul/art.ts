// @ts-nocheck
// 한글 마을 그림 (SVG 문자열). design/generators/hangul.js의 그리기를 그대로 옮기고, 누르는 자리(hit)를 함께 모은다.
// 참고 사진(한글참고/)의 그림·캐릭터·배치는 쓰지 않는다. 낱말 그림은 모두 새로 그림.
import { CHARS } from '../chars';
import { hit, inPX } from '../hanja/base';
import { at, startOf } from '../writing/digits';
import { CONS, CONS_LIST, GANADA, PIC, TABS, consAt } from './data';

export { draw } from '../hanja/base';
export const WH = (P) => (P ? [1180, 820] : [844, 390]);

const E = '#2E2A3A', INK = '#2B3560', SUB = '#6F7F99';
const r = (n) => Math.round(n * 10) / 10;
const CORAL = '#FF8A6B', CORAL_SH = '#E5654A', PERS = '#FF8A3C', PERS_SH = '#E06A1E';
const LEAF = '#8ED68A', LEAF_SH = '#6FC27A', SOIL = '#C98B5A', SOIL_LT = '#E3A874';
const YEL = '#FFC845', YEL_SH = '#E2A62A', GREEN = '#4CC36E', GREEN_SH = '#34A055';
const POST = '#E8573A', POST_SH = '#B5473A';
const NAME = '#2FA866', NAME_SH = '#1F8A50', SOUND = '#FF7A2E', SOUND_SH = '#D95E16';
const CONSC = '#E8573A', VOW = '#3F8FD6', SYL = '#8A5BD6';

let F = 1;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const T = (x, y, s, fs, fill = INK, anchor = 'middle', extra = '') => `<text x="${r(x)}" y="${r(y)}" text-anchor="${anchor}" font-size="${r(fs <= 30 ? fs * F : fs)}" fill="${fill}" class="h" ${extra}>${esc(s)}</text>`;
const BIG = (x, y, s, fs, fill = INK) => `<text x="${r(x)}" y="${r(y)}" text-anchor="middle" font-size="${r(fs)}" fill="${fill}" class="h">${esc(s)}</text>`;
function card(x, y, w, h, fill = '#FFFFFF', rad = 28, sh = '#EBCFB4') {
  return `<rect x="${r(x)}" y="${r(y + 6)}" width="${r(w)}" height="${r(h)}" rx="${rad}" fill="${sh}" opacity=".6"/><rect x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${r(h)}" rx="${rad}" fill="${fill}"/>`;
}
function pill(x, y, w, h, c, sh, inner) {
  return `<rect x="${r(x)}" y="${r(y + 5)}" width="${r(w)}" height="${r(h)}" rx="${r(h / 2)}" fill="${sh}"/><rect x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${r(h)}" rx="${r(h / 2)}" fill="${c}"/><rect x="${r(x + h * 0.3)}" y="${r(y + h * 0.12)}" width="${r(w - h * 0.6)}" height="${r(h * 0.2)}" rx="${r(h * 0.1)}" fill="#FFFFFF" opacity=".3"/>${inner}`;
}
function closeBtn(cx, cy, R) {
  hit('close', cx - R - 10, cy - R - 10, R * 2 + 20, R * 2 + 20);
  return `<circle cx="${cx}" cy="${cy + 4}" r="${R}" fill="#EBCFB4"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="#FFFFFF"/><path d="M${r(cx + R * 0.12)} ${r(cy - R * 0.32)} L${r(cx - R * 0.2)} ${cy} L${r(cx + R * 0.12)} ${r(cy + R * 0.32)}" stroke="${CORAL_SH}" stroke-width="${r(R * 0.16)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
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
const spk = (cx, cy, R, id = 'spk', c = SOUND, sh = SOUND_SH) => { if (id) hit(id, cx - R - 6, cy - R - 6, R * 2 + 12, R * 2 + 12); return `<circle cx="${r(cx)}" cy="${r(cy + R * 0.1)}" r="${R}" fill="${sh}"/><circle cx="${r(cx)}" cy="${r(cy)}" r="${R}" fill="${c}"/><ellipse cx="${r(cx - R * 0.3)}" cy="${r(cy - R * 0.5)}" rx="${r(R * 0.4)}" ry="${r(R * 0.18)}" fill="#FFFFFF" opacity=".35"/>` + speakerIc(cx - R * 0.08, cy, R / 22); };
const cloud = (x, y, s) => `<g transform="translate(${r(x)} ${r(y)}) scale(${s})"><circle r="16" fill="#FFFFFF"/><circle cx="18" cy="4" r="13" fill="#FFFFFF"/><circle cx="-17" cy="5" r="11" fill="#FFFFFF"/><rect x="-28" y="4" width="58" height="12" rx="6" fill="#FFFFFF"/></g>`;
const playTri = (x, y, s) => `<path d="M${r(x - 8 * s)} ${r(y - 11 * s)} L${r(x - 8 * s)} ${r(y + 11 * s)} L${r(x + 11 * s)} ${y} Z" fill="#FFFFFF"/>`;
const arrowR = (x, y, s, c = '#FFFFFF') => `<path d="M${r(x - 9 * s)} ${r(y - 12 * s)} L${r(x + 5 * s)} ${r(y)} L${r(x - 9 * s)} ${r(y + 12 * s)}" stroke="${c}" stroke-width="${r(5 * s)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
function bigBtn(x, y, w, h, c, sh, label, icon = '', id = null) {
  if (id) hit(id, x - 4, y - 4, w + 8, h + 12);
  return pill(x, y, w, h, c, sh, icon + T(x + w / 2 + (icon ? h * 0.25 : 0), y + h * 0.66, label, h * 0.44, '#FFFFFF'));
}
const shadow = (cx, by, rx) => `<ellipse cx="${r(cx)}" cy="${r(by)}" rx="${r(rx)}" ry="${r(rx * 0.16)}" fill="#2E2A3A" opacity=".12"/>`;
const hl = (cx, cy, rx, ry, o = 0.45) => `<ellipse cx="${r(cx)}" cy="${r(cy)}" rx="${r(rx)}" ry="${r(ry)}" fill="#FFFFFF" opacity="${o}"/>`;

// ================= 낱말 그림 (아래 가운데 cx,by · 높이 약 90·s) =================
const G = (cx, by, s, body) => `<g transform="translate(${r(cx)} ${r(by)}) scale(${r(s * 1000) / 1000})">${body}</g>`;
const blob = (d, c, sh) => `<path d="${d}" fill="${sh}" transform="translate(0 3)"/><path d="${d}" fill="${c}"/>`;
export const ART = {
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
  사과: (cx, by, s) => G(cx, by, s, shadow(0, 2, 30) + blob('M0 -66 C-30 -80 -42 -50 -36 -30 C-30 -8 -14 2 0 -4 C14 2 30 -8 36 -30 C42 -50 30 -80 0 -66 Z', '#FF5A4A', '#D9443A')
    + `<path d="M0 -66 Q2 -78 -2 -86" stroke="#8A5A33" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M2 -78 Q20 -92 30 -78 Q16 -70 2 -78 Z" fill="#6FC27A"/>` + hl(-20, -52, 7, 11) + face(0, -36, 0.85)),
  고래: (cx, by, s) => G(cx, by, s, shadow(0, 2, 40) + `<path d="M-44 -30 Q-44 -66 -4 -66 Q34 -66 40 -34 L54 -48 Q58 -30 50 -20 Q58 -10 54 4 L40 -14 Q30 0 -4 0 Q-44 0 -44 -30 Z" fill="#5AAEF0"/><path d="M-40 -22 Q-30 -4 -4 -4 Q24 -4 34 -18 Q10 -10 -40 -22 Z" fill="#BFE3FB"/>`
    + `<path d="M-10 -66 Q-14 -80 -24 -84 M-10 -66 Q-6 -82 4 -86" stroke="#7FC9F0" stroke-width="5" fill="none" stroke-linecap="round"/>` + hl(-24, -52, 10, 5) + face(-18, -36, 0.9)),
  가지: (cx, by, s) => G(cx, by, s, shadow(4, 2, 30) + blob('M-8 -58 C-28 -54 -32 -34 -20 -18 C-8 -2 18 4 30 -6 C40 -16 30 -32 14 -44 C6 -52 6 -60 -8 -58 Z', '#8E5BC8', '#6A3FA0') + `<path d="M-18 -56 Q-10 -70 0 -60 Q8 -72 16 -58 Q6 -50 -2 -52 Q-12 -48 -18 -56 Z" fill="#4FA35E"/><path d="M-1 -62 Q0 -72 6 -78" stroke="#3F8A4C" stroke-width="5" fill="none" stroke-linecap="round"/>` + hl(-16, -38, 6, 10)),
  나무: (cx, by, s) => G(cx, by, s, shadow(0, 2, 30) + `<rect x="-9" y="-40" width="18" height="40" rx="6" fill="#A86F3A"/><rect x="-9" y="-40" width="7" height="40" rx="3" fill="#C98B5A"/>`
    + `<circle cx="-22" cy="-56" r="22" fill="#4FA35E"/><circle cx="22" cy="-56" r="22" fill="#4FA35E"/><circle cx="0" cy="-74" r="28" fill="#6FC27A"/><circle cx="-18" cy="-60" r="20" fill="#6FC27A"/><circle cx="18" cy="-58" r="20" fill="#8ED68A"/>` + hl(-10, -86, 10, 6) + face(0, -60, 0.8)),
  두부: (cx, by, s) => G(cx, by, s, shadow(0, 2, 40) + `<ellipse cx="0" cy="-6" rx="44" ry="10" fill="#7FC9F0"/><path d="M-30 -10 L-22 -54 L30 -54 L36 -10 Z" fill="#E6DFD2"/><path d="M-30 -12 L-24 -50 L28 -50 L34 -12 Z" fill="#FFFDF6"/><path d="M-24 -50 L-10 -62 L40 -62 L28 -50 Z" fill="#F4EEE2"/>` + hl(-12, -40, 8, 4, 0.8) + face(4, -30, 0.85)),
  도토리: (cx, by, s) => G(cx, by, s, shadow(0, 2, 24) + blob('M-22 -46 C-24 -20 -12 -2 0 -2 C12 -2 24 -20 22 -46 Z', '#C98B5A', '#A86F3A') + `<path d="M-28 -46 C-28 -64 -14 -70 0 -70 C14 -70 28 -64 28 -46 Z" fill="#8A5A33"/><path d="M-20 -60 h40 M-24 -52 h48" stroke="#6E4524" stroke-width="2.4"/><rect x="-3" y="-82" width="6" height="14" rx="3" fill="#6E4524"/>` + hl(-10, -32, 4, 8) + face(0, -26, 0.72)),
  라디오: (cx, by, s) => G(cx, by, s, shadow(0, 2, 40) + `<path d="M-30 -58 L18 -92" stroke="#5C5A6E" stroke-width="4" stroke-linecap="round"/><circle cx="18" cy="-92" r="5" fill="#E8573A"/>` + blob('M-42 -60 H42 Q48 -60 48 -54 V-8 Q48 -2 42 -2 H-42 Q-48 -2 -48 -8 V-54 Q-48 -60 -42 -60 Z', '#FF8A6B', '#E5654A')
    + `<circle cx="-22" cy="-31" r="18" fill="#FFE9DF"/><circle cx="-22" cy="-31" r="12" fill="#E5654A"/><circle cx="-22" cy="-31" r="4" fill="#FFE9DF"/><rect x="6" y="-48" width="34" height="14" rx="4" fill="#FFF6D6"/><circle cx="14" cy="-18" r="6" fill="#FFC845"/><circle cx="32" cy="-18" r="6" fill="#5AAEF0"/>` + hl(-30, -54, 12, 3)),
  모자: (cx, by, s) => G(cx, by, s, shadow(0, 2, 46) + `<ellipse cx="0" cy="-10" rx="48" ry="12" fill="#E66F86"/><ellipse cx="0" cy="-12" rx="48" ry="11" fill="#FF8FA3"/>` + blob('M-28 -12 C-30 -50 -18 -66 0 -66 C18 -66 30 -50 28 -12 Z', '#FF8FA3', '#E66F86') + `<rect x="-29" y="-26" width="58" height="11" fill="#FFC845"/><circle cx="0" cy="-70" r="7" fill="#FFC845"/>` + hl(-14, -48, 5, 10)),
  무: (cx, by, s) => G(cx, by, s, shadow(0, 2, 22) + `<path d="M-8 -64 Q-26 -96 -14 -100 Q-2 -90 -4 -66 M6 -64 Q20 -98 32 -92 Q26 -78 8 -64" fill="#4FA35E"/><path d="M0 -66 Q4 -94 14 -100 Q14 -82 4 -64" fill="#6FC27A"/>` + blob('M-22 -62 C-24 -40 -14 -14 0 4 C14 -14 24 -40 22 -62 Z', '#FFFDF6', '#E6DFD2') + `<path d="M-22 -62 C-20 -58 20 -58 22 -62 C20 -50 -20 -50 -22 -62 Z" fill="#B8E3A6"/>` + hl(-10, -42, 4, 10, 0.9) + face(0, -36, 0.7)),
  바나나: (cx, by, s) => G(cx, by, s, shadow(0, 2, 40) + blob('M-44 -50 C-40 -14 0 -2 40 -18 C44 -20 44 -26 40 -26 C4 -14 -26 -26 -36 -54 C-38 -58 -44 -58 -44 -50 Z', '#FFD84D', '#E2A62A') + blob('M-38 -62 C-28 -30 6 -20 42 -32 C46 -34 45 -40 41 -39 C8 -30 -20 -40 -30 -64 C-32 -68 -38 -68 -38 -62 Z', '#FFE27A', '#E2A62A') + `<path d="M-38 -62 L-42 -70" stroke="#8A5A33" stroke-width="5" stroke-linecap="round"/>` + face(0, -30, 0.7)),
  버스: (cx, by, s) => G(cx, by, s, shadow(0, 2, 48) + blob('M-48 -72 H40 Q50 -72 50 -62 V-16 Q50 -10 44 -10 H-48 Q-54 -10 -54 -16 V-66 Q-54 -72 -48 -72 Z', '#FFC845', '#E2A62A')
    + [-42, -16, 10].map((x) => `<rect x="${x}" y="-64" width="22" height="20" rx="4" fill="#E3F2FF"/>`).join('') + `<rect x="34" y="-64" width="12" height="40" rx="3" fill="#E3F2FF"/><rect x="-54" y="-36" width="104" height="6" fill="#E8573A"/>`
    + [-30, 26].map((x) => `<circle cx="${x}" cy="-10" r="11" fill="#2E2A3A"/><circle cx="${x}" cy="-10" r="4.5" fill="#C9C2B8"/>`).join('') + hl(-30, -70, 14, 2.5) + face(-6, -26, 0.6)),
  소: (cx, by, s) => G(cx, by, s, shadow(0, 2, 34) + `<rect x="-24" y="-14" width="9" height="14" rx="4" fill="#5C5A6E"/><rect x="14" y="-14" width="9" height="14" rx="4" fill="#5C5A6E"/>` + blob('M-34 -48 Q-36 -10 -2 -10 Q34 -10 32 -48 Q30 -74 0 -74 Q-32 -74 -34 -48 Z', '#FFFFFF', '#D9D2C7')
    + `<circle cx="-16" cy="-60" r="9" fill="#5C5A6E"/><circle cx="18" cy="-30" r="8" fill="#5C5A6E"/><path d="M-26 -70 Q-38 -84 -30 -88 M26 -70 Q38 -84 30 -88" stroke="#E9C27A" stroke-width="6" fill="none" stroke-linecap="round"/><ellipse cx="0" cy="-26" rx="16" ry="10" fill="#FFB3C2"/><circle cx="-6" cy="-26" r="2.4" fill="#C0566C"/><circle cx="6" cy="-26" r="2.4" fill="#C0566C"/>` + face(0, -48, 0.9)),
  오이: (cx, by, s) => G(cx, by, s, shadow(0, 2, 40) + `<g transform="rotate(-24 0 -30)">` + blob('M-46 -36 Q-46 -48 -34 -48 H34 Q46 -48 46 -36 Q46 -24 34 -24 H-34 Q-46 -24 -46 -36 Z', '#4FA35E', '#3F8A4C') + [-26, -8, 10, 28].map((x) => `<circle cx="${x}" cy="-40" r="2" fill="#B8E3A6"/>`).join('') + hl(-20, -44, 14, 2.5) + `</g>` + face(0, -36, 0.7)),
  자두: (cx, by, s) => G(cx, by, s, shadow(0, 2, 30) + blob('M0 -64 C-28 -68 -38 -42 -32 -22 C-26 -4 -10 0 0 -4 C10 0 26 -4 32 -22 C38 -42 28 -68 0 -64 Z', '#C04A8E', '#9A3570') + `<path d="M0 -62 Q-2 -48 0 -10" stroke="#9A3570" stroke-width="3" fill="none" opacity=".6"/><path d="M0 -64 Q2 -76 -2 -82" stroke="#8A5A33" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M0 -76 Q16 -88 26 -76 Q14 -68 0 -76 Z" fill="#6FC27A"/>` + hl(-18, -48, 6, 10) + face(-2, -32, 0.8)),
  치즈: (cx, by, s) => G(cx, by, s, shadow(0, 2, 44) + `<path d="M-46 -8 L-46 -44 L40 -70 L46 -46 V-8 Z" fill="#E2A62A"/><path d="M-46 -12 V-46 L42 -72 L46 -48 V-12 Z" fill="#FFD84D"/><path d="M-46 -46 L42 -72 L46 -48 Z" fill="#FFE27A"/>` + [[-28, -30, 7], [10, -24, 5], [24, -38, 6], [-6, -40, 4]].map(([x, y, rr]) => `<circle cx="${x}" cy="${y}" r="${rr}" fill="#E2A62A"/>`).join('') + face(-10, -24, 0.7)),
  치마: (cx, by, s) => G(cx, by, s, shadow(0, 2, 44) + `<rect x="-22" y="-80" width="44" height="14" rx="5" fill="#E66F86"/>` + blob('M-22 -68 H22 L44 -8 Q0 2 -44 -8 Z', '#FF8FB3', '#E66F86') + [-24, -8, 8, 24].map((x) => `<path d="M${x / 2} -66 L${x} -8" stroke="#E66F86" stroke-width="2.4" opacity=".7"/>`).join('') + [-30, 0, 30].map((x) => `<circle cx="${x}" cy="-22" r="4" fill="#FFFFFF"/>`).join('')),
  코끼리: (cx, by, s) => G(cx, by, s, shadow(0, 2, 40) + `<ellipse cx="-30" cy="-50" rx="22" ry="26" fill="#9AA8C8"/><ellipse cx="30" cy="-50" rx="22" ry="26" fill="#9AA8C8"/><ellipse cx="-30" cy="-50" rx="14" ry="17" fill="#FFB3C2"/><ellipse cx="30" cy="-50" rx="14" ry="17" fill="#FFB3C2"/>`
    + blob('M-26 -50 Q-26 -82 0 -82 Q26 -82 26 -50 Q26 -30 12 -26 Q12 -4 22 -2 Q26 4 18 6 Q0 4 -6 -24 Q-26 -28 -26 -50 Z', '#B7C2DC', '#9AA8C8') + hl(-10, -72, 8, 4) + face(0, -54, 0.9)),
  키위: (cx, by, s) => G(cx, by, s, shadow(0, 2, 34) + `<circle cx="16" cy="-38" r="30" fill="#8A5A33"/><circle cx="-12" cy="-38" r="32" fill="#6FA83C"/><circle cx="-12" cy="-38" r="26" fill="#9FD15A"/><circle cx="-12" cy="-38" r="9" fill="#F4F6D8"/>` + [0, 1, 2, 3, 4, 5, 6, 7].map((k) => { const a = k * Math.PI / 4; return `<ellipse cx="${r(-12 + Math.cos(a) * 15)}" cy="${r(-38 + Math.sin(a) * 15)}" rx="2" ry="3.4" fill="#2E2A3A" transform="rotate(${k * 45 + 90} ${r(-12 + Math.cos(a) * 15)} ${r(-38 + Math.sin(a) * 15)})"/>`; }).join('') + hl(-24, -58, 7, 4)),
  커피: (cx, by, s) => G(cx, by, s, shadow(0, 2, 36) + `<ellipse cx="0" cy="-4" rx="40" ry="8" fill="#E3D6C6"/>` + blob('M-28 -58 H28 L24 -12 Q22 -4 14 -4 H-14 Q-22 -4 -24 -12 Z', '#FFFFFF', '#E3D6C6') + `<path d="M26 -48 Q46 -48 42 -30 Q40 -18 24 -20" stroke="#E3D6C6" stroke-width="7" fill="none" stroke-linecap="round"/><ellipse cx="0" cy="-58" rx="28" ry="6" fill="#8A5A33"/>`
    + `<path class="hsteam" d="M-8 -68 c-6 -8 6 -12 0 -22 M8 -70 c-6 -8 6 -12 0 -22" stroke="#C9C2B8" stroke-width="4" fill="none" stroke-linecap="round"/>` + face(0, -32, 0.75)),
  토마토: (cx, by, s) => G(cx, by, s, shadow(0, 2, 34) + blob('M0 -64 C-34 -66 -42 -40 -36 -22 C-30 -4 -12 0 0 0 C12 0 30 -4 36 -22 C42 -40 34 -66 0 -64 Z', '#FF5A4A', '#D9443A') + `<path d="M-16 -64 L0 -58 L16 -64 L8 -68 L0 -62 L-8 -68 Z" fill="#4FA35E"/><path d="M0 -64 V-76" stroke="#3F8A4C" stroke-width="4" stroke-linecap="round"/>` + hl(-18, -48, 7, 10) + face(0, -32, 0.85)),
  타조: (cx, by, s) => G(cx, by, s, shadow(0, 2, 30) + `<path d="M-6 -30 L-10 -2 M8 -30 L12 -2" stroke="#E9B23A" stroke-width="5" stroke-linecap="round"/>` + blob('M-34 -46 Q-36 -24 -4 -24 Q26 -24 24 -44 Q20 -62 -6 -62 Q-30 -62 -34 -46 Z', '#5C5A6E', '#3B3A4A') + `<path d="M-30 -54 Q-44 -60 -42 -42" stroke="#FFFFFF" stroke-width="6" fill="none" stroke-linecap="round"/>`
    + `<path d="M14 -56 Q18 -80 22 -96" stroke="#F6D4C4" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="24" cy="-100" r="10" fill="#F6D4C4"/><path d="M32 -100 L42 -97 L32 -94 Z" fill="#E9B23A"/><circle cx="26" cy="-102" r="2.4" fill="${E}"/>`),
  피자: (cx, by, s) => G(cx, by, s, shadow(0, 2, 40) + `<path d="M-40 -66 Q0 -82 40 -66 L0 -4 Z" fill="#E2A62A"/><path d="M-36 -62 Q0 -74 36 -62 L0 -10 Z" fill="#FFD84D"/><path d="M-40 -66 Q0 -82 40 -66" stroke="#C98B5A" stroke-width="10" fill="none" stroke-linecap="round"/>` + [[-14, -54], [12, -56], [0, -36], [-4, -20]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#E8573A"/>`).join('') + face(4, -44, 0.6)),
  하마: (cx, by, s) => G(cx, by, s, shadow(0, 2, 40) + `<circle cx="-22" cy="-72" r="8" fill="#9C8AC8"/><circle cx="22" cy="-72" r="8" fill="#9C8AC8"/>` + blob('M-30 -52 Q-30 -76 0 -76 Q30 -76 30 -52 Q46 -48 46 -28 Q46 -4 0 -4 Q-46 -4 -46 -28 Q-46 -48 -30 -52 Z', '#B7A6E0', '#9C8AC8')
    + `<ellipse cx="0" cy="-24" rx="34" ry="16" fill="#D3C7F2"/><circle cx="-12" cy="-26" r="3.4" fill="#6A5BB0"/><circle cx="12" cy="-26" r="3.4" fill="#6A5BB0"/>` + hl(-12, -68, 8, 4) + face(0, -54, 0.85)),
  호두: (cx, by, s) => G(cx, by, s, shadow(0, 2, 30) + blob('M0 -70 C-26 -70 -34 -48 -32 -30 C-30 -10 -14 0 0 0 C14 0 30 -10 32 -30 C34 -48 26 -70 0 -70 Z', '#C98B5A', '#A86F3A') + `<path d="M0 -70 V0" stroke="#A86F3A" stroke-width="3"/><path d="M-20 -54 q8 6 0 12 q-8 6 0 12 M20 -54 q-8 6 0 12 q8 6 0 12" stroke="#A86F3A" stroke-width="3" fill="none"/>` + hl(-16, -54, 5, 8) + face(0, -30, 0.7)),
  해: (cx, by, s) => { let rays = ''; for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5; rays += `<path d="M${r(Math.cos(a) * 40)} ${r(-46 + Math.sin(a) * 40)} L${r(Math.cos(a) * 52)} ${r(-46 + Math.sin(a) * 52)}" stroke="#FFC845" stroke-width="7" stroke-linecap="round"/>`; }
    return G(cx, by, s, rays + `<circle cx="0" cy="-44" r="32" fill="#FF9A4A"/><circle cx="0" cy="-46" r="32" fill="#FFB067"/>` + hl(-12, -62, 9, 5) + face(0, -44, 1)); },
};
// 그림 카드 (가운데 cx, 위 y, 폭 w): 그림 + 낱말 (mark 번째 글자는 강조색)
function wordCard(cx, y, w, word, opt = {}) {
  const h = w * 1.22, x = cx - w / 2, c = opt.tint || '#FFFFFF', sh = opt.sh || '#EBCFB4';
  let g = `<rect x="${r(x)}" y="${r(y + 7)}" width="${r(w)}" height="${r(h)}" rx="${r(w * 0.16)}" fill="${sh}"/><rect x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${r(h)}" rx="${r(w * 0.16)}" fill="${c}"/>`;
  if (opt.ring) g += `<rect x="${r(x - 6)}" y="${r(y - 6)}" width="${r(w + 12)}" height="${r(h + 12)}" rx="${r(w * 0.16 + 5)}" fill="none" stroke="${opt.ring}" stroke-width="5"/>`;
  g += `<rect x="${r(x + w * 0.08)}" y="${r(y + w * 0.08)}" width="${r(w * 0.84)}" height="${r(w * 0.7)}" rx="${r(w * 0.12)}" fill="${opt.picBg || PIC[word] || '#FFF3E4'}"/>`;
  g += ART[word] ? ART[word](cx, y + w * 0.7, w / 150) : '';
  const fs = w * (word.length > 2 ? 0.22 : 0.27), ty = y + h - w * 0.13;
  if (opt.mark != null && opt.mark >= 0) {
    const n = word.length, step = fs * 0.95;
    [...word].forEach((chr, i) => { g += BIG(cx + (i - (n - 1) / 2) * step, ty, chr, fs, i === opt.mark ? (opt.markC || CONSC) : INK); });
  } else g += BIG(cx, ty, word, fs, INK);
  return g;
}

// ================= 배경 =================
function bgGarden(W, H, P) {
  const k = P ? 1 : 0.48;
  let g = `<defs><linearGradient id="gsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFC9A8"/><stop offset=".55" stop-color="#FFE3C8"/><stop offset="1" stop-color="#FFF3E2"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#gsky)"/>`;
  g += `<circle cx="${r(W * 0.86)}" cy="${r(H * 0.2)}" r="${r(46 * k + 8)}" fill="#FFB067" opacity=".7"/><circle cx="${r(W * 0.86)}" cy="${r(H * 0.2)}" r="${r(32 * k + 6)}" fill="#FF9A4A"/>`;
  g += `<path d="M0 ${r(H * 0.5)} Q${r(W * 0.3)} ${r(H * 0.42)} ${r(W * 0.6)} ${r(H * 0.5)} T${W} ${r(H * 0.46)} V${H} H0 Z" fill="#CFE8A8"/>`;
  g += `<path d="M0 ${r(H * 0.6)} Q${r(W * 0.4)} ${r(H * 0.54)} ${W} ${r(H * 0.6)} V${H} H0 Z" fill="#B7DD8E"/>`;
  g += `<path d="M0 ${r(H * 0.6)} Q${r(W * 0.4)} ${r(H * 0.54)} ${W} ${r(H * 0.6)}" stroke="#E9F5D6" stroke-width="${r(4 * k + 1)}" fill="none"/>`;
  g += `<rect y="${r(H * 0.72)}" width="${W}" height="${r(H * 0.28)}" fill="${SOIL_LT}"/>`;
  for (let y = H * 0.76; y < H; y += 38 * k + 6) g += `<rect x="0" y="${r(y)}" width="${W}" height="${r(10 * k + 3)}" fill="${SOIL}" opacity=".55"/>`;
  for (let i = 0; i < 7; i++) { const sx = i * (W / 7), sw = W / 7 * 0.92; g += `<rect x="${r(sx)}" y="${r(H - 22 * k - 6)}" width="${r(sw)}" height="${r(24 * k + 6)}" rx="${r(10 * k + 3)}" fill="${i % 2 ? '#D9D2C7' : '#E6E0D6'}"/>`; }
  const tx = W - (P ? 70 : 34), tk = P ? 1 : 0.5;
  g += `<rect x="${r(tx - 10 * tk)}" y="${r(H * 0.38)}" width="${r(20 * tk)}" height="${r(H * 0.4)}" rx="${r(8 * tk)}" fill="#8A5A33"/><circle cx="${r(tx)}" cy="${r(H * 0.36)}" r="${r(70 * tk)}" fill="#6FC27A"/><circle cx="${r(tx - 20 * tk)}" cy="${r(H * 0.33)}" r="${r(56 * tk)}" fill="#8ED68A"/>`;
  [[-30, -10], [24, 8], [-6, 30], [30, -34]].forEach(([dx, dy]) => { g += `<circle cx="${r(tx + dx * tk)}" cy="${r(H * 0.36 + dy * tk)}" r="${r(9 * tk)}" fill="${PERS}"/>`; });
  return g;
}
function bgPost(W, H, P) {
  const k = P ? 1 : 0.48;
  let g = `<rect width="${W}" height="${H}" fill="#FFF1E0"/>`;
  for (let x = 0; x < W; x += 64 * k + 6) g += `<rect x="${r(x)}" y="0" width="${r(30 * k + 3)}" height="${H}" fill="#FCE4CF" opacity=".8"/>`;
  const eh = 46 * k + 4;
  g += `<rect width="${W}" height="${r(eh)}" fill="${POST}"/><rect y="${r(eh - 6 * k - 2)}" width="${W}" height="${r(6 * k + 2)}" fill="${POST_SH}"/>`;
  for (let x = 40 * k; x < W; x += 140 * k + 20) g += `<g transform="translate(${r(x)} ${r(eh * 0.25)}) scale(${r(k * 0.9 + 0.1)})"><rect width="34" height="22" rx="3" fill="#FFFFFF" opacity=".85"/><path d="M1 2 L17 13 L33 2" stroke="${POST}" stroke-width="2.4" fill="none"/></g>`;
  const cy = H - (P ? 70 : 24);
  g += `<rect y="${cy}" width="${W}" height="${H - cy}" fill="#C98B5A"/><rect y="${cy}" width="${W}" height="${r(12 * k + 2)}" fill="#E3A874"/><rect y="${r(cy + 12 * k + 2)}" width="${W}" height="${r(4 * k + 1)}" fill="#A86F3A"/>`;
  const box = (x0) => { let s = ''; for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) s += `<rect x="${r(x0 + i * 30 * k)}" y="${r(cy - 150 * k + j * 34 * k)}" width="${r(26 * k)}" height="${r(30 * k)}" rx="${r(4 * k)}" fill="#E3A874"/><rect x="${r(x0 + i * 30 * k + 4 * k)}" y="${r(cy - 150 * k + j * 34 * k + 12 * k)}" width="${r(18 * k)}" height="${r(12 * k)}" fill="${j % 2 ? '#FFFFFF' : '#FFE1A8'}"/>`; return s; };
  if (P) g += box(10) + box(W - 70);
  return g;
}

// ================= 화면 틀 =================
function panel(x, y, W, H, VH, fn, fill = '#FFFFFF', sh = '#EBCFB4') {
  const s = H / VH, vw = W / s;
  F = s < 0.8 ? 1.35 : 1;
  const inner = inPX(x, y, s, () => fn(vw, VH));
  F = 1;
  return card(x, y, W, H, fill, Math.round(28 * Math.max(0.6, s)), sh) + `<g transform="translate(${x} ${y}) scale(${r(s * 1000) / 1000})">${inner}</g>`;
}
const STEPS = ['변신', '이름', '찾기', '쓰기'];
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
  const render = () => parts.map((p, i) => `<tspan fill="${i % 2 ? (hlc || CONSC) : INK}">${esc(p)}</tspan>`).join('');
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
function helper(w, text, y = 360, mood = '') {
  const lines = Array.isArray(text) ? text : [text];
  const bw = Math.min(w - 150, 40 + Math.max(...lines.map((l) => l.length)) * 25 * F);
  const bh = 34 + lines.length * 30 * F;
  y = Math.min(y, 462 - bh);
  return pento(28, y - 20, 70 * Math.min(F, 1.2), mood) + bubble(126 + (F - 1) * 40, y, bw, 34 + lines.length * 30, lines, 24);
}
/** 보기 n개 (한 줄): 누르는 자리 c0.. */
function choices(w, n, y, s, each, sel = -1, wrong = -1) {
  const gap = (w - n * s) / (n + 1); let g = '';
  for (let i = 0; i < n; i++) {
    const cx = gap + s / 2 + i * (s + gap), cy = y + s / 2;
    hit('c' + i, cx - s / 2 - 4, y - 4, s + 8, s + 12);
    const fill = i === sel ? '#E9FBEF' : i === wrong ? '#FFF0EC' : '#FFFFFF', sh = i === sel ? '#7FD69A' : i === wrong ? '#F5B7A6' : '#EBD9C6';
    g += `<g class="${i === wrong ? 'hshake' : i === sel ? 'hjump' : ''}"><rect x="${r(cx - s / 2)}" y="${y + 7}" width="${s}" height="${s}" rx="${r(s * 0.18)}" fill="${sh}"/><rect x="${r(cx - s / 2)}" y="${y}" width="${s}" height="${s}" rx="${r(s * 0.18)}" fill="${fill}"/>`
      + `<rect x="${r(cx - s / 2)}" y="${y}" width="${s}" height="${s}" rx="${r(s * 0.18)}" fill="none" stroke="${i === sel ? GREEN : '#F3E6D8'}" stroke-width="${i === sel ? 5 : 3}"/>`;
    g += each(cx, cy, s, i) + (i === sel ? check(cx + s * 0.38, y + s * 0.12, s * 0.12) : '') + '</g>';
  }
  return g;
}
function jamoCard(cx, cy, s, ch, color = CONSC, opt = {}) {
  const x = cx - s / 2, y = cy - s / 2;
  let g = `<rect x="${r(x)}" y="${r(y + s * 0.05)}" width="${r(s)}" height="${r(s)}" rx="${r(s * 0.22)}" fill="${opt.sh || '#F2C7B0'}"/><rect x="${r(x)}" y="${r(y)}" width="${r(s)}" height="${r(s)}" rx="${r(s * 0.22)}" fill="${opt.bg || '#FFFFFF'}"/>`
    + `<rect x="${r(x + s * 0.12)}" y="${r(y + s * 0.06)}" width="${r(s * 0.5)}" height="${r(s * 0.07)}" rx="${r(s * 0.035)}" fill="#FFFFFF" opacity=".5"/>`;
  if (opt.ring) g += `<rect x="${r(x - 6)}" y="${r(y - 6)}" width="${r(s + 12)}" height="${r(s + 12)}" rx="${r(s * 0.24 + 4)}" fill="none" stroke="${opt.ring}" stroke-width="5"/>`;
  return g + BIG(cx, cy + s * 0.25, ch, s * 0.72, color);
}
function nameSound(cx, y, nm, snd, s = 1) {
  const w = 132 * s, h = 64 * s, gap = 16 * s;
  const chip = (x, lab, word, c, sh) => `<rect x="${r(x)}" y="${r(y + 5 * s)}" width="${r(w)}" height="${r(h)}" rx="${r(18 * s)}" fill="${sh}"/><rect x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${r(h)}" rx="${r(18 * s)}" fill="${c}"/>`
    + `<rect x="${r(x + w / 2 - 28 * s)}" y="${r(y - 14 * s)}" width="${r(56 * s)}" height="${r(26 * s)}" rx="${r(13 * s)}" fill="#FFFFFF"/>` + T(x + w / 2, y + 5 * s, lab, 17 * s, c)
    + BIG(x + w / 2, y + h * 0.7, word, 36 * s, '#FFFFFF');
  return chip(cx - w - gap / 2, '이름', nm, NAME, NAME_SH) + chip(cx + gap / 2, '소리', snd, SOUND, SOUND_SH);
}
const fruit = (cx, cy, R, ch, c = PERS, sh = PERS_SH) => `<circle cx="${r(cx)}" cy="${r(cy + R * 0.1)}" r="${R}" fill="${sh}"/><circle cx="${r(cx)}" cy="${r(cy)}" r="${R}" fill="${c}"/>` + hl(cx - R * 0.38, cy - R * 0.42, R * 0.26, R * 0.15) + `<path d="M${r(cx - R * 0.3)} ${r(cy - R * 0.92)} L${r(cx)} ${r(cy - R * 0.8)} L${r(cx + R * 0.3)} ${r(cy - R * 0.92)}" fill="#4FA35E"/>` + BIG(cx, cy + R * 0.36, ch, R * 1.05, '#FFFFFF');
const FRUITC = [[PERS, PERS_SH], ['#FF9DB0', '#F07A92'], ['#5AAEF0', '#3F8FD6'], ['#8A5BD6', '#6A3FB0'], ['#4CC36E', '#34A055'], ['#FFC845', '#E2A62A'], ['#FF5A4A', '#D9443A']];

// ================= 글자 텃밭 입구 =================
/** o: { sel 0 자음|2 가나다라, learned: Set, today: 자음|null, pick: 고른 자음, sylOpen, harvested: Set, say: [줄] } */
export function garden(P, o) {
  const W = P ? 1180 : 844, H = P ? 820 : 390;
  let g = bgGarden(W, H, P);
  if (P) {
    g += closeBtn(58, 104, 30) + pill(104, 72, 236, 62, LEAF_SH, '#4FA35E', T(222, 115, '글자 텃밭', 31, '#FFFFFF'));
    hit('basket', 356, 68, 258, 74);
    g += pill(360, 72, 250, 62, PERS, PERS_SH, `<g transform="translate(398 112) scale(.42)">${ART.가지(0, 20, 1)}</g>` + T(512, 114, '열매 바구니', 26, '#FFFFFF'));
  } else {
    g += closeBtn(34, 42, 20) + pill(62, 22, 150, 42, LEAF_SH, '#4FA35E', T(137, 51, '글자 텃밭', 20, '#FFFFFF'));
    hit('basket', 220, 16, 178, 56);
    g += pill(224, 22, 170, 42, PERS, PERS_SH, `<g transform="translate(248 50) scale(.28)">${ART.가지(0, 20, 1)}</g>` + T(320, 50, '열매 바구니', 17, '#FFFFFF'));
  }
  const fields = [
    { t: '자음 밭', ex: 'ㄱㄴㄷ', c: CONSC, lock: false },
    { t: '모음 밭', ex: 'ㅏㅑㅓ', c: VOW, lock: true },
    { t: '가나다라 밭', ex: '가나다', c: SYL, lock: !o.sylOpen },
  ];
  const left = (w, h) => {
    let s = `<rect x="14" y="14" width="${r(w - 28)}" height="${h - 28}" rx="22" fill="#FFF3E2"/>` + T(w / 2, 62, '어느 밭에 갈까?', 28, '#A86F3A');
    fields.forEach((f, i) => {
      const fw = (w - 100) / 3, cx = 36 + fw / 2 + i * (fw + 14), top = 110, fh = h - 170, on = i === o.sel, lock = f.lock;
      hit('f' + i, cx - fw / 2, top, fw, fh);
      if (on) s += `<rect class="hglow" x="${r(cx - fw / 2 - 8)}" y="${top - 8}" width="${r(fw + 16)}" height="${fh + 16}" rx="30" fill="#FFE27A"/>`;
      s += `<rect x="${r(cx - fw / 2)}" y="${top + 8}" width="${r(fw)}" height="${fh}" rx="26" fill="${SOIL}"/><rect x="${r(cx - fw / 2)}" y="${top}" width="${r(fw)}" height="${fh}" rx="26" fill="${lock ? '#E8D6C2' : SOIL_LT}"/>`;
      for (let k = 0; k < 3; k++) { const y = top + 150 + k * 62; s += `<rect x="${r(cx - fw / 2 + 14)}" y="${y}" width="${r(fw - 28)}" height="22" rx="11" fill="${lock ? '#D9C4AE' : SOIL}"/>`; [-1, 0, 1].forEach((d) => { const sx = cx + d * fw * 0.26; s += `<path d="M${r(sx)} ${y + 4} q-10 -18 -20 -14 q6 14 20 14 q10 -18 20 -14 q-6 14 -20 14" fill="${lock ? '#C9D8C0' : LEAF}"/>`; }); }
      s += `<rect x="${r(cx - 4)}" y="${top + 40}" width="8" height="70" fill="#8A5A33"/><rect x="${r(cx - fw * 0.4)}" y="${top + 24}" width="${r(fw * 0.8)}" height="70" rx="16" fill="#FFFFFF"/>` + BIG(cx, top + 76, f.ex, 40, lock ? '#C9B8A4' : f.c);
      s += `<rect x="${r(cx - fw * 0.42)}" y="${top + fh - 64}" width="${r(fw * 0.84)}" height="44" rx="22" fill="${lock ? '#CDBBA8' : f.c}"/>` + T(cx, top + fh - 34, f.t, 22, '#FFFFFF');
      if (lock) s += `<circle cx="${r(cx + fw * 0.36)}" cy="${top + 18}" r="18" fill="#BFA58A"/><path d="M${r(cx + fw * 0.36 - 6)} ${top + 16} v-5 a6 6 0 0 1 12 0 v5" stroke="#FFFFFF" stroke-width="2.6" fill="none"/><rect x="${r(cx + fw * 0.36 - 9)}" y="${top + 15}" width="18" height="13" rx="3" fill="#FFFFFF"/>`;
    });
    return s;
  };
  const right = (w, h) => {
    const wide = w > 600;
    let s = pento(22, 18, 84, 'hbob') + bubble(130, 30, wide ? 380 : w - 152, 82, o.say, 24);
    if (o.sel === 2) {
      s += `<rect x="22" y="140" width="${r(w - 44)}" height="${wide ? 220 : 290}" rx="22" fill="#F3ECFF"/>`;
      s += `<rect x="40" y="154" width="190" height="40" rx="20" fill="${SYL}"/>` + T(135, 182, '가나다라 밭', 22, '#FFFFFF') + T(w - 42, 182, `${o.harvested.size} / 14 글자`, 20, SUB, 'end');
      const cols = wide ? 7 : 5, rr = wide ? 30 : 26, gapx = (w - 60) / cols;
      GANADA.forEach((t, i) => {
        const cx = 30 + gapx * (i % cols + 0.5), cy = 236 + Math.floor(i / cols) * (rr * 2 + 14);
        const can = o.learned.has(CONS_LIST[i]), got = o.harvested.has(t);
        s += got ? `<circle cx="${r(cx)}" cy="${r(cy + 3)}" r="${rr}" fill="${PERS_SH}"/><circle cx="${r(cx)}" cy="${r(cy)}" r="${rr}" fill="${PERS}"/>` + BIG(cx, cy + rr * 0.4, t, rr * 1.05, '#FFFFFF')
          : can ? `<circle cx="${r(cx)}" cy="${r(cy)}" r="${rr}" fill="#FFFFFF" stroke="${SYL}" stroke-width="3"/>` + BIG(cx, cy + rr * 0.4, t, rr * 1.0, SYL)
            : `<circle cx="${r(cx)}" cy="${r(cy)}" r="${rr}" fill="none" stroke="#D6C6F2" stroke-width="3" stroke-dasharray="6 5"/>` + BIG(cx, cy + rr * 0.4, t, rr * 0.95, '#D6C6F2');
      });
      s += bigBtn(40, 456, w - 80, 74, SYL, '#6A3FB0', '가나다라 출발', playTri(96, 493, 1.1), 'go');
      return s;
    }
    s += `<rect x="22" y="140" width="${r(w - 44)}" height="${wide ? 220 : 290}" rx="22" fill="#FFF3E2"/>`;
    s += `<rect x="40" y="154" width="150" height="40" rx="20" fill="${CONSC}"/>` + T(115, 182, '자음 밭', 22, '#FFFFFF') + T(w - 42, 182, `14자 중 ${o.learned.size}자`, 20, SUB, 'end');
    const cols = wide ? 7 : 5, tw = wide ? 62 : 56, gap = (w - 60 - cols * tw) / (cols - 1), rowH = wide ? tw + 26 : 78;
    CONS_LIST.forEach((ch, i) => {
      const col = i % cols, row = Math.floor(i / cols), cx = 30 + tw / 2 + col * (tw + gap), cy = 236 + row * rowH;
      const learned = o.learned.has(ch), today = ch === o.today, sel = ch === o.pick, open = learned || today;
      if (open) hit('k' + i, cx - tw / 2 - 4, cy - tw / 2 - 4, tw + 8, tw + 8);
      if (sel) s += `<rect class="hglow" x="${r(cx - tw / 2 - 6)}" y="${r(cy - tw / 2 - 6)}" width="${tw + 12}" height="${tw + 12}" rx="18" fill="#FFE27A"/>`;
      s += jamoCard(cx, cy, tw, ch, learned ? CONSC : today ? INK : '#D3C6B8', { bg: open ? '#FFFFFF' : '#F4EDE5', sh: learned ? '#F2C7B0' : '#E2D6C9', ring: sel ? '#FF8A3C' : null });
      if (learned) s += check(cx + tw * 0.4, cy - tw * 0.4, 10);
      if (today) s += `<rect x="${r(cx - 24)}" y="${r(cy + tw / 2 - 2)}" width="48" height="22" rx="11" fill="${CONSC}"/>` + T(cx, cy + tw / 2 + 15, '오늘', 15, '#FFFFFF');
    });
    s += bigBtn(40, 456, w - 80, 74, GREEN, GREEN_SH, '글자 배우기 출발', playTri(96, 493, 1.1), 'go');
    return s;
  };
  if (P) g += panel(36, 166, 664, 556, 556, left) + panel(724, 166, 422, 556, 556, right);
  else g += panel(14, 78, 420, 302, 556, left) + panel(444, 78, 386, 302, 556, right);
  return g;
}

// ================= 자음 익히기 =================
const title = (c) => `자음 밭 · ${c.ch}`;
const josa = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return c >= 0 && c <= 11171 && c % 28 ? a : b; };
/** ① 변신: 그림 → 그림 글자 → 자음 */
export function morph(P, c) {
  return problem(P, {
    title: title(c), kind: 'learn', step: 0, q: `${c.pic}${josa(c.pic, '이', '가')} 글자로 |변신|해요! 잘 봐!`,
    left: (w) => {
      let s = `<rect x="14" y="14" width="${r(w - 28)}" height="447" rx="22" fill="#FFE9D2"/>` + cloud(w * 0.2, 70, 1.1) + cloud(w * 0.78, 54, 0.9);
      const xs = [w * 0.18, w * 0.5, w * 0.82], y = 270, rx = w > 650 ? 96 : 80;
      xs.forEach((x) => { s += `<ellipse cx="${r(x)}" cy="${y + 74}" rx="${rx}" ry="22" fill="${SOIL}"/><ellipse cx="${r(x)}" cy="${y + 70}" rx="${rx}" ry="22" fill="${SOIL_LT}"/>`; });
      s += `<g class="hm1"><rect x="${r(xs[0] - 58)}" y="40" width="116" height="44" rx="22" fill="#FFFFFF"/>` + T(xs[0], 72, c.pic, 26, INK) + `<g class="hbob">${ART[c.pic](xs[0] + 4, y + 70, 1.45)}</g></g>`;
      const st = c.strokes.map((d) => `<path d="${d}" stroke="${CONSC}" stroke-width="14" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>`).join('');
      s += `<g class="hm2"><g opacity=".45">${ART[c.pic](xs[1] + 4, y + 70, 1.45)}</g><g transform="translate(${r(xs[1] - 70)} ${y - 120}) scale(1.4)">${st}</g></g>`;
      s += `<g class="hm3"><g class="hpop">` + jamoCard(xs[2], y - 10, 128, c.ch, CONSC, { ring: '#FFD84D' }) + `</g>` + sparkle(xs[2] + 72, y - 84, 1.4) + sparkle(xs[2] - 76, y - 60, 1, '#FFD84D', 0.7) + `</g>`;
      [0, 1].forEach((i) => { const x = (xs[i] + xs[i + 1]) / 2; s += `<path class="ha${i + 1}" d="M${r(x - 18)} ${y - 10} H${r(x + 10)} M${r(x + 2)} ${y - 22} L${r(x + 16)} ${y - 10} L${r(x + 2)} ${y + 2}" stroke="${PERS}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`; });
      ['그림', '그림 글자', '자음 ' + c.ch].forEach((t, i) => { s += `<rect x="${r(xs[i] - 80)}" y="${y + 104}" width="160" height="42" rx="21" fill="#FFFFFF"/>` + T(xs[i], y + 133, t, 22, i === 2 ? CONSC : INK); });
      return s;
    },
    right: (w) => {
      let s = T(w / 2, 70, c.line, c.line.length > 13 ? 24 : 28, '#A86F3A');
      s += `<rect x="30" y="96" width="${r(w - 60)}" height="170" rx="22" fill="#FFF3E2"/>`;
      s += ART[c.pic](w / 2 - 110, 240, 1) + T(w / 2 - 30, 196, '→', 40, SUB) + BIG(w / 2 + 70, 226, c.ch, 120, CONSC);
      s += helper(w, [`${c.ch}의 이름은 ${c.name}!`], 290);
      const bw = (w - 84) / 2;
      hit('again', 26, 394, bw + 8, 70);
      s += pill(30, 398, bw, 58, CORAL, CORAL_SH, playTri(30 + bw / 2 - 56, 427, 0.9) + T(30 + bw / 2 + 14, 437, '다시 보기', 22, '#FFFFFF'));
      s += bigBtn(54 + bw, 398, bw, 58, GREEN, GREEN_SH, '다음', '', 'next');
      return s;
    },
  });
}
/** ② 이름·소리 + 이 자음이 들어간 낱말 */
export function nameScreen(P, c, words, pop) {
  return problem(P, {
    title: title(c), kind: 'learn', step: 1, q: `|${c.ch}|의 이름과 소리를 들어 봐!`,
    left: (w) => {
      let s = `<rect x="14" y="14" width="${r(w - 28)}" height="447" rx="22" fill="#FFF3E2"/>`;
      s += `<ellipse cx="${r(w / 2)}" cy="262" rx="190" ry="44" fill="${SOIL}"/><ellipse cx="${r(w / 2)}" cy="256" rx="190" ry="44" fill="${SOIL_LT}"/>`;
      s += `<g class="hbob">` + jamoCard(w / 2, 160, 210, c.ch, CONSC) + `</g>` + sparkle(w / 2 + 128, 76, 1.3) + sparkle(w / 2 - 130, 110, 1, '#FFD84D', 0.6);
      s += `<g class="${pop ? 'hjump' : ''}">` + nameSound(w / 2, 318, c.name, c.sound, 1.15) + `</g>`;
      s += T(w / 2, 446, `이름은 ${c.name}, 소리는 ${c.sound}`, 26, INK);
      return s;
    },
    right: (w) => {
      let s = `<rect x="24" y="24" width="${r(w - 48)}" height="214" rx="24" fill="#FFF6D6"/>`;
      s += T(w / 2, 64, `${c.ch}${josa(c.name, '이', '가')} 들어간 낱말`, 24, '#A86F3A');
      words.forEach((t, i) => { const cx = w * (0.22 + i * 0.28); hit('w' + i, cx - 60, 82, 120, 150); s += wordCard(cx, 84, 112, t, { mark: consAt(t, c.ch), markC: CONSC }); });
      const bw = (w - 84) / 2;
      hit('name', 26, 264, bw + 8, 74); hit('sound', 50 + bw, 264, bw + 8, 74);
      s += pill(30, 268, bw, 62, NAME, NAME_SH, speakerIc(66, 304, 1.1) + T(30 + bw / 2 + 20, 310, '이름 듣기', 24, '#FFFFFF'));
      s += pill(54 + bw, 268, bw, 62, SOUND, SOUND_SH, speakerIc(90 + bw, 304, 1.1) + T(54 + bw * 1.5 + 20, 310, '소리 듣기', 24, '#FFFFFF'));
      s += pento(30, 352, 64) + bubble(118, 372, w - 330, 60, `${c.sound}-, ${c.sound}-, ${c.name}!`, 22);
      s += bigBtn(w - 190, 374, 160, 58, GREEN, GREEN_SH, '다음', '', 'next');
      return s;
    },
  });
}
/** ③ 찾기: 낱말 카드 속 자음. o: { cards, found:[], wrong, tip } */
export function findScreen(P, c, o) {
  const total = o.cards.filter((t) => consAt(t, c.ch) >= 0).length;
  const left = total - o.found.length;
  return problem(P, {
    title: title(c), kind: 'learn', step: 2, q: `|${c.ch}|${josa(c.name, '이', '가')} 숨어 있는 낱말 카드를 모두 찾아 봐!`,
    left: (w) => {
      let s = `<rect x="14" y="14" width="${r(w - 28)}" height="447" rx="22" fill="#FFF3E2"/>`;
      const cw = Math.min((w - 120) / 3, 172);
      const gx = (w - 3 * cw) / 4;
      o.cards.forEach((t, i) => {
        const col = i % 3, row = Math.floor(i / 3), cx = gx + cw / 2 + col * (cw + gx), y = 28 + row * (cw * 1.22 + 18);
        const f = o.found.includes(i), wrong = i === o.wrong;
        hit('s' + i, cx - cw / 2, y, cw, cw * 1.22);
        s += `<g class="${wrong ? 'hshake' : f ? 'hjump' : ''}">` + wordCard(cx, y, cw, t, f ? { mark: consAt(t, c.ch), markC: CONSC, ring: GREEN, tint: '#F2FBF1' } : wrong ? { ring: '#FF8A6B' } : {}) + `</g>`;
        if (f) s += check(cx + cw * 0.42, y + 4, 17);
      });
      return s;
    },
    right: (w) => {
      let s = T(w / 2, 66, '찾은 카드', 28, '#A86F3A');
      const n = total, tw = n > 3 ? 80 : 96, gap = (w - n * tw) / (n + 1);
      for (let i = 0; i < n; i++) { const cx = gap + tw / 2 + i * (tw + gap); s += i < o.found.length ? `<g class="hjump">${jamoCard(cx, 150, tw, c.ch, CONSC)}</g>` + check(cx + tw * 0.4, 150 - tw * 0.4, 14) : `<rect x="${r(cx - tw / 2)}" y="${r(150 - tw / 2)}" width="${tw}" height="${tw}" rx="20" fill="#FFF3E2" stroke="#EBD9C6" stroke-width="3" stroke-dasharray="8 6"/>` + T(cx, 162, '?', 36, '#D3BFA8'); }
      s += T(w / 2, 248, left ? `${o.found.length}장 찾았어요 · ${left}장 더!` : '다 찾았어요!', 24, SUB);
      if (o.tip) s += `<rect x="30" y="270" width="${r(w - 60)}" height="64" rx="18" fill="#FFF0EC"/>` + T(w / 2, 312, o.tip, o.tip.length > 16 ? 20 : 22, '#C0566C');
      s += helper(w, left ? ['글자마다', `${c.ch}${josa(c.name, '이', '가')} 있나 잘 봐!`] : ['잘 찾았어!'], 362, left ? '' : 'hpop');
      if (!left) s += bigBtn(w - 190, 400, 160, 58, GREEN, GREEN_SH, '다음', '', 'next');
      return s;
    },
  });
}
/** ④ 쓰기: 획 따라 쓰기 (두 번). 쓰는 칸 = hits.paper */
export function writeScreen(P, c, done, cur, phase, round) {
  const said = phase === 'done' ? ['잘 썼어요!', '열매를 거두자!'] : phase === 'again' ? ['잘 썼어요!', '한 번 더 써 볼까?'] : phase === 'oops' ? ['괜찮아!', '길을 따라 다시 써 봐'] : [c.how[Math.min(cur, c.how.length - 1)] || '천천히 써 봐!'];
  return problem(P, {
    title: title(c), kind: 'learn', step: 3, q: round ? `|${c.ch}|${josa(c.name, '을', '를')} 한 번 더 써 볼까? (2번째)` : `|${c.ch}|${josa(c.name, '을', '를')} 순서대로 따라 써 봐!`,
    left: (w) => {
      let s = `<rect x="14" y="14" width="${r(w - 28)}" height="447" rx="22" fill="#FFF3E2"/>`;
      const S = 320, cx = w / 2, cy = 250, k = S / 100, x0 = cx - S / 2, y0 = cy - S / 2;
      s += `<rect x="${r(x0 - 14)}" y="${r(y0 - 8)}" width="${r(S + 28)}" height="${r(S + 28)}" rx="26" fill="${SOIL}"/><rect x="${r(x0 - 14)}" y="${r(y0 - 14)}" width="${r(S + 28)}" height="${r(S + 28)}" rx="26" fill="${SOIL_LT}"/>`
        + `<rect x="${r(x0)}" y="${r(y0)}" width="${S}" height="${S}" rx="14" fill="#FFFDF5"/>`
        + `<path d="M${r(cx)} ${r(y0 + 10)} V${r(y0 + S - 10)} M${r(x0 + 10)} ${r(cy)} H${r(x0 + S - 10)}" stroke="#F3E1CC" stroke-width="2" stroke-dasharray="10 8"/>`;
      hit('paper', x0, y0, S, S);
      s += `<g transform="translate(${r(x0)} ${r(y0)}) scale(${r(k * 1000) / 1000})">`;
      c.strokes.forEach((d, i) => { s += `<path d="${d}" stroke="${i < done ? CONSC : '#ECE6DE'}" stroke-width="${i < done ? 10 : 14}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`; });
      if (cur < c.strokes.length && phase !== 'done' && phase !== 'again') {
        const d = c.strokes[cur], [sx, sy] = startOf(d), e = at(d, 0.9);
        s += `<path class="hglow" d="${d}" stroke="#FFE27A" stroke-width="18" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/><path d="${d}" stroke="#FF7A59" stroke-width="2.4" stroke-dasharray="5 4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
        s += `<g transform="translate(${r(e.x)} ${r(e.y)}) rotate(${r(e.ang)})"><path d="M-6 -6 L2 0 L-6 6" stroke="#FF7A59" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;
        s += `<circle cx="${r(sx)}" cy="${r(sy)}" r="6.5" fill="${GREEN}" stroke="#FFFFFF" stroke-width="1.2"/>` + `<text x="${r(sx)}" y="${r(sy + 2.6)}" text-anchor="middle" font-size="8" fill="#FFFFFF" class="h">${cur + 1}</text>`;
      }
      s += `<g class="wink"></g></g>`;
      [0, 1].forEach((i) => { const cx2 = x0 + S - 40 + i * 32, cy2 = y0 - 30, ok = i < round || (i === round && phase === 'done'); s += `<circle cx="${r(cx2)}" cy="${r(cy2)}" r="13" fill="${ok ? GREEN : i === round ? '#FFD84D' : '#F1E6DA'}"/>` + (ok ? check(cx2, cy2, 13) : T(cx2, cy2 + 6, String(i + 1), 16, i === round ? '#7A4E00' : '#BFA58A')); });
      return s;
    },
    right: (w) => {
      let s = jamoCard(76, 86, 92, c.ch, CONSC) + T(140, 82, c.name, 30, INK, 'start') + T(140, 116, `${c.strokes.length}번에 써요`, 22, SUB, 'start');
      s += `<rect x="30" y="160" width="${r(w - 60)}" height="140" rx="22" fill="#FFF6D6"/>` + T(w / 2, 194, '쓰는 순서', 22, '#A86F3A');
      const n = c.strokes.length, bw = Math.min(110, (w - 80) / n);
      c.strokes.forEach((d, i) => {
        const bx = w / 2 - (n * bw) / 2 + i * bw + bw / 2, sc = (bw - 34) / 100;
        s += `<g transform="translate(${r(bx - 50 * sc)} 206) scale(${r(sc * 1000) / 1000})">` + c.strokes.map((dd, j) => `<path d="${dd}" stroke="${j === i ? CONSC : j < i ? '#F2B4A6' : '#ECE6DE'}" stroke-width="${j === i ? 12 : 9}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join('') + `</g>`;
        s += `<circle cx="${r(bx - bw / 2 + 14)}" cy="212" r="11" fill="${i < done ? GREEN : i === cur ? '#FFD84D' : '#F1E6DA'}"/>` + T(bx - bw / 2 + 14, 217, String(i + 1), 14, i === cur ? '#7A4E00' : '#FFFFFF');
      });
      s += helper(w, said, 330, phase === 'done' ? 'hpop' : '');
      return s;
    },
  });
}

// ================= 가나다라 =================
/** o: { cons, n, total, opts, wrong, right, harvested:Set, tip } */
export function combineScreen(P, o) {
  const c = o.cons, cs = CONS.find((x) => x.ch === c);
  return problem(P, {
    title: '가나다라 밭', kind: `글자 ${o.n + 1} / ${o.total}`, color: SYL, colorSh: '#6A3FB0', q: `|${c}| 씨앗에 |ㅏ| 물을 주면 무슨 글자가 열릴까?`, hl: SYL,
    left: (w) => {
      let s = `<rect x="14" y="14" width="${r(w - 28)}" height="447" rx="22" fill="#FFE9D2"/>` + cloud(w * 0.78, 60, 0.9);
      s += `<ellipse cx="${r(w / 2)}" cy="410" rx="${r(w * 0.42)}" ry="40" fill="${SOIL}"/><ellipse cx="${r(w / 2)}" cy="402" rx="${r(w * 0.42)}" ry="40" fill="${SOIL_LT}"/>`;
      const cx = w / 2, ans = o.right >= 0 ? o.opts[o.right] : '?';
      s += `<g class="hgrow"><path d="M${r(cx)} 404 C${r(cx - 6)} 340 ${r(cx + 8)} 290 ${r(cx)} 236" stroke="#4FA35E" stroke-width="12" fill="none" stroke-linecap="round"/>`
        + `<path d="M${r(cx)} 330 q-60 -30 -80 -6 q40 26 80 6 Z" fill="${LEAF}"/><path d="M${r(cx)} 300 q60 -34 82 -8 q-40 28 -82 8 Z" fill="${LEAF_SH}"/>`
        + `<circle cx="${r(cx)}" cy="202" r="64" fill="${PERS_SH}"/><circle cx="${r(cx)}" cy="196" r="64" fill="${PERS}"/><path d="M${r(cx - 22)} 138 L${r(cx)} 150 L${r(cx + 22)} 138 L${r(cx + 12)} 132 L${r(cx)} 142 L${r(cx - 12)} 132 Z" fill="#4FA35E"/>` + hl(cx - 26, 170, 14, 8)
        + (o.right >= 0 ? `<g class="hpop">${BIG(cx, 222, ans, 72, '#FFFFFF')}</g>` : `<rect x="${r(cx - 38)}" y="156" width="76" height="76" rx="22" fill="#FFFFFF" opacity=".9"/>` + BIG(cx, 218, '?', 64, SYL)) + `</g>`;
      s += sparkle(cx + 80, 150, 1.3) + sparkle(cx - 86, 180, 1, '#FFD84D', 0.6);
      s += `<g transform="translate(${r(w * 0.16)} 250)"><rect x="-46" y="-60" width="92" height="110" rx="14" fill="#F2C7B0"/><rect x="-46" y="-66" width="92" height="110" rx="14" fill="#FFFFFF"/><path d="M-46 -40 H46" stroke="${CONSC}" stroke-width="5" stroke-dasharray="6 5"/>` + BIG(0, 20, c, 64, CONSC) + `</g>` + T(w * 0.16, 342, '자음 씨앗', 20, CONSC);
      s += `<g transform="translate(${r(w * 0.84)} 230) scale(-1 1)"><path d="M-40 -10 H30 V50 Q30 60 20 60 H-30 Q-40 60 -40 50 Z" fill="#3F8FD6"/><path d="M-40 -16 H30 V44 Q30 54 20 54 H-30 Q-40 54 -40 44 Z" fill="#5AAEF0"/><path d="M30 0 L66 -30" stroke="#5AAEF0" stroke-width="10" stroke-linecap="round"/><path d="M-40 4 q-26 0 -26 24 q0 18 26 16" stroke="#3F8FD6" stroke-width="7" fill="none"/>` + hl(-24, -6, 10, 4) + `</g>` + BIG(w * 0.84 + 5, 270, 'ㅏ', 46, '#FFFFFF') + T(w * 0.84, 342, '모음 물', 20, VOW);
      [0, 0.4, 0.8].forEach((d, i) => { s += `<path class="hdrop" style="animation-delay:${d}s" d="M${r(w * 0.84 - 74 - i * 9)} ${200 + i * 10} q6 10 0 14 q-6 -4 0 -14 Z" fill="#5AAEF0"/>`; });
      return s;
    },
    right: (w) => {
      const sz = w > 600 ? 130 : 104;
      let s = choices(w, 4, 30, sz, (cx, cy, z, i) => BIG(cx, cy + z * 0.24, o.opts[i], z * 0.62, SYL), o.right, o.wrong);
      const by = 30 + sz + 22;
      s += `<rect x="30" y="${by}" width="${r(w - 60)}" height="118" rx="22" fill="#F3ECFF"/>`;
      GANADA.forEach((t, i) => {
        const cx = 30 + (w - 60) * ((i % 7) + 0.5) / 7, cy = by + 32 + Math.floor(i / 7) * 54, got = o.harvested.has(t);
        s += got ? `<circle cx="${r(cx)}" cy="${cy}" r="22" fill="${PERS}"/>` + BIG(cx, cy + 9, t, 24, '#FFFFFF') : `<circle cx="${r(cx)}" cy="${cy}" r="22" fill="none" stroke="#D6C6F2" stroke-width="3" stroke-dasharray="6 5"/>` + BIG(cx, cy + 9, t, 22, '#D6C6F2');
      });
      s += helper(w, o.right >= 0 ? ['딩동댕!', `${o.opts[o.right]} 열매가 열렸어!`] : o.tip ? o.tip : [`${cs.sound} + 아 = ?`, '소리를 이어 봐!'], 336, o.right >= 0 ? 'hpop' : '');
      if (o.right >= 0) s += bigBtn(w - 180, 410, 150, 54, GREEN, GREEN_SH, '다음', '', 'next');
      return s;
    },
  });
}

// ================= 낱말 우체국: 준비 운동 =================
function warmHead(n, cur, done, timer, newSet, deck) {
  let g = closeBtn(58, 104, 30) + pill(104, 72, 300, 62, POST, POST_SH, '<g transform="translate(140 92)"><rect width="34" height="24" rx="4" fill="#FFFFFF"/><path d="M1 2 L17 14 L33 2" stroke="' + POST + '" stroke-width="3" fill="none"/></g>' + T(270, 115, '오늘의 준비 운동', 28, '#FFFFFF'));
  for (let i = 0; i < n; i++) {
    const x = 1084 - (n - 1 - i) * 44, on = i === cur, fill = i < done ? CORAL : on ? '#FFD84D' : '#F1DCC8';
    g += '<circle cx="' + r(x) + '" cy="104" r="' + (on ? 14 : 11) + '" fill="' + fill + '"/>';
    if (on) g += '<circle cx="' + r(x) + '" cy="104" r="20" fill="none" stroke="#FFD84D" stroke-width="3" opacity=".6"/>';
    if (newSet.has(deck[i]) && i >= done && !on) g += '<circle cx="' + r(x + 9) + '" cy="95" r="5" fill="' + YEL + '"/>';
  }
  if (timer) {
    g += '<rect x="744" y="132" width="340" height="10" rx="5" fill="#F1DCC8"/><rect class="htimer" x="744" y="132" width="340" height="10" rx="5" fill="' + CORAL + '" style="transform-origin:744px 137px;animation-duration:' + timer + 's"/>';
    g += T(1120, 172, Math.min(cur + 1, n) + ' / ' + n, 24, '#A86F3A', 'end');
  } else g += T(1120, 150, Math.min(cur + 1, n) + ' / ' + n, 24, '#A86F3A', 'end');
  return g;
}
function newBadge(x, y, s = 1) {
  return '<g transform="translate(' + r(x) + ' ' + r(y) + ') scale(' + s + ')"><rect x="-70" y="-22" width="140" height="44" rx="22" fill="' + YEL_SH + '" transform="translate(0 4)"/><rect x="-70" y="-22" width="140" height="44" rx="22" fill="' + YEL + '"/>'
    + '<path d="M-46 -12 L-42 -3 L-32 -2 L-40 4 L-37 14 L-46 8 L-55 14 L-52 4 L-60 -2 L-50 -3 Z" fill="#FFFFFF"/>' + T(12, 9, '새 낱말', 22, '#7A4E00') + '</g>';
}
const envelope = '<path d="M330 640 V420 L590 300 L850 420 V640 Z" fill="#F6D9B8"/><path d="M330 420 L590 560 L850 420 V640 H330 Z" fill="#FBE7CF"/>';
function roundBtn(cx, cy, R, c, sh, inner, id) {
  if (id) hit(id, cx - R - 8, cy - R - 8, R * 2 + 16, R * 2 + 16);
  return '<circle cx="' + r(cx) + '" cy="' + r(cy + R * 0.1) + '" r="' + R + '" fill="' + sh + '"/><circle cx="' + r(cx) + '" cy="' + r(cy) + '" r="' + R + '" fill="' + c + '"/>' + hl(cx - R * 0.25, cy - R * 0.5, R * 0.45, R * 0.18, 0.35) + inner;
}
const chevron = (cx, cy, s, dir, c) => '<path d="M' + r(cx - 8 * s * dir) + ' ' + r(cy - 16 * s) + ' L' + r(cx + 8 * s * dir) + ' ' + r(cy) + ' L' + r(cx - 8 * s * dir) + ' ' + r(cy + 16 * s) + '" stroke="' + c + '" stroke-width="' + r(7 * s) + '" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
const replayIc = (cx, cy, s, c) => '<path d="M' + r(cx + 12 * s) + ' ' + r(cy - 8 * s) + ' A' + r(15 * s) + ' ' + r(15 * s) + ' 0 1 0 ' + r(cx + 14 * s) + ' ' + r(cy + 6 * s) + '" stroke="' + c + '" stroke-width="' + r(5 * s) + '" fill="none" stroke-linecap="round"/><path d="M' + r(cx + 4 * s) + ' ' + r(cy - 16 * s) + ' L' + r(cx + 15 * s) + ' ' + r(cy - 9 * s) + ' L' + r(cx + 5 * s) + ' ' + r(cy - 1 * s) + '" fill="' + c + '"/>';
function warmScene(P, fn) {
  const W = P ? 1180 : 844, H = P ? 820 : 390, s = P ? 1 : 0.46, ox = P ? 0 : (W - 1180 * s) / 2;
  const inner = inPX(ox, 0, s, fn);
  return bgPost(W, H, P) + '<g transform="translate(' + r(ox) + ' 0) scale(' + s + ')">' + inner + '</g>';
}
/** 준비 운동. o: { deck, newSet:Set, phase: 'start'|'auto'|'manual'|'end', i, ms } */
export function warmup(P, o) {
  const { deck, newSet, i } = o, n = deck.length;
  return warmScene(P, () => {
    if (o.phase === 'start') {
      let g = warmHead(n, 0, 0, 0, newSet, deck) + envelope;
      hit('card', 425, 190, 330, 400);
      g += '<g class="hbob">' + wordCard(590, 190, 330, deck[0]) + '</g>' + spk(800, 230, 38);
      g += sparkle(400, 220, 1.5) + sparkle(800, 330, 1.1, '#FF8FB3', 0.6);
      g += bubble(50, 250, 320, 76, ['시작을 누르면', '카드가 휙휙 넘어가!'], 25, 'down') + pento(80, 400, 120, 'hbob');
      g += '<rect x="66" y="600" width="250" height="46" rx="23" fill="#FFFFFF" opacity=".9"/>' + T(191, 631, `오늘 ${n}장 · 새 낱말 ${newSet.size}장`, 21, '#A86F3A');
      g += '<g class="hpop">' + bigBtn(420, 668, 340, 104, GREEN, GREEN_SH, '시작', '<circle cx="520" cy="720" r="30" fill="#FFFFFF" opacity=".25"/>' + playTri(522, 720, 1.4), 'start') + '</g>';
      hit('manual', 796, 676, 268, 108);
      g += pill(800, 680, 260, 96, '#FFFFFF', '#E3C9B0', '<g transform="translate(838 728)"><rect x="-14" y="-18" width="28" height="36" rx="6" fill="none" stroke="' + POST + '" stroke-width="4"/><path d="M-6 -6 H6 M-6 2 H6" stroke="' + POST + '" stroke-width="3.4" stroke-linecap="round"/></g>' + T(948, 739, '한 장씩 보기', 26, INK));
      return g;
    }
    if (o.phase === 'end') {
      let g = warmHead(n, n, n, 0, newSet, deck);
      deck.forEach((w, k) => {
        const cx = 590 + ((k % 4) - 1.5) * 160, y = 178 + Math.floor(k / 4) * 190;
        g += '<g transform="rotate(' + ((k % 2 ? 1 : -1) * 3) + ' ' + cx + ' ' + (y + 80) + ')">' + wordCard(cx, y, 128, w) + check(cx + 52, y + 8, 15, CORAL) + '</g>';
      });
      g += sparkle(250, 230, 1.6) + sparkle(940, 210, 1.3, '#FF8FB3', 0.5) + sparkle(960, 480, 1.1, '#FFD84D', 0.9) + sparkle(230, 470, 1.1, '#7FC9F0', 0.3);
      g += pento(40, 566, 120, 'hpop') + bubble(176, 560, 300, 76, [`${n}장 다 봤어! 최고!`], 27);
      hit('again', 296, 672, 298, 112);
      g += pill(300, 676, 290, 100, '#FFFFFF', '#E3C9B0', replayIc(354, 726, 1.3, POST) + T(470, 737, '한 번 더 볼까?', 28, POST));
      g += '<g class="hpop">' + bigBtn(616, 676, 380, 100, GREEN, GREEN_SH, '확인하러 가자!', arrowR(668, 726, 1.2), 'check') + '</g>';
      return g;
    }
    const word = deck[i], isNew = newSet.has(word);
    let g = warmHead(n, i, i, o.phase === 'auto' ? o.ms / 1000 : 0, newSet, deck) + envelope;
    if (i >= 2) g += '<g transform="rotate(-12 230 430)" opacity=".85">' + wordCard(230, 340, 140, deck[i - 2]) + '</g>';
    if (i >= 1) g += '<g transform="rotate(-6 260 420)" opacity=".95">' + wordCard(262, 320, 150, deck[i - 1]) + '</g>';
    if (o.phase === 'auto' && i + 1 < n) g += '<g transform="rotate(7 820 420)" opacity=".9">' + wordCard(840, 250, 250, deck[i + 1]) + '</g>';
    hit('card', 400, 170, 380, 440);
    g += '<g class="hwin">' + wordCard(590, 190, 330, word, { ring: o.phase === 'manual' ? YEL : null }) + (isNew ? newBadge(700, 206) : '') + '</g>';
    if (o.phase === 'auto') {
      g += '<g class="hglow"><circle cx="590" cy="670" r="52" fill="#FFD9C2"/></g>' + spk(590, 670, 38, null);
      g += pento(70, 560, 110, 'hbob') + bubble(196, 590, 30 + word.length * 34 + 40, 70, [word + '!'], 30);
      g += roundBtn(1100, 730, 50, '#FFFFFF', '#E3C9B0', '<rect x="1084" y="712" width="11" height="36" rx="4" fill="' + SUB + '"/><rect x="1105" y="712" width="11" height="36" rx="4" fill="' + SUB + '"/>', 'pause');
      return g;
    }
    g += spk(800, 300, 38);
    if (i > 0) g += roundBtn(330, 400, 58, '#FFFFFF', '#E3C9B0', chevron(330, 400, 1.3, -1, POST), 'prev');
    g += roundBtn(850, 400, 58, POST, POST_SH, chevron(852, 400, 1.3, 1, '#FFFFFF'), 'next');
    g += '<g opacity=".85"><path d="M480 632 h-34 m0 0 l12 -10 m-12 10 l12 10 M700 632 h34 m0 0 l-12 -10 m12 10 l-12 10" stroke="#A86F3A" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' + T(590, 641, '밀어서 넘겨도 돼', 24, '#A86F3A') + '</g>';
    g += pento(70, 560, 110, 'hbob') + bubble(196, 560, 230, 70, ['천천히 봐도 돼!'], 26);
    g += bigBtn(450, 676, 300, 100, GREEN, GREEN_SH, '다시 자동', playTri(500, 726, 1.2), 'auto');
    return g;
  });
}

// ================= 낱말 우체국: 확인 · 낱말 맞추기 =================
/** 준비 운동 확인: 그림 보고 낱말 고르기. o: { word, opts, wrong, right, n, total, tip } */
export function checkScreen(P, o) {
  return problem(P, {
    bg: 'post', title: '준비 운동 확인', kind: `확인 ${o.n + 1} / ${o.total}`, color: POST, colorSh: POST_SH, q: '그림에 맞는 |낱말|을 골라 봐!', hl: POST,
    left: (w) => {
      let s = `<rect x="14" y="14" width="${r(w - 28)}" height="447" rx="22" fill="${PIC[o.word] || '#FFEFF5'}"/>` + sparkle(w * 0.2, 90, 1.4) + sparkle(w * 0.8, 120, 1, '#FF8FB3', 0.5);
      s += `<g class="hbob">${ART[o.word](w / 2, 330, 2.4)}</g>`;
      s += spk(w - 70, 70, 34);
      s += `<rect x="${r(w / 2 - 110)}" y="390" width="220" height="48" rx="24" fill="#FFFFFF"/>` + T(w / 2, 423, o.right >= 0 ? o.word + '!' : '무엇일까?', 24, '#C0566C');
      return s;
    },
    right: (w) => {
      const bw = (w - 90) / 2, bh = 108; let s = '';
      o.opts.forEach((t, i) => {
        const x = 30 + (i % 2) * (bw + 30), y = 36 + Math.floor(i / 2) * (bh + 26), sel = i === o.right, bad = i === o.wrong;
        hit('c' + i, x, y, bw, bh + 7);
        s += `<g class="${bad ? 'hshake' : sel ? 'hjump' : ''}"><rect x="${r(x)}" y="${y + 7}" width="${r(bw)}" height="${bh}" rx="26" fill="${sel ? '#7FD69A' : bad ? '#F5B7A6' : '#EBD9C6'}"/><rect x="${r(x)}" y="${y}" width="${r(bw)}" height="${bh}" rx="26" fill="${sel ? '#E9FBEF' : bad ? '#FFF0EC' : '#FFFFFF'}"/>`;
        if (sel) s += `<rect x="${r(x)}" y="${y}" width="${r(bw)}" height="${bh}" rx="26" fill="none" stroke="${GREEN}" stroke-width="5"/>` + check(x + bw - 24, y + 22, 15);
        s += BIG(x + bw / 2, y + bh * 0.68, t, t.length > 2 ? 42 : 50, INK) + '</g>';
      });
      s += helper(w, o.right >= 0 ? ['맞았어!', `${o.word}!`] : o.tip ? o.tip : ['그림을 잘 보고', '골라 봐!'], 320, o.right >= 0 ? 'hpop' : '');
      if (o.right >= 0) s += bigBtn(w - 180, 410, 150, 54, GREEN, GREEN_SH, '다음', '', 'next');
      return s;
    },
  });
}
/** 낱말 맞추기: 빈칸 글자 고르기. o: { word, blank, opts, wrong, right, n, total, tip } */
export function fillScreen(P, o) {
  const syl = [...o.word];
  return problem(P, {
    bg: 'post', title: '낱말 맞추기', kind: `문제 ${o.n + 1} / ${o.total}`, color: POST, colorSh: POST_SH, q: '그림을 보고 |빈칸|에 들어갈 글자를 골라 봐!', hl: POST,
    left: (w) => {
      let s = `<rect x="14" y="14" width="${r(w - 28)}" height="447" rx="22" fill="#FFF3E2"/>`;
      s += `<rect x="${r(w / 2 - 170)}" y="44" width="340" height="230" rx="24" fill="#F6D9B8"/><rect x="${r(w / 2 - 170)}" y="38" width="340" height="230" rx="24" fill="#FFFFFF"/><path d="M${r(w / 2 - 170)} 60 L${r(w / 2)} 150 L${r(w / 2 + 170)} 60" stroke="#F6D9B8" stroke-width="4" fill="none"/>`;
      s += `<g class="hbob">${ART[o.word](w / 2, 250, 1.9)}</g>`;
      s += spk(w / 2 + 140, 70, 28);
      const n = syl.length, bs = n > 2 ? 110 : 130, gap = 26, bx = w / 2 - (n * bs + (n - 1) * gap) / 2, by = 310;
      syl.forEach((t, i) => {
        const x = bx + i * (bs + gap);
        if (i === o.blank && o.right < 0) s += `<rect class="hglow" x="${r(x - 6)}" y="${by - 6}" width="${bs + 12}" height="${bs + 12}" rx="30" fill="#FFE27A"/><rect x="${r(x)}" y="${by}" width="${bs}" height="${bs}" rx="26" fill="#FFFFFF" stroke="${POST}" stroke-width="4" stroke-dasharray="10 7"/>` + BIG(x + bs / 2, by + bs * 0.7, '?', bs * 0.57, POST);
        else s += `<rect x="${r(x)}" y="${by + 7}" width="${bs}" height="${bs}" rx="26" fill="${i === o.blank ? '#7FD69A' : '#EBD9C6'}"/><rect x="${r(x)}" y="${by}" width="${bs}" height="${bs}" rx="26" fill="${i === o.blank ? '#E9FBEF' : '#FFFFFF'}"/>` + BIG(x + bs / 2, by + bs * 0.74, t, bs * 0.66, i === o.blank ? GREEN_SH : INK);
      });
      return s;
    },
    right: (w) => {
      const sz = w > 600 ? 150 : 112;
      let s = choices(w, 4, 50, sz, (cx, cy, z, i) => BIG(cx, cy + z * 0.24, o.opts[i], z * 0.62, INK), o.right, o.wrong);
      s += helper(w, o.right >= 0 ? ['딩동댕!', `${o.word}!`] : o.tip ? o.tip : ['그림 이름을', '소리 내어 말해 봐!'], 300, o.right >= 0 ? 'hpop' : '');
      if (o.right >= 0) s += bigBtn(w - 180, 410, 150, 54, GREEN, GREEN_SH, '다음', '', 'next');
      return s;
    },
  });
}

// ================= 보상 =================
/** 글자 열매 바구니. o: { learned: string[], fresh: 자음|null, syl: number, mode: 'reward'|'view' } */
export function basket(P, o) {
  const W = P ? 1180 : 844, H = P ? 820 : 390;
  let g = bgGarden(W, H, P);
  const s = P ? 1 : 0.46;
  const inner = inPX(W / 2 - 590 * s, 0, s, () => {
    let t = '';
    t += T(590, 130, o.fresh ? `${o.fresh} 열매를 거뒀어요!` : '내 글자 열매 바구니', 54, '#A86F3A');
    t += `<path d="M330 430 H850 L800 650 Q795 670 775 670 H405 Q385 670 380 650 Z" fill="#A86F3A"/><path d="M330 420 H850 L804 636 Q799 656 779 656 H401 Q381 656 376 636 Z" fill="#C98B5A"/>`;
    for (let k = 0; k < 5; k++) t += `<path d="M${350 + k * 4} ${470 + k * 38} H${830 - k * 4}" stroke="#A86F3A" stroke-width="6" opacity=".7"/>`;
    t += `<path d="M380 430 Q590 230 800 430" stroke="#A86F3A" stroke-width="18" fill="none" stroke-linecap="round"/>`;
    const list = o.learned.filter((c) => c !== o.fresh);
    list.forEach((c, k) => {
      const row = k < 7 ? 0 : 1, col = row ? k - 7 : k, cnt = row ? list.length - 7 : Math.min(7, list.length);
      const cx = 590 + (col - (cnt - 1) / 2) * 66, cy = 420 + (row ? 70 : 0);
      const [c1, c2] = FRUITC[CONS_LIST.indexOf(c) % FRUITC.length];
      t += fruit(cx, cy, 30, c, c1, c2);
    });
    if (o.fresh) {
      t += `<g class="hpop">${fruit(640, 286, 74, o.fresh)}</g>`;
      for (let k = 0; k < 7; k++) { const a = Math.PI * (1.02 + k * 0.16); t += `<path d="M${r(640 + Math.cos(a) * 96)} ${r(286 + Math.sin(a) * 96)} L${r(640 + Math.cos(a) * 124)} ${r(286 + Math.sin(a) * 124)}" stroke="#FFD84D" stroke-width="8" stroke-linecap="round"/>`; }
      t += `<text x="400" y="290" font-size="62" class="h" fill="${CORAL_SH}" transform="rotate(-10 400 290)">쏙!</text>`;
    } else if (!o.learned.length) t += T(590, 330, '아직 비어 있어요', 34, SUB);
    t += sparkle(380, 360, 1.6) + sparkle(840, 330, 1.4, '#FF8FA3', 0.5);
    t += T(590, 712, `자음 열매 ${o.learned.length}개 · 가나다라 글자 ${o.syl}개`, 30, INK);
    return t;
  });
  g += `<g transform="translate(${r(W / 2 - 590 * s)} 0) scale(${s})">${inner}</g>`;
  if (P) {
    g += closeBtn(58, 104, 30);
    g += pento(70, 560, 120, 'hbob') + bubble(30, 460, 250, 70, o.fresh ? '바구니가 무거워졌어!' : '열매를 더 모아 보자!', 22, 'down');
    g += bigBtn(990, 726, 160, 66, GREEN, GREEN_SH, o.mode === 'reward' ? '계속하기' : '텃밭으로', '', 'more');
  } else {
    g += closeBtn(34, 42, 20);
    g += pento(24, 250, 64);
    g += bigBtn(700, 318, 124, 46, GREEN, GREEN_SH, o.mode === 'reward' ? '계속' : '텃밭으로', '', 'more');
  }
  return g;
}
/** 우표 모음첩. o: { tab, stamps: Record<낱말, 날>, fresh: Set } */
export function stampBook(P, o) {
  const total = TABS.reduce((a, t) => a + t.list.length, 0), have = Object.keys(o.stamps).length;
  let g = bgPost(P ? 1180 : 844, P ? 820 : 390, P) + topBar(P, '내 우표 모음첩', `우표 ${have} / ${total}`, 0, POST, POST_SH);
  const stamp = (cx, cy, sz, word, tint, fresh) => {
    const n = 9, x0 = cx - sz / 2, y0 = cy - sz * 0.6, ww = sz, hh = sz * 1.2;
    let d = `M${r(x0)} ${r(y0)}`;
    for (let i = 0; i < n; i++) d += ` h${r(ww / n / 2)} a${r(ww / n / 4)} ${r(ww / n / 4)} 0 0 0 ${r(ww / n / 2)} 0`;
    for (let i = 0; i < n + 2; i++) d += ` v${r(hh / (n + 2) / 2)} a${r(hh / (n + 2) / 4)} ${r(hh / (n + 2) / 4)} 0 0 0 0 ${r(hh / (n + 2) / 2)}`;
    for (let i = 0; i < n; i++) d += ` h${r(-ww / n / 2)} a${r(ww / n / 4)} ${r(ww / n / 4)} 0 0 0 ${r(-ww / n / 2)} 0`;
    for (let i = 0; i < n + 2; i++) d += ` v${r(-hh / (n + 2) / 2)} a${r(hh / (n + 2) / 4)} ${r(hh / (n + 2) / 4)} 0 0 0 0 ${r(-hh / (n + 2) / 2)}`;
    d += ' Z';
    if (!word) return `<path d="${d}" fill="none" stroke="#E2CDB0" stroke-width="3" stroke-dasharray="7 5"/>` + BIG(cx, cy + sz * 0.14, '?', sz * 0.42, '#E2CDB0');
    let p = `<g class="${fresh ? 'hpop' : ''}"><g transform="rotate(${(word.length % 3) * 3 - 3} ${r(cx)} ${r(cy)})"><path d="${d}" fill="#EBD9C6" transform="translate(0 5)"/><path d="${d}" fill="#FFFFFF"/><rect x="${r(x0 + sz * 0.1)}" y="${r(y0 + sz * 0.1)}" width="${r(sz * 0.8)}" height="${r(sz * 0.72)}" rx="${r(sz * 0.08)}" fill="${tint}"/>`;
    p += ART[word](cx, y0 + sz * 0.76, sz / 140) + BIG(cx, y0 + hh - sz * 0.12, word, sz * (word.length > 2 ? 0.17 : 0.2), INK) + `</g>`;
    if (fresh) p += `<g transform="translate(${r(cx + sz * 0.42)} ${r(y0 + 4)})"><rect x="-30" y="-16" width="60" height="30" rx="15" fill="${YEL}"/>` + T(0, 6, '새로!', 17, '#7A4E00') + `</g>`;
    return p + `</g>`;
  };
  const book = (w, h) => {
    let s = '';
    const tw = Math.min(200, (w - 80) / TABS.length - 8);
    TABS.forEach((t, i) => { const x = 40 + i * (tw + 8); hit('t' + i, x, 0, tw, 56); s += `<rect x="${r(x)}" y="8" width="${r(tw)}" height="44" rx="14" fill="${i === o.tab ? POST : '#F6E4D2'}"/>` + T(x + tw / 2, 38, `${t.t} ${t.list.filter((wd) => o.stamps[wd]).length}/${t.list.length}`, 21, i === o.tab ? '#FFFFFF' : '#A86F3A'); });
    const bx = 30, bw = w - 60, by = 66, bh = h - 86;
    s += `<rect x="${bx}" y="${by + 10}" width="${bw}" height="${bh}" rx="26" fill="#3F8FD6"/><rect x="${bx + 10}" y="${by}" width="${bw / 2 - 12}" height="${bh}" rx="20" fill="#FFF9EE"/><rect x="${bx + bw / 2 + 2}" y="${by}" width="${bw / 2 - 12}" height="${bh}" rx="20" fill="#FFF9EE"/><rect x="${bx + bw / 2 - 8}" y="${by}" width="16" height="${bh}" fill="#EADBC2"/>`;
    const tints = ['#FFEFF5', '#FFF3DA', '#E3F2FF', '#EAF7E4', '#F1ECFA'];
    const list = TABS[o.tab].list, slots = Math.max(6, Math.ceil(list.length / 6) * 6);
    for (let i = 0; i < Math.min(12, slots); i++) {
      const wd = list[i];
      const page = i < 6 ? 0 : 1, k = i % 6, col = k % 3, row = Math.floor(k / 3);
      const pw = bw / 2 - 12, px = page ? bx + bw / 2 + 2 : bx + 10, cx = px + pw * (0.2 + col * 0.3), cy = by + bh * (0.3 + row * 0.44), sz = Math.min(124, pw * 0.25, bh * 0.28);
      s += stamp(cx, cy, sz, wd && o.stamps[wd] ? wd : '', tints[i % 5], wd && o.fresh.has(wd));
    }
    s += `<g transform="translate(${bx + bw - 90} ${by + bh - 80}) rotate(-14)"><circle r="46" fill="none" stroke="${POST}" stroke-width="5" opacity=".6"/><circle r="36" fill="none" stroke="${POST}" stroke-width="2.5" opacity=".6"/>` + BIG(0, 9, '낱말', 24, POST) + `</g>`;
    return s;
  };
  if (P) g += `<g transform="translate(60 150)">${inPX(60, 150, 1, () => book(1060, 640))}</g>`;
  else g += `<g transform="translate(14 74) scale(.47)">${inPX(14, 74, 0.47, () => book(1740, 650))}</g>`;
  if (P) g += bigBtn(960, 740, 190, 62, GREEN, GREEN_SH, o.fresh.size ? '계속하기' : '우체국으로', '', 'more');
  else g += bigBtn(706, 330, 124, 46, GREEN, GREEN_SH, o.fresh.size ? '계속' : '우체국', '', 'more');
  return g;
}

// ================= 우체국 입구 =================
/** 낱말 우체국 들어가는 화면: 준비 운동 / 낱말 맞추기 / 우표 모음첩. o: { warmDone, stamps, say } */
export function postEntry(P, o) {
  const W = P ? 1180 : 844, H = P ? 820 : 390;
  let g = bgPost(W, H, P);
  if (P) g += closeBtn(58, 104, 30) + pill(104, 72, 236, 62, POST, POST_SH, T(222, 115, '낱말 우체국', 30, '#FFFFFF'));
  else g += closeBtn(34, 42, 20) + pill(62, 22, 160, 42, POST, POST_SH, T(142, 51, '낱말 우체국', 20, '#FFFFFF'));
  const s = P ? 1 : 0.46, ox = P ? 0 : (W - 1180 * s) / 2, oy = P ? 0 : -10;
  const inner = inPX(ox, oy, s, () => {
    let t = pento(84, 152, 100, 'hbob') + bubble(206, 170, 430, 80, o.say, 26);
    const cards = [
      { id: 'warm', t: '오늘의 준비 운동', sub: o.warmDone ? '오늘 다 봤어요! 또 봐도 돼요' : '낱말 카드 8장 휙휙!', c: POST, sh: POST_SH, word: '나비', badge: o.warmDone ? '✓' : '매일' },
      { id: 'fill', t: '낱말 맞추기', sub: '빈칸에 글자를 쏙!', c: '#3F8FD6', sh: '#2E6FB0', word: '포도', badge: '' },
      { id: 'book', t: '우표 모음첩', sub: `우표 ${o.stamps}장 모았어요`, c: '#8A5BD6', sh: '#6A3FB0', word: '사자', badge: '' },
    ];
    cards.forEach((k, i) => {
      const x = 80 + i * 350, y = 320, w = 320, h = 400;
      hit(k.id, x, y, w, h + 8);
      t += `<g class="${i === 0 && !o.warmDone ? 'hglowc' : ''}">` + card(x, y, w, h, '#FFFFFF', 30, '#E3C9B0') + `<rect x="${x}" y="${y}" width="${w}" height="70" rx="30" fill="${k.c}"/><rect x="${x}" y="${y + 40}" width="${w}" height="30" fill="${k.c}"/>` + T(x + w / 2, y + 48, k.t, 30, '#FFFFFF');
      t += `<rect x="${x + 40}" y="${y + 92}" width="${w - 80}" height="200" rx="22" fill="${PIC[k.word]}"/>` + ART[k.word](x + w / 2, y + 270, 1.6);
      t += T(x + w / 2, y + 340, k.sub, 24, INK);
      t += `<rect x="${x + 60}" y="${y + 356}" width="${w - 120}" height="0"/>`;
      if (k.badge) t += `<circle cx="${x + w - 26}" cy="${y + 18}" r="30" fill="${k.badge === '✓' ? GREEN : YEL}"/>` + T(x + w - 26, y + 27, k.badge, 24, k.badge === '✓' ? '#FFFFFF' : '#7A4E00');
      t += `</g>`;
    });
    return t;
  });
  g += `<g transform="translate(${r(ox)} ${oy}) scale(${s})">${inner}</g>`;
  return g;
}
