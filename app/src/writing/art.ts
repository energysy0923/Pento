// 글씨 공방 그림: design/generators/writing.js(시안)를 앱용으로 옮김. 상태(고른 레벨·만난 친구·쓴 획…)를 받아 SVG 문자열을 만든다.
// 광택 스타일: 진한 외곽선 없음, 평면색 + 음영 + 흰 하이라이트, Jua. 공방 안: 민트 타공판, 빨랫줄 종이, 창문, 작업대.
import { CHARS } from '../chars';
import { r, textW } from '../problems/kit';
import { gslice } from '../problems/art/toast';
import { breadAt, breadFit, problemBread } from '../rewards/breads';
import { at, DIG, startOf, endOf, samples } from './digits';

export const E = '#2E2A3A', INK = '#2B3560';
export const BLUE = '#5AAEF0', BLUE_SH = '#3F8FD6', GREEN = '#4CC36E', GREEN_SH = '#34A055', YEL = '#FFC845', YEL_SH = '#E2A62A';
export type Dev = 'pad' | 'phone';
export const WH = (P: boolean) => (P ? [1180, 820] : [844, 390]);

export const DEFS = `<defs>
<pattern id="wpeg" width="28" height="28" patternUnits="userSpaceOnUse"><circle cx="14" cy="14" r="2.4" fill="#C3E6DA"/></pattern>
<pattern id="wgrid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0 H0 V24" fill="none" stroke="#E2F1EC" stroke-width="1.4"/></pattern>
<linearGradient id="wrb" x1="0" y1="0" x2="100" y2="140" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FF6B6B"/><stop offset=".2" stop-color="#FF9F43"/><stop offset=".4" stop-color="#FFD43B"/><stop offset=".6" stop-color="#51CF66"/><stop offset=".8" stop-color="#4DABF7"/><stop offset="1" stop-color="#9775FA"/></linearGradient>
<linearGradient id="wrbh" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FF6B6B"/><stop offset=".25" stop-color="#FFD43B"/><stop offset=".5" stop-color="#51CF66"/><stop offset=".75" stop-color="#4DABF7"/><stop offset="1" stop-color="#9775FA"/></linearGradient>
<radialGradient id="wsoft"><stop offset="0" stop-color="#FFF4B8" stop-opacity=".95"/><stop offset="1" stop-color="#FFF4B8" stop-opacity="0"/></radialGradient>
</defs>`;

/** 배경: 민트 타공판 벽 + 빨랫줄에 건 숫자 그림 종이 + 작은 창·화분 + 자작나무 작업대 */
export function bg(W: number, H: number, P: boolean) {
  const deskY = P ? 742 : 362;
  let g = `<rect width="${W}" height="${H}" fill="#E4F5EF"/><rect width="${W}" height="${deskY}" fill="url(#wpeg)"/>`;
  g += `<rect y="${deskY}" width="${W}" height="${H - deskY}" fill="#8FD9C5"/><rect y="${deskY}" width="${W}" height="${P ? 14 : 7}" fill="#F6E6C8"/><rect y="${deskY + (P ? 14 : 7)}" width="${W}" height="${P ? 5 : 3}" fill="#E2CFA8"/>`;
  const dw = P ? 260 : 190, dy0 = deskY + (P ? 30 : 13), dh = H - deskY - (P ? 42 : 18);
  if (dh > 10) for (let x = P ? 40 : 20; x + dw < W; x += dw + (P ? 30 : 20)) g += `<rect x="${x}" y="${dy0}" width="${dw}" height="${dh}" rx="${P ? 12 : 6}" fill="#A6E4D3"/><rect x="${x + dw / 2 - (P ? 22 : 12)}" y="${dy0 + dh / 2 - (P ? 5 : 2.5)}" width="${P ? 44 : 24}" height="${P ? 10 : 5}" rx="${P ? 5 : 2.5}" fill="#FFFFFF"/>`;
  const cols = ['#FF7A59', '#4DABF7', '#51CF66', '#9775FA', '#FFB020', '#FF6B9A'];
  const top = P ? 10 : 3, endX = P ? W - 250 : W + 10, sag = P ? 9 : 5;
  g += `<path d="M-10 ${top} Q${endX / 2} ${top + sag * 2} ${endX} ${top}" stroke="#9C7A58" stroke-width="${P ? 2.4 : 1.4}" fill="none"/>`;
  let i = 0;
  for (let x = P ? 40 : 22; x < endX - 20; x += P ? 74 : 58, i++) {
    const t = (x + 10) / (endX + 10), yy = top + sag * 2 * 2 * t * (1 - t);
    const rot = i % 2 ? 5 : -5, c = cols[i % 6];
    g += `<g transform="translate(${r(x)} ${r(yy)}) scale(${P ? 0.86 : 0.34}) rotate(${rot})"><rect x="-20" y="4" width="40" height="46" rx="4" fill="#DCEFE8"/><rect x="-21" y="2" width="40" height="46" rx="4" fill="#FFFFFF"/><text x="-1" y="38" text-anchor="middle" font-size="30" fill="${c}" class="h">${(i % 9) + 1}</text><rect x="-4" y="-6" width="7" height="16" rx="2" fill="${['#FFC845', '#FF9EC4', '#7FD6C2'][i % 3]}"/></g>`;
  }
  if (P) {
    const wx = W - 214, wy = 6;
    g += `<rect x="${wx}" y="${wy}" width="120" height="58" rx="12" fill="#FFFFFF"/><rect x="${wx + 7}" y="${wy + 6}" width="106" height="46" rx="8" fill="#BFE6FF"/><g transform="translate(${wx + 40} ${wy + 26})"><circle r="8" fill="#FFFFFF"/><circle cx="10" cy="3" r="7" fill="#FFFFFF"/><circle cx="-9" cy="4" r="6" fill="#FFFFFF"/></g><circle cx="${wx + 92}" cy="${wy + 20}" r="8" fill="#FFE066"/><path d="M${wx + 60} ${wy + 6} V${wy + 52} M${wx + 7} ${wy + 29} H${wx + 113}" stroke="#FFFFFF" stroke-width="4"/>`;
    g += `<g transform="translate(${wx + 150} ${wy + 58})"><path d="M-14 -20 H14 L10 0 H-10 Z" fill="#FF9F7A"/><path d="M0 -20 C-2 -30 -10 -34 -14 -30 C-10 -26 -4 -24 0 -20 Z M0 -20 C2 -32 12 -36 16 -30 C12 -26 6 -24 0 -20 Z" fill="#6CC046"/></g>`;
  }
  return g;
}

export const pencilIcon = (c = '#FFC845', s = 1) => `<g transform="scale(${s}) rotate(40)"><rect x="-5" y="-16" width="10" height="22" rx="2" fill="${c}"/><rect x="1.5" y="-16" width="3.5" height="22" fill="#000" opacity=".12"/><path d="M-5 6 L5 6 L0 16 Z" fill="#F2CF9B"/><path d="M-1.8 12.4 L1.8 12.4 L0 16 Z" fill="${E}"/><rect x="-5" y="-20" width="10" height="5" rx="2" fill="#F7A9A2"/></g>`;

/** 펜토 (mood: '' | 'talk' | 'x-oops' | 'x-happy') */
export function pento(x: number, y: number, w: number, mood = '') {
  const h = w * 170 / 120;
  return `<g class="wrc ${mood}"><svg x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${r(h)}" viewBox="0 0 120 170" overflow="visible"><g class="body">${CHARS.pento.inner}</g></svg></g>`;
}
export function bubble(x: number, y: number, w: number, h: number, text: string | string[], fs: number, tail = 'left', color = INK) {
  const tl = tail === 'left' ? `<path d="M${x + 2} ${y + h * 0.42} L${x - 16} ${y + h * 0.58} L${x + 4} ${y + h * 0.66} Z" fill="#FFFFFF"/>`
    : tail === 'down' ? `<path d="M${x + 30} ${y + h - 2} L${x + 24} ${y + h + 16} L${x + 48} ${y + h - 2} Z" fill="#FFFFFF"/>` : '';
  const lines = (Array.isArray(text) ? text : [text]).filter(Boolean);
  const lh = fs * 1.25, ty = y + h / 2 - (lines.length - 1) * lh / 2 + fs * 0.36;
  return `<rect x="${x}" y="${y + 4}" width="${w}" height="${h}" rx="${Math.min(28, h / 2)}" fill="#C9D6E6" opacity=".55"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.min(28, h / 2)}" fill="#FFFFFF"/>${tl}`
    + lines.map((l, k) => `<text x="${x + w / 2}" y="${r(ty + k * lh)}" text-anchor="middle" font-size="${fs}" fill="${color}" class="h">${l}</text>`).join('');
}
export function pill(x: number, y: number, w: number, h: number, c: string, sh: string, inner: string) {
  return `<rect x="${x}" y="${y + 5}" width="${w}" height="${h}" rx="${h / 2}" fill="${sh}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${c}"/><rect x="${x + h * 0.3}" y="${y + h * 0.12}" width="${w - h * 0.6}" height="${h * 0.2}" rx="${h * 0.1}" fill="#FFFFFF" opacity=".35"/>${inner}`;
}
export function card(x: number, y: number, w: number, h: number, fill = '#FFFFFF', rad = 28, sh = '#C9D6E6') {
  return `<rect x="${x}" y="${y + 6}" width="${w}" height="${h}" rx="${rad}" fill="${sh}" opacity=".6"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rad}" fill="${fill}"/>`;
}
export function closeBtn(cx: number, cy: number, R: number, back = false) {
  const m = back ? `<path d="M${cx + R * 0.12} ${cy - R * 0.32} L${cx - R * 0.2} ${cy} L${cx + R * 0.12} ${cy + R * 0.32}" stroke="#C08A5A" stroke-width="${R * 0.16}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
    : `<path d="M${cx - R * 0.26} ${cy - R * 0.26} L${cx + R * 0.26} ${cy + R * 0.26} M${cx + R * 0.26} ${cy - R * 0.26} L${cx - R * 0.26} ${cy + R * 0.26}" stroke="#C08A5A" stroke-width="${R * 0.14}" stroke-linecap="round"/>`;
  return `<circle cx="${cx}" cy="${cy + 4}" r="${R}" fill="#E5D3BC"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="#FFFFFF"/>${m}`;
}
/** 닫기·뒤로 단추 자리 [cx, cy, R] */
export const closeAt = (P: boolean) => (P ? [58, 104, 30] : [34, 42, 20]);

// 숫자 상자(깍두기 칸) 안 좌표: 100×140 → 크기 s 칸 가운데
export const boxK = (s: number) => s * 0.74 / 140;
export function kkBox(cx: number, cy: number, s: number) {
  const x = cx - s / 2, y = cy - s / 2;
  return `<rect x="${x}" y="${y + 5}" width="${s}" height="${s}" rx="${s * 0.05}" fill="#D7E8F6"/><rect x="${x}" y="${y}" width="${s}" height="${s}" rx="${s * 0.05}" fill="#FFFDF7"/>`
    + `<rect x="${x + 3}" y="${y + 3}" width="${s - 6}" height="${s - 6}" rx="${s * 0.045}" fill="none" stroke="#A9D3F3" stroke-width="${Math.max(2, s * 0.009)}"/>`
    + `<path d="M${cx} ${y + 10} V${y + s - 10} M${x + 10} ${cy} H${x + s - 10}" stroke="#C6E2F7" stroke-width="${Math.max(1.5, s * 0.006)}" stroke-dasharray="${s * 0.025} ${s * 0.02}"/>`;
}
/** 상자 안 숫자 좌표계(100×140)로 옮기는 transform */
export const boxXf = (cx: number, cy: number, s: number) => { const k = boxK(s); return `translate(${r(cx - 50 * k)} ${r(cy - 70 * k)}) scale(${r(k * 1000) / 1000})`; };
export const inBox = (cx: number, cy: number, s: number, body: string) => `<g transform="${boxXf(cx, cy, s)}">${body}</g>`;

/** 획 안내: mode = 'trace'(점선 길) | 'arrow'(출발점·화살표만, 아주 흐린 길) ; cur = 지금 쓸 획, done = 끝낸 획 수 */
export function guide(d: number, { mode = 'trace', cur = 0, show = true, done = 0 }: { mode?: 'trace' | 'arrow'; cur?: number; show?: boolean; done?: number } = {}) {
  const S = DIG[d]; let g = '';
  if (mode === 'trace') {
    S.forEach((p) => { g += `<path d="${p}" stroke="#EAF3FB" stroke-width="20" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`; });
    S.forEach((p, i) => {
      if (i < done) return;
      const now = i === cur && show;
      if (now) g += `<path class="wglow" d="${p}" stroke="#FFE37A" stroke-opacity=".7" stroke-width="24" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
      g += `<path d="${p}" stroke="${now ? '#FF9A4D' : '#BFD6EA'}" stroke-width="${now ? 3.4 : 2.6}" stroke-dasharray="5 4.5" fill="none" stroke-linecap="round"/>`;
    });
  } else {
    S.forEach((p, i) => { if (i >= done) g += `<path d="${p}" stroke="#EEF3F8" stroke-width="14" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`; });
  }
  if (show && cur < S.length) {
    const p = S[cur];
    for (const f of mode === 'arrow' ? [0.22, 0.5, 0.78] : [0.3, 0.62]) {
      const a = at(p, f);
      g += `<g transform="translate(${r(a.x)} ${r(a.y)}) rotate(${r(a.ang)}) scale(${mode === 'arrow' ? 1.7 : 1})"><path d="M-4 -5 L3 0 L-4 5" stroke="#FF8A3D" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    }
    const [sx, sy] = startOf(p), [ex, ey] = endOf(p);
    g += `<circle cx="${r(ex)}" cy="${r(ey)}" r="5.2" fill="#FF6B7A"/><circle cx="${r(ex)}" cy="${r(ey)}" r="2" fill="#FFFFFF"/>`;
    g += `<circle class="wglow" cx="${r(sx)}" cy="${r(sy)}" r="10" fill="#7BE08F" opacity=".45"/><circle cx="${r(sx)}" cy="${r(sy)}" r="6.4" fill="${GREEN}"/><circle cx="${r(sx - 1.6)}" cy="${r(sy - 1.6)}" r="2" fill="#FFFFFF" opacity=".8"/>`;
    if (S.length > 1) S.forEach((q, i) => {
      const [qx, qy] = startOf(q); const dx = i === 0 ? -10 : 11, dy = -9;
      g += `<circle cx="${r(qx + dx)}" cy="${r(qy + dy)}" r="5.6" fill="${i === cur ? '#FF8A3D' : i < cur ? GREEN : '#BFD6EA'}"/><text x="${r(qx + dx)}" y="${r(qy + dy + 2.6)}" text-anchor="middle" font-size="7.4" fill="#FFFFFF" class="h">${i + 1}</text>`;
    });
  }
  return g;
}
/** 초록 출발 점만 (혼자 쓰기에서 길을 벗어났을 때 등) */
export const startDot = (d: number, cur: number) => { const [sx, sy] = startOf(DIG[d][cur]); return `<circle class="wglow" cx="${r(sx)}" cy="${r(sy)}" r="10" fill="#7BE08F" opacity=".45"/><circle cx="${r(sx)}" cy="${r(sy)}" r="6.4" fill="${GREEN}"/>`; };

// ------------------------------------------------------------------ 숫자 친구 (0~9) — 숫자 모양이 주인공, 작은 소품 하나씩
export const FR: Record<number, { c: string; sh: string; name: string; f: [number, number]; say: string }> = {
  0: { c: '#FF9EC4', sh: '#E87FA8', name: '동글이', f: [0, 0.0], say: '동글동글 굴러가자!' },
  1: { c: '#FF8A6B', sh: '#E66E50', name: '쭉쭉이', f: [0, 0.3], say: '쭉쭉! 똑바로 서 볼래?' },
  2: { c: '#FFC845', sh: '#E9AE2A', name: '꽥꽥이', f: [0, 0.12], say: '꽥꽥! 나랑 같이 써 볼래?' },
  3: { c: '#5BC0EB', sh: '#3EA2CF', name: '구름이', f: [0, 0.1], say: '구름처럼 둥실둥실~' },
  4: { c: '#A6D84A', sh: '#86BC30', name: '돛단이', f: [0, 0.78], say: '돛 달고 출발!' },
  5: { c: '#B79CF0', sh: '#987CD8', name: '모자돌이', f: [0, 0.62], say: '내 모자 멋지지?' },
  6: { c: '#FF9F5A', sh: '#E8803A', name: '달팽이', f: [0, 0.9], say: '천천히 가도 괜찮아~' },
  7: { c: '#4FD1C5', sh: '#33B3A7', name: '미끄럼이', f: [0, 0.32], say: '슝~ 미끄럼 타자!' },
  8: { c: '#7DA7F5', sh: '#5F89DA', name: '눈사람', f: [0, 0.0], say: '동글 동글, 두 번 동글!' },
  9: { c: '#F77FA8', sh: '#DA6089', name: '풍선이', f: [0, 0.1], say: '풍선 타고 높이높이!' },
};
export function friendFace(x: number, y: number, s = 1, mood = 'smile') {
  const eye = (ex: number) => `<ellipse cx="${ex}" cy="0" rx="4.4" ry="4.8" fill="#FFFFFF"/><circle cx="${ex + 0.5}" cy="0.6" r="2.8" fill="${E}"/><circle cx="${ex + 1.5}" cy="-0.8" r="1" fill="#FFFFFF"/>`;
  const mouth = mood === 'open' ? `<path d="M-4 5 Q0 11 4 5 Z" fill="#8A2F3A"/>` : `<path d="M-3.4 5.2 Q0 8.6 3.4 5.2" stroke="${E}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
  return `<g transform="translate(${r(x)} ${r(y)}) scale(${s})"><g class="wblink">${eye(-6)}${eye(6)}</g><ellipse cx="-10.5" cy="5" rx="2.6" ry="1.6" fill="#FF8FA3" opacity=".85"/><ellipse cx="10.5" cy="5" rx="2.6" ry="1.6" fill="#FF8FA3" opacity=".85"/>${mouth}</g>`;
}
/** 친구 얼굴 자리 (숫자 좌표) */
export const faceAt = (d: number) => { const F = FR[d], a = at(DIG[d][F.f[0]], F.f[1]); return [a.x, a.y + 1]; };
export function friendArt(d: number, gray = false, mood = 'smile') {
  const F = FR[d], S = DIG[d]; const c = gray ? '#DCD6CE' : F.c, sh = gray ? '#CFC8BF' : F.sh;
  let g = S.map((p) => `<path d="${p}" stroke="${sh}" stroke-width="24" fill="none" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 3.5)"/>`).join('');
  g += S.map((p) => `<path d="${p}" stroke="${c}" stroke-width="24" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
  if (gray) return g + `<text x="50" y="84" text-anchor="middle" font-size="40" fill="#B8B0A6" class="h">?</text>`;
  g += S.map((p) => `<path d="${p}" stroke="#FFFFFF" stroke-opacity=".42" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round" transform="translate(-3.5 -3.5)" stroke-dasharray="40 400"/>`).join('');
  const acc: Record<number, string> = {
    0: `<path d="M50 -6 l-9 -6 v12 Z M50 -6 l9 -6 v12 Z" fill="#FF6B9A"/><circle cx="50" cy="-6" r="3.4" fill="#FF6B9A"/>`,
    1: `<path d="M38 0 L50 -22 L62 0 Z" fill="#5BC0EB"/><path d="M50 0 L62 0 L50 -22 Z" fill="#3EA2CF"/><circle cx="50" cy="-23" r="3.6" fill="#FFC845"/>`,
    2: `<path d="M8 36 L-6 42 L9 46 Z" fill="#FF8A3D"/><path d="M14 132 q8 8 16 0 q8 8 16 0 q8 8 16 0 q8 8 16 0" stroke="#7CC6F2" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    3: `<g transform="translate(98 40)"><circle r="7" fill="#FFFFFF"/><circle cx="8" cy="2" r="6" fill="#FFFFFF"/><circle cx="-7" cy="3" r="5" fill="#FFFFFF"/></g><path d="M100 70 q-3 6 0 8 q3 -2 0 -8" fill="#7CC6F2"/>`,
    4: `<path d="M66 44 L66 84 L94 84 Z" fill="#FFFFFF" opacity=".95"/><path d="M4 140 q12 -8 24 0 q12 8 24 0 q12 -8 24 0 q12 8 24 0" stroke="#7CC6F2" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    5: `<rect x="14" y="2" width="76" height="9" rx="4.5" fill="#6C4FC0"/><rect x="36" y="-14" width="34" height="18" rx="6" fill="#6C4FC0"/><rect x="36" y="-2" width="34" height="5" fill="#FF6B9A"/>`,
    6: `<path d="M52 82 C62 82 66 92 60 98 C54 104 44 98 46 90" stroke="${F.sh}" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M78 10 l6 -14 M86 16 l12 -8" stroke="${F.sh}" stroke-width="3" stroke-linecap="round"/><circle cx="84" cy="-4" r="3" fill="${F.sh}"/><circle cx="98" cy="8" r="3" fill="${F.sh}"/>`,
    7: `<path d="M94 -2 l3 7 7 1 -5 5 1 7 -6 -3 -6 3 1 -7 -5 -5 7 -1 Z" fill="#FFC845"/>`,
    8: `<path d="M30 64 Q50 76 70 64 L70 74 Q50 84 30 74 Z" fill="#FF6B6B"/><path d="M62 74 l4 18 l8 -3 l-5 -16 Z" fill="#FF6B6B"/>`,
    9: `<path d="M80 134 q-6 6 0 12 q6 6 0 12" stroke="#B8B0A6" stroke-width="2" fill="none"/><path d="M74 136 l6 -4 6 4 Z" fill="#FFC845"/>`,
  };
  const [fx, fy] = faceAt(d);
  return g + acc[d] + friendFace(fx, fy, 1, mood);
}
/** 높이 h로 숫자 친구 (cx, 바닥 by) */
export function friend(d: number, cx: number, by: number, h: number, gray = false, mood?: string) {
  const k = h / 150;
  return `<g transform="translate(${r(cx - 50 * k)} ${r(by - 140 * k)}) scale(${r(k * 1000) / 1000})">${friendArt(d, gray, mood)}</g>`;
}
/** 무지개로 다 쓴 숫자 (숫자 좌표, 얼굴 있으면 친구가 됨) */
export const rainbowDigit = (d: number, face = true) => DIG[d].map((p) => `<path d="${p}" stroke="url(#wrb)" stroke-width="11" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${p}" stroke="#FFFFFF" stroke-opacity=".45" stroke-width="3" fill="none" stroke-linecap="round" transform="translate(-1.6 -1.6)" stroke-dasharray="26 300"/>`).join('')
  + (face ? (() => { const [fx, fy] = faceAt(d); return friendFace(fx, fy, 0.9, 'open'); })() : '');

/** 셈 빵집에서 고른 빵(없으면 식빵) — 바닥 가운데 x, y, 식빵 한 조각 너비 ≈ 90·k */
export function breadPic(x: number, y: number, k: number) {
  const key = problemBread();
  return key === 'sik' ? gslice(r(x), r(y), r(k * 1000) / 1000) : breadAt(x, y, breadFit(key) * k, key);
}

// ------------------------------------------------------------------ 펜 고르기 (세로 알약, 왼쪽 판 안 가운데 높이). 한 번 누르면 바로 골라짐
export const PENS = ['크레용', '반짝이 펜', '무지개 펜'];
export const penRect = (P: boolean) => (P ? [66, 370, 64, 240] : [32, 169, 44, 168]);
export function penTool(P: boolean, sel = 0) {
  const [x, y, w, h] = penRect(P);
  let g = `<rect x="${x}" y="${y + 4}" width="${w}" height="${h}" rx="${w / 2}" fill="#D7E8F6"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w / 2}" fill="#FFFFFF"/>`;
  const step = h / 3;
  for (let i = 0; i < 3; i++) {
    const cx = x + w / 2, cy = y + step * (i + 0.5), s = w / 56;
    if (i === sel) g += `<circle cx="${cx}" cy="${cy}" r="${w * 0.42}" fill="#FFF1C2"/><circle cx="${cx}" cy="${cy}" r="${w * 0.42}" fill="none" stroke="${YEL}" stroke-width="${Math.max(2, 3 * s)}"/>`;
    g += `<g transform="translate(${r(cx)} ${r(cy)}) scale(${r(s * 1.15 * 100) / 100}) rotate(35)">`
      + (i === 0 ? `<rect x="-6" y="-17" width="12" height="26" rx="3" fill="#FF7A59"/><rect x="-6" y="-9" width="12" height="5" fill="#FFFFFF" opacity=".6"/><path d="M-6 9 L6 9 L3 17 L-3 17 Z" fill="#FF7A59"/><rect x="2" y="-17" width="4" height="26" fill="#000" opacity=".1"/>`
        : i === 1 ? `<rect x="-5" y="-18" width="10" height="26" rx="3" fill="#9B7BF0"/><path d="M-5 8 L5 8 L0 17 Z" fill="#C9B8FF"/><path d="M10 -16 l1.6 3.4 3.4 1.6 -3.4 1.6 -1.6 3.4 -1.6 -3.4 -3.4 -1.6 3.4 -1.6 Z" fill="#FFC845"/><path d="M-12 2 l1 2 2 1 -2 1 -1 2 -1 -2 -2 -1 2 -1 Z" fill="#FFC845"/>`
          : `<rect x="-5" y="-18" width="3.4" height="26" fill="#FF6B6B"/><rect x="-1.6" y="-18" width="3.4" height="26" fill="#51CF66"/><rect x="1.8" y="-18" width="3.2" height="26" fill="#4DABF7"/><path d="M-5 8 L5 8 L0 17 Z" fill="#F2CF9B"/>`)
      + `</g>`;
  }
  return g;
}

// ------------------------------------------------------------------ 문제 화면 뼈대
export type Mark = 'first' | 'again' | null;
/** 제목 알약 + 진행 칸 10개 + 문제 카드. q는 <tspan>을 넣은 글 */
export function probFrame(P: boolean, title: string, q: string, idx: number, marks: Mark[]) {
  const [W, H] = WH(P); let g = DEFS + bg(W, H, P);
  const n = marks.length;
  if (P) {
    g += closeBtn(58, 104, 30);
    const tw = Math.max(270, textW(title, 28) + 92);
    g += pill(104, 72, tw, 62, BLUE, BLUE_SH, `<g transform="translate(140 103)">${pencilIcon(YEL, 1.2)}</g><text x="${104 + 36 + (tw - 36) / 2}" y="115" text-anchor="middle" font-size="28" fill="#FFFFFF" class="h">${title}</text>`);
    const x0 = Math.max(420, 104 + tw + 46);
    const gap = Math.min(62, (1040 - x0) / n);
    for (let i = 0; i < n; i++) {
      const x = x0 + i * gap, on = i < idx, now = i === idx;
      g += on ? `<rect x="${x - 21}" y="83" width="42" height="42" rx="12" fill="${marks[i] === 'first' ? YEL_SH : '#7FC3F0'}"/><rect x="${x - 21}" y="79" width="42" height="42" rx="12" fill="${marks[i] === 'first' ? YEL : '#A9DBFA'}"/><text x="${x}" y="109" text-anchor="middle" font-size="22" fill="${marks[i] === 'first' ? '#7A4E00' : '#2F6FA8'}" class="h">${i + 1}</text>`
        : `<rect x="${x - 19}" y="81" width="38" height="38" rx="11" fill="${now ? '#FFFFFF' : 'none'}" stroke="${now ? BLUE : '#A9D3F3'}" stroke-width="${now ? 3.4 : 2.6}" stroke-dasharray="${now ? '0' : '6 5'}"/>${now ? `<text x="${x}" y="108" text-anchor="middle" font-size="21" fill="${BLUE}" class="h">${i + 1}</text>` : ''}`;
    }
    g += `<text x="1092" y="112" text-anchor="middle" font-size="22" fill="${BLUE_SH}" class="h">${idx + 1} / ${n}</text>`;
    g += card(36, 152, 1110, 76, '#FFFFFF', 26) + `<text x="74" y="201" font-size="30" fill="${INK}" class="h">${q}</text>`;
  } else {
    g += closeBtn(34, 42, 20);
    const tw = Math.max(190, textW(title, 19) + 62);
    g += pill(62, 22, tw, 42, BLUE, BLUE_SH, `<g transform="translate(86 43)">${pencilIcon(YEL, 0.8)}</g><text x="${62 + 24 + (tw - 24) / 2}" y="51" text-anchor="middle" font-size="19" fill="#FFFFFF" class="h">${title}</text>`);
    const x0 = Math.max(286, 62 + tw + 34);
    const gap = Math.min(47, (780 - x0) / n);
    for (let i = 0; i < n; i++) {
      const x = x0 + i * gap, on = i < idx, now = i === idx;
      g += on ? `<rect x="${x - 14}" y="30" width="28" height="28" rx="8" fill="${marks[i] === 'first' ? YEL_SH : '#7FC3F0'}"/><rect x="${x - 14}" y="27" width="28" height="28" rx="8" fill="${marks[i] === 'first' ? YEL : '#A9DBFA'}"/><text x="${x}" y="47" text-anchor="middle" font-size="15" fill="${marks[i] === 'first' ? '#7A4E00' : '#2F6FA8'}" class="h">${i + 1}</text>`
        : `<rect x="${x - 13}" y="28" width="26" height="26" rx="8" fill="${now ? '#FFFFFF' : 'none'}" stroke="${now ? BLUE : '#A9D3F3'}" stroke-width="2.2" stroke-dasharray="${now ? '0' : '4 3.5'}"/>${now ? `<text x="${x}" y="47" text-anchor="middle" font-size="15" fill="${BLUE}" class="h">${i + 1}</text>` : ''}`;
    }
    g += `<text x="806" y="47" text-anchor="middle" font-size="15" fill="${BLUE_SH}" class="h">${idx + 1}/${n}</text>`;
    g += card(14, 72, 816, 42, '#FFFFFF', 18) + `<text x="36" y="100" font-size="20" fill="${INK}" class="h">${q}</text>`;
  }
  return g;
}
/** 왼쪽 쓰기 판(클립보드), 오른쪽 판의 자리. bx·by·s = 쓰는 칸 한 개 (펜 오른쪽 빈자리의 한가운데) */
export const LP = (P: boolean) => (P ? { x: 36, y: 250, w: 664, h: 476, bx: 408, by: 490, s: 400 } : { x: 14, y: 124, w: 512, h: 254, bx: 297, by: 253, s: 216 });
export const RP = (P: boolean) => (P ? { x: 724, y: 250, w: 422, h: 476 } : { x: 538, y: 124, w: 292, h: 254 });
export function leftCard(P: boolean) {
  const l = LP(P), m = P ? 14 : 8;
  let g = card(l.x, l.y, l.w, l.h, '#7FD6C2', P ? 30 : 20, '#5DBBA6') + `<rect x="${l.x + m}" y="${l.y + m + 4}" width="${l.w - m * 2}" height="${l.h - m * 2 - 4}" rx="${P ? 18 : 12}" fill="#FFFDF7"/><rect x="${l.x + m}" y="${l.y + m + 4}" width="${l.w - m * 2}" height="${l.h - m * 2 - 4}" rx="${P ? 18 : 12}" fill="url(#wgrid)"/>`;
  const cx = l.x + l.w / 2, cw = P ? 132 : 84, ch = P ? 30 : 16;
  g += `<rect x="${cx - cw / 2}" y="${l.y - ch / 2 + 3}" width="${cw}" height="${ch}" rx="${ch * 0.3}" fill="#A9B6C4"/><rect x="${cx - cw / 2}" y="${l.y - ch / 2}" width="${cw}" height="${ch}" rx="${ch * 0.3}" fill="#D5DDE6"/><rect x="${cx - cw / 2 + 8}" y="${l.y - ch / 2 + 4}" width="${cw - 16}" height="${ch * 0.22}" rx="2" fill="#FFFFFF" opacity=".7"/><circle cx="${cx}" cy="${l.y + 2}" r="${P ? 6 : 3.5}" fill="#8C99A8"/>`;
  return g;
}
export const tape = (x: number, y: number, rot: number, c: string, P: boolean) => `<rect x="${x}" y="${y}" width="${P ? 48 : 28}" height="${P ? 18 : 10}" rx="2" fill="${c}" opacity=".85" transform="rotate(${rot} ${x} ${y})"/>`;
/** 오른쪽 판 윗칸 자리 [x, y, w, h] */
export const topRect = (P: boolean) => { const q = RP(P); return P ? [q.x + 24, q.y + 22, q.w - 48, 186] : [q.x + 12, q.y + 12, q.w - 24, 102]; };
/** 오른쪽: 마스킹테이프 종이 + 윗칸(쓰는 순서 / 빵 / 기차…) + 펜토 + 말풍선 + 다시 쓰기 */
export function rightCard(P: boolean, top: string, say: string[], mood: string) {
  const q = RP(P);
  let g = card(q.x, q.y, q.w, q.h, '#FFFDF7', P ? 30 : 20, '#B9DDD2') + `<rect x="${q.x + 8}" y="${q.y + 8}" width="${q.w - 16}" height="${q.h - 16}" rx="${P ? 24 : 16}" fill="url(#wgrid)"/>` + tape(q.x + (P ? 18 : 10), q.y - (P ? 4 : 2), -14, '#FFB3C7', P) + tape(q.x + q.w - (P ? 62 : 36), q.y - (P ? 4 : 2), 12, '#FFE08A', P);
  g += top;
  if (P) g += pento(q.x + 26, q.y + 236, 104, mood) + bubble(q.x + 150, q.y + 256, 248, 96, say, 24);
  else g += pento(q.x + 10, q.y + 122, 62, mood) + bubble(q.x + 86, q.y + 128, 194, 60, say, 15);
  return g;
}
/** 다시 쓰기 단추 자리 [x, y, w, h] */
export const againRect = (P: boolean) => { const q = RP(P); return P ? [q.x + 150, q.y + 380, 248, 62] : [q.x + 86, q.y + 198, 194, 40]; };
export function againBtn(P: boolean) {
  const [x, y, w, h] = againRect(P), q = RP(P);
  return P ? pill(x, y, w, h, '#FFFFFF', '#D7E8F6', `<g transform="translate(${q.x + 196} ${q.y + 411})"><rect x="-16" y="-11" width="32" height="22" rx="6" fill="#FFB3BE" transform="rotate(-20)"/><rect x="-16" y="-11" width="14" height="22" rx="5" fill="#6FA8F5" transform="rotate(-20)"/></g><text x="${q.x + 296}" y="${q.y + 420}" text-anchor="middle" font-size="25" fill="${INK}" class="h">다시 쓰기</text>`)
    : pill(x, y, w, h, '#FFFFFF', '#D7E8F6', `<g transform="translate(${q.x + 118} ${q.y + 218}) scale(.7)"><rect x="-16" y="-11" width="32" height="22" rx="6" fill="#FFB3BE" transform="rotate(-20)"/><rect x="-16" y="-11" width="14" height="22" rx="5" fill="#6FA8F5" transform="rotate(-20)"/></g><text x="${q.x + 196}" y="${q.y + 224}" text-anchor="middle" font-size="17" fill="${INK}" class="h">다시 쓰기</text>`);
}
/** 윗칸: 쓰는 순서 미니 카드 (레벨 1·2) */
export function orderTop(P: boolean, d: number, cur: number, mode: 'trace' | 'arrow') {
  const q = RP(P);
  const cx = P ? q.x + 24 : q.x + 12, cy = P ? q.y + 22 : q.y + 12, cw = q.w - (P ? 48 : 24), chh = P ? 186 : 102;
  let g = `<rect x="${cx}" y="${cy}" width="${cw}" height="${chh}" rx="${P ? 22 : 14}" fill="#F2F9FF"/>`;
  const bs = P ? 150 : 84;
  g += kkBox(cx + (P ? 22 : 10) + bs / 2, cy + chh / 2, bs) + inBox(cx + (P ? 22 : 10) + bs / 2, cy + chh / 2, bs, guide(d, { mode, cur }));
  const tx = cx + (P ? 22 : 10) + bs + (P ? 24 : 12), n = DIG[d].length;
  g += `<text x="${tx}" y="${cy + (P ? 64 : 34)}" font-size="${P ? 26 : 16}" fill="${INK}" class="h">쓰는 순서</text>`;
  if (n === 1) g += `<text x="${tx}" y="${cy + (P ? 108 : 60)}" font-size="${P ? 22 : 14}" fill="#7A8AA8" class="h">한 번에 쭉!</text>`;
  else for (let i = 0; i < n; i++) g += `<circle cx="${tx + (P ? 16 : 10) + i * (P ? 44 : 26)}" cy="${cy + (P ? 104 : 56)}" r="${P ? 16 : 10}" fill="${i === cur ? '#FF8A3D' : i < cur ? GREEN : '#BFD6EA'}"/><text x="${tx + (P ? 16 : 10) + i * (P ? 44 : 26)}" y="${cy + (P ? 112 : 61)}" text-anchor="middle" font-size="${P ? 20 : 13}" fill="#FFFFFF" class="h">${i < cur ? '✓' : i + 1}</text>`;
  g += `<g transform="translate(${tx} ${cy + (P ? 140 : 76)})"><circle r="${P ? 8 : 5}" fill="${GREEN}"/><text x="${P ? 14 : 9}" y="${P ? 7 : 4.5}" font-size="${P ? 19 : 12}" fill="#5E6E8C" class="h">출발</text><circle cx="${P ? 74 : 46}" r="${P ? 7 : 4.5}" fill="#FF6B7A"/><text x="${P ? 88 : 55}" y="${P ? 7 : 4.5}" font-size="${P ? 19 : 12}" fill="#5E6E8C" class="h">도착</text></g>`;
  return g;
}
/** 윗칸: 혼자 쓰기 — 쓸 숫자를 크게 (글자) */
export function aloneTop(P: boolean, d: number) {
  const [x, y, w, h] = topRect(P);
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${P ? 22 : 14}" fill="#F2F9FF"/><text x="${x + w * 0.3}" y="${y + h * 0.78}" text-anchor="middle" font-size="${P ? 140 : 76}" fill="${FR[d].c}" class="h">${d}</text>`
    + `<text x="${x + w * 0.68}" y="${y + h * 0.42}" text-anchor="middle" font-size="${P ? 24 : 14}" fill="${INK}" class="h">잘 보고</text><text x="${x + w * 0.68}" y="${y + h * 0.42 + (P ? 34 : 20)}" text-anchor="middle" font-size="${P ? 24 : 14}" fill="${INK}" class="h">혼자 써 봐!</text>`;
}
/** 윗칸: 빵 세기 (레벨 4) — n개를 다섯씩 두 줄로 */
export function countTop(P: boolean, n: number) {
  const [x, y, w, h] = topRect(P);
  let g = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${P ? 22 : 14}" fill="#FFF3E0"/><text x="${x + w / 2}" y="${y + (P ? 36 : 20)}" text-anchor="middle" font-size="${P ? 22 : 13}" fill="#B0702A" class="h">하나, 둘, 셋…</text>`;
  const rows = n > 5 ? 2 : 1, k = P ? (rows > 1 ? 0.6 : 0.78) : (rows > 1 ? 0.34 : 0.44);
  const dx = P ? 66 : 46, rowH = P ? 66 : 36;
  const base = rows > 1 ? y + (P ? 112 : 62) : y + (P ? 150 : 86);
  for (let i = 0; i < n; i++) {
    const row = i < 5 ? 0 : 1, inRow = row ? n - 5 : Math.min(5, n), col = row ? i - 5 : i;
    const bx = x + w / 2 + (col - (inRow - 1) / 2) * dx, by = base + row * rowH;
    g += `<rect x="${r(bx - dx * 0.48)}" y="${r(by - 2)}" width="${r(dx * 0.96)}" height="${P ? 8 : 5}" rx="3" fill="#E9C08F"/>` + breadPic(bx, by, k);
  }
  return g;
}
/** 왼쪽을 보는 기관차(얼굴·굴뚝 연기·바퀴), 원점 = 레일 왼쪽 위, 너비 104 */
function trainEngine() {
  let g = '';
  g += `<g class="wbob"><circle cx="8" cy="-84" r="9" fill="#FFFFFF"/><circle cx="-4" cy="-96" r="7" fill="#FFFFFF" opacity=".9"/><circle cx="-14" cy="-106" r="5" fill="#FFFFFF" opacity=".75"/></g>`;
  g += `<rect x="12" y="-72" width="14" height="22" rx="3" fill="#3A4358"/><rect x="8" y="-76" width="22" height="7" rx="3" fill="#2B3245"/>`
    + `<rect x="56" y="-80" width="48" height="8" rx="4" fill="#3F8FD6"/><rect x="60" y="-74" width="40" height="58" rx="8" fill="#5AAEF0"/><rect x="88" y="-74" width="12" height="58" rx="6" fill="#3F8FD6"/><rect x="67" y="-66" width="24" height="18" rx="6" fill="#E8F6FF"/>`
    + `<rect x="0" y="-54" width="66" height="38" rx="16" fill="#FF7A59"/><rect x="0" y="-30" width="66" height="14" rx="7" fill="#E66040"/><rect x="8" y="-49" width="40" height="5" rx="2.5" fill="#FFFFFF" opacity=".5"/>`
    + friendFace(22, -38, 0.95)
    + `<path d="M-10 -6 L0 -20 L0 -6 Z" fill="#FFC845"/><rect x="0" y="-18" width="104" height="10" rx="4" fill="#3A4358"/>`;
  for (const wx of [18, 48, 84]) g += `<circle cx="${wx}" cy="-6" r="10" fill="#3A4358"/><circle cx="${wx}" cy="-6" r="4" fill="#F6F3EA"/>`;
  return g;
}
/** 수 기차: 왼쪽을 보는 기관차(얼굴·굴뚝 연기·바퀴) + 숫자 객차, 레일·침목. 원점 = 레일 왼쪽 위, 길이 ~392 */
export function train(nums: string[], qmark = '?') {
  let g = '';
  for (let x = -6; x < 396; x += 22) g += `<rect x="${x}" y="4" width="12" height="9" rx="2" fill="#C99566"/>`;
  g += `<path d="M-10 6 H400" stroke="#9AA7B8" stroke-width="4" stroke-linecap="round"/><path d="M-10 5 H400" stroke="#FFFFFF" stroke-opacity=".6" stroke-width="1.4"/>`;
  g += trainEngine();
  const cc = ['#FFC845', '#7FD6C2', '#FFF1C2', '#B79CF0'], cs = ['#E9AE2A', '#5DBBA6', '#F3C35A', '#987CD8'];
  nums.forEach((n, i) => {
    const x = 116 + i * 70, q = n === qmark;
    g += `<rect x="${x - 10}" y="-20" width="12" height="6" rx="2" fill="#3A4358"/>`;
    g += `<rect x="${x}" y="-62" width="62" height="48" rx="11" fill="${cs[i % 4]}"/><rect x="${x}" y="-62" width="62" height="40" rx="11" fill="${q ? '#FFF6D6' : cc[i % 4]}" ${q ? 'stroke="#FFB020" stroke-width="3" stroke-dasharray="6 4"' : ''}/>`;
    g += `<rect x="${x + 8}" y="-56" width="46" height="30" rx="8" fill="#FFFFFF" ${q ? 'opacity=".9"' : ''}/><text x="${x + 31}" y="-32" text-anchor="middle" font-size="25" fill="${q ? '#FF8A3D' : INK}" class="h">${n}</text>`;
    for (const wx of [x + 15, x + 47]) g += `<circle cx="${wx}" cy="-7" r="8" fill="#3A4358"/><circle cx="${wx}" cy="-7" r="3" fill="#F6F3EA"/>`;
  });
  return g;
}
export function trainTop(P: boolean, nums: string[]) {
  const [x, y, w, h] = topRect(P);
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${P ? 22 : 14}" fill="#F2F9FF"/><text x="${x + w / 2}" y="${y + (P ? 38 : 20)}" text-anchor="middle" font-size="${P ? 22 : 13}" fill="#5E7FA8" class="h">수 기차</text>`
    + `<g transform="translate(${x + (P ? 16 : 10)} ${y + h - (P ? 10 : 2)}) scale(${P ? 0.88 : 0.62})">${train(nums)}</g>`;
}
/** 윗칸: 완성 — 새 친구 (또는 또 만난 친구) */
export function doneTop(P: boolean, d: number, isNew: boolean) {
  const q = RP(P);
  const head = isNew ? '새 숫자 친구를 만났어!' : '숫자 친구가 반가워해!';
  return P ? `<rect x="${q.x + 24}" y="${q.y + 22}" width="${q.w - 48}" height="186" rx="22" fill="#FFF7DA"/><text x="${q.x + q.w / 2}" y="${q.y + 62}" text-anchor="middle" font-size="24" fill="#B07A10" class="h">${head}</text><g class="wpop">${friend(d, q.x + 140, q.y + 196, 110, false, 'open')}</g><text x="${q.x + 286}" y="${q.y + 130}" text-anchor="middle" font-size="34" fill="${INK}" class="h">${FR[d].name}</text><text x="${q.x + 286}" y="${q.y + 166}" text-anchor="middle" font-size="18" fill="#7A8AA8" class="h">${isNew ? '도감에 쏙!' : '또 만났네!'}</text>`
    : `<rect x="${q.x + 12}" y="${q.y + 12}" width="${q.w - 24}" height="102" rx="14" fill="#FFF7DA"/><text x="${q.x + q.w / 2}" y="${q.y + 34}" text-anchor="middle" font-size="15" fill="#B07A10" class="h">${head}</text><g class="wpop">${friend(d, q.x + 80, q.y + 108, 64, false, 'open')}</g><text x="${q.x + 190}" y="${q.y + 74}" text-anchor="middle" font-size="22" fill="${INK}" class="h">${FR[d].name}</text><text x="${q.x + 190}" y="${q.y + 96}" text-anchor="middle" font-size="12" fill="#7A8AA8" class="h">${isNew ? '도감에 쏙!' : '또 만났네!'}</text>`;
}
export function burst(cx: number, cy: number, R: number) {
  let g = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#wsoft)"/>`;
  const cols = ['#FF6B6B', '#FFD43B', '#51CF66', '#4DABF7', '#9775FA', '#FF9EC4'];
  for (let i = 0; i < 14; i++) {
    const a = i / 14 * Math.PI * 2, d = R * (0.78 + (i % 3) * 0.1), x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d;
    g += i % 2 ? `<rect class="wtw" style="animation-delay:${(i * 0.13).toFixed(2)}s" x="${r(x - 5)}" y="${r(y - 3)}" width="10" height="6" rx="2" fill="${cols[i % 6]}" transform="rotate(${i * 25} ${r(x)} ${r(y)})"/>`
      : `<path class="wtw" style="animation-delay:${(i * 0.13).toFixed(2)}s" d="M${r(x)} ${r(y - 9)} l2.6 6.4 6.4 2.6 -6.4 2.6 -2.6 6.4 -2.6 -6.4 -6.4 -2.6 6.4 -2.6 Z" fill="${cols[i % 6]}"/>`;
  }
  return g;
}
export const zzan = (x: number, y: number, P: boolean) => `<g transform="translate(${r(x)} ${r(y)}) rotate(10)"><g class="wpop"><text x="0" y="${P ? 4 : 2}" text-anchor="middle" font-size="${P ? 64 : 34}" fill="#E2A62A" class="h">짠!</text><text x="0" y="0" text-anchor="middle" font-size="${P ? 64 : 34}" fill="${YEL}" class="h">짠!</text></g></g>`;

/** 아이 글씨 한 줄 (숫자 좌표 점들) — pen: 0 크레용, 1 반짝이 펜, 2 무지개 펜 */
export function inkPath(pts: [number, number][], pen: number, seed = 1) {
  if (pts.length < 1) return '';
  const q = pts.length === 1 ? [pts[0], [pts[0][0] + 0.1, pts[0][1] + 0.1] as [number, number]] : pts;
  const d = 'M' + q.map(([x, y]) => `${r(x)} ${r(y)}`).join(' L');
  if (pen === 2) return `<path d="${d}" stroke="url(#wrb)" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="#FFFFFF" stroke-opacity=".35" stroke-width="2.4" fill="none" stroke-linecap="round" transform="translate(-1.2 -1.2)"/>`;
  if (pen === 1) {
    let g = `<path d="${d}" stroke="#D9CCFF" stroke-width="14" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/><path d="${d}" stroke="#9B7BF0" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    let acc = 0;
    for (let i = 1; i < q.length; i++) {
      acc += Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]);
      if (acc >= 18) { acc = 0; const [x, y] = q[i], s = 0.55 + ((i * 7 + seed) % 5) * 0.12; g += `<path d="M${r(x)} ${r(y - 6 * s)} l${r(1.6 * s)} ${r(4.4 * s)} ${r(4.4 * s)} ${r(1.6 * s)} ${r(-4.4 * s)} ${r(1.6 * s)} ${r(-1.6 * s)} ${r(4.4 * s)} ${r(-1.6 * s)} ${r(-4.4 * s)} ${r(-4.4 * s)} ${r(-1.6 * s)} ${r(4.4 * s)} ${r(-1.6 * s)} Z" fill="#FFE066"/>`; }
    }
    return g;
  }
  return `<path d="${d}" stroke="#FF7A59" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="#FFFFFF" stroke-opacity=".3" stroke-width="2" stroke-dasharray="7 5 2 6" fill="none" stroke-linecap="round" transform="translate(-.8 -.8)"/>`;
}
/** 시안용: 길의 f 비율까지 그린 크레용 */
export const inkAlong = (stroke: string, f: number, pen: number) => { const s = samples(stroke); return inkPath(s.slice(0, Math.max(2, Math.round(s.length * f))), pen); };

// ------------------------------------------------------------------ 입구(과목) 화면
export const LV = [
  { n: 1, name: '점선 따라쓰기', sub: '0 ~ 9', desc: '점선 길을 따라 0부터 9까지 써요', title: '따라쓰기' },
  { n: 2, name: '화살표 보고 쓰기', sub: '출발점만', desc: '초록 점에서 출발해 화살표대로 써요', title: '화살표 쓰기' },
  { n: 3, name: '혼자 쓰기', sub: '잠깐 보고 써요', desc: '숫자를 잠깐 보고 혼자 써요', title: '혼자 쓰기' },
  { n: 4, name: '세고 쓰기', sub: '그림을 세어요', desc: '빵을 세어 보고 그 수를 써요', title: '세고 쓰기' },
  { n: 5, name: '두 자리 수', sub: '수 기차', desc: '수 기차 빈칸에 알맞은 수를 써요', title: '두 자리 수' },
];
function lvArt(i: number, cx: number, cy: number, s: number) {
  if (i === 0) return kkBox(cx, cy, s) + inBox(cx, cy, s, guide(1, { mode: 'trace', cur: 0 }));
  if (i === 1) return kkBox(cx, cy, s) + inBox(cx, cy, s, guide(2, { mode: 'arrow', cur: 0 }));
  if (i === 2) return kkBox(cx, cy, s) + inBox(cx, cy, s, `<path d="${DIG[3][0]}" stroke="#D6E6F4" stroke-width="10" fill="none" stroke-linecap="round"/>` + inkAlong(DIG[3][0], 0.45, 0).replace('#FF7A59', '#4DABF7')) + `<g transform="translate(${cx + s * 0.4} ${cy + s * 0.34})">${pencilIcon('#4DABF7', s / 70)}</g>`;
  if (i === 3) return [0, 1, 2].map((k) => breadPic(cx - s * 0.42 + k * s * 0.3, cy - s * 0.12 + s * 0.2, s / 300)).join('') + `<g transform="translate(${cx + s * 0.06} ${cy + s * 0.2})">${kkBox(s * 0.3, 0, s * 0.48)}${inBox(s * 0.3, 0, s * 0.48, inkAlong(DIG[3][0], 1, 0))}</g>`;
  // 두 자리 수 = 수 기차: 기관차가 숫자 칸 두 개(1·2)를 싣고 감 (2026-12-23)
  const k = s > 100 ? 0.71 : 0.345, num = (x: number, d: number, c: string) => kkBox(x, -52, 56) + inBox(x, -52, 56, inkAlong(DIG[d][0], 1, 0).replace('#FF7A59', c));
  let g = '';
  for (let x = -6; x < 214; x += 22) g += `<rect x="${x}" y="4" width="12" height="9" rx="2" fill="#C99566"/>`;
  g += `<path d="M-8 5 H220" stroke="#9AA7B8" stroke-width="5" stroke-linecap="round"/><g transform="scale(.78)">${trainEngine()}</g><rect x="76" y="-20" width="14" height="7" rx="2" fill="#3A4358"/>`
    + `<rect x="86" y="-88" width="130" height="76" rx="13" fill="#E9AE2A"/><rect x="86" y="-88" width="130" height="68" rx="13" fill="${YEL}"/>` + num(119, 1, '#51CF66') + num(183, 2, '#9775FA');
  for (const wx of [112, 190]) g += `<circle cx="${wx}" cy="-7" r="11" fill="#3A4358"/><circle cx="${wx}" cy="-7" r="4" fill="#F6F3EA"/>`;
  return `<g transform="translate(${r(cx - 105 * k)} ${r(cy + 42 * k)}) scale(${k})">${g}</g>`;
}
/** 시작을 누르면 단추 바로 위에 톡 튀어나오는 말 (빵집 '맛있게 구워져라!'처럼) */
export const START_TXT = '야호! 멋지게 써 보자!';
/** 입구 화면 그림 — going: 시작을 누른 뒤(펜토 폴짝, 고른 카드 들썩, START_TXT), sel: 고른 레벨, cleared: 통과한 레벨, met: 만난 친구, nudge: 아직 안 골라 봤으면 다른 레벨 카드들이 차례로 들썩 */
export function subjectArt(P: boolean, sel: number, cleared: boolean[], met: number[], say: string[], nudge = false, going = false) {
  const [W, H] = WH(P); let g = DEFS + bg(W, H, P);
  const L = LV[sel], label = `레벨 ${sel + 1} ` + (cleared[sel] ? '다시 하기' : '시작');
  const chk = (x: number, y: number, R: number) => `<circle cx="${x}" cy="${y}" r="${R}" fill="${GREEN}"/><path d="M${x - R * 0.5} ${y} l${R * 0.32} ${R * 0.32} l${R * 0.62} ${R * 0.62 * -1}" stroke="#FFFFFF" stroke-width="${R * 0.25}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  // 레벨 카드 = 누르는 단추로 보이게: 안 고른 카드는 파란 테두리·두꺼운 밑면, 고른 카드는 주황 테두리 + '골랐어!' 이름표 (2026-12-23)
  const lvCard = (x: number, y: number, w: number, h: number, rx: number, on: boolean) => {
    const dp = P ? 9 : 6, sw = on ? (P ? 7 : 4.5) : (P ? 3.5 : 2.4);
    return `<rect x="${x}" y="${y + dp}" width="${w}" height="${h}" rx="${rx}" fill="${on ? '#E66A1F' : '#7DBBEB'}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${on ? '#FFF0BF' : '#EAF6FF'}" stroke="${on ? '#FF8A3D' : '#8CC8F5'}" stroke-width="${sw}"/>`;
  };
  const picked = (cx: number, cy: number) => { const w = P ? 116 : 58, h = P ? 34 : 19; return `<g class="wpick"><rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" rx="${h / 2}" fill="#FF8A3D" stroke="#FFFFFF" stroke-width="${P ? 3 : 2}"/><text x="${cx}" y="${cy + (P ? 8 : 4.6)}" text-anchor="middle" font-size="${P ? 21 : 12.5}" fill="#FFFFFF" class="h">골랐어!</text></g>`; };
  const lvWrap = (i: number, body: string) => `<g${going ? (i === sel ? ' class="wcheer"' : '') : nudge && i !== sel ? ` class="wnudge" style="animation-delay:${(i * 0.22).toFixed(2)}s"` : ''}>${body}</g>`;
  const pickSign = P ? pill(238, 146, 260, 50, '#FF8A3D', '#E66A1F', `<text x="368" y="180" text-anchor="middle" font-size="28" fill="#FFFFFF" class="h">레벨을 골라 봐!</text>`)
    : pill(190, 71, 160, 29, '#FF8A3D', '#E66A1F', `<text x="270" y="91" text-anchor="middle" font-size="17" fill="#FFFFFF" class="h">레벨을 골라 봐!</text>`);
  if (P) {
    g += closeBtn(58, 104, 30, true);
    g += pill(104, 72, 236, 62, BLUE, BLUE_SH, `<g transform="translate(142 103)">${pencilIcon(YEL, 1.3)}</g><text x="${104 + 138}" y="116" text-anchor="middle" font-size="32" fill="#FFFFFF" class="h">글씨 공방</text>`);
    g += pill(360, 72, 250, 62, YEL, YEL_SH, `<circle cx="398" cy="103" r="23" fill="#FFFFFF"/>${friend(2, 398, 122, 40)}<text x="${360 + 146}" y="102" text-anchor="middle" font-size="26" fill="#7A4E00" class="h">숫자 친구 도감</text><text x="${360 + 146}" y="124" text-anchor="middle" font-size="14" fill="#9A6A10" class="h">${met.length} / 10 만났어요</text>`);
    g += card(36, 166, 664, 556, '#5AAEF0', 30, '#3F8FD6') + `<rect x="52" y="190" width="632" height="516" rx="20" fill="#FFFFFF"/><rect x="60" y="198" width="616" height="500" rx="16" fill="url(#wgrid)"/>`;
    for (let x = 90; x < 680; x += 52) g += `<rect x="${x - 6}" y="166" width="12" height="40" rx="6" fill="#C9D3DE"/><rect x="${x - 6}" y="166" width="5" height="40" rx="2.5" fill="#FFFFFF" opacity=".7"/>`;
    g += pickSign;
    LV.forEach((v, i) => {
      const [cx, cy] = SUBJ_POS[i], on = i === sel, cw = 192, chh = 202;
      const g0 = g; g = '';
      g += lvCard(cx - cw / 2, cy - 104, cw, chh, 22, on);
      g += lvArt(i, cx, cy - 26, 112);
      g += `<circle cx="${cx - cw / 2 + 28}" cy="${cy + 66}" r="19" fill="${BLUE}"/><text x="${cx - cw / 2 + 28}" y="${cy + 74}" text-anchor="middle" font-size="22" fill="#FFFFFF" class="h">${v.n}</text>`;
      g += `<text x="${cx + 14}" y="${cy + 66}" text-anchor="middle" font-size="${v.name.length > 6 ? 18 : 21}" fill="${INK}" class="h">${v.name}</text><text x="${cx + 14}" y="${cy + 89}" text-anchor="middle" font-size="14" fill="#7A8AA8" class="h">${v.sub}</text>`;
      if (cleared[i]) g += chk(cx + cw / 2 - 14, cy - 96, 16);
      if (on) g += picked(cx, cy - 104);
      g = g0 + lvWrap(i, g);
    });
    g += pento(748, 150, 92, going ? 'x-happy' : 'talk') + bubble(864, 168, 282, 86, say, 24);
    g += card(724, 290, 422, 316, '#FFFFFF', 28) + `<rect x="740" y="306" width="390" height="284" rx="20" fill="url(#wgrid)"/>`;
    g += pill(756, 312, 176, 44, BLUE, BLUE_SH, `<text x="844" y="341" text-anchor="middle" font-size="22" fill="#FFFFFF" class="h">레벨 ${sel + 1}</text>`);
    g += `<text x="756" y="400" font-size="30" fill="${INK}" class="h">${L.name}</text><text x="756" y="434" font-size="19" fill="#7A8AA8" class="h">${L.desc}</text>`;
    for (let d = 0; d < 10; d++) {
      const x = 774 + (d % 5) * 74, y = 478 + Math.floor(d / 5) * 70, on = met.includes(d);
      g += `<circle cx="${x}" cy="${y + 3}" r="27" fill="${on ? FR[d].sh : '#DCE6EF'}"/><circle cx="${x}" cy="${y}" r="27" fill="${on ? FR[d].c : '#EEF3F8'}"/><text x="${x}" y="${y + 11}" text-anchor="middle" font-size="30" fill="${on ? '#FFFFFF' : '#B5C3D2'}" class="h">${d}</text>`;
    }
    if (!going) g += `<text x="756" y="599" font-size="16" fill="#5E7FA8" class="h">두 번에 나눠 쓰는 숫자: 4 · 5 · 7</text>`;
    g += pill(744, 628, 382, 84, GREEN, GREEN_SH, `<path d="M${960 - textW(label, 38) / 2 - 34} 656 L${960 - textW(label, 38) / 2 - 34} 684 L${960 - textW(label, 38) / 2 - 10} 670 Z" fill="#FFFFFF"/><text x="${960 + 12}" y="684" text-anchor="middle" font-size="38" fill="#FFFFFF" class="h">${label}</text>`);
  } else {
    g += closeBtn(34, 42, 20, true);
    g += pill(62, 22, 160, 42, BLUE, BLUE_SH, `<g transform="translate(88 43)">${pencilIcon(YEL, 0.85)}</g><text x="${62 + 92}" y="52" text-anchor="middle" font-size="21" fill="#FFFFFF" class="h">글씨 공방</text>`);
    g += pill(234, 22, 176, 42, YEL, YEL_SH, `<circle cx="258" cy="43" r="15" fill="#FFFFFF"/>${friend(2, 258, 57, 26)}<text x="${234 + 100}" y="42" text-anchor="middle" font-size="17" fill="#7A4E00" class="h">숫자 친구 도감</text><text x="${234 + 100}" y="57" text-anchor="middle" font-size="10" fill="#9A6A10" class="h">${met.length} / 10 만났어요</text>`);
    g += card(14, 80, 512, 290, '#5AAEF0', 20, '#3F8FD6') + `<rect x="24" y="98" width="492" height="262" rx="14" fill="#FFFFFF"/><rect x="30" y="104" width="480" height="250" rx="12" fill="url(#wgrid)"/>`;
    for (let x = 48; x < 520; x += 40) g += `<rect x="${x - 4}" y="80" width="8" height="26" rx="4" fill="#C9D3DE"/>`;
    g += pickSign;
    LV.forEach((v, i) => {
      const [cx, cy] = SUBJ_POS_PH[i], on = i === sel, cw = 90, chh = 232;
      const g0 = g; g = '';
      g += lvCard(cx - cw / 2, cy - 118, cw, chh, 14, on);
      g += lvArt(i, cx, cy - 46, 70);
      g += `<circle cx="${cx}" cy="${cy + 24}" r="14" fill="${BLUE}"/><text x="${cx}" y="${cy + 30}" text-anchor="middle" font-size="16" fill="#FFFFFF" class="h">${v.n}</text>`;
      const lines = ({ 1: ['점선', '따라쓰기'], 2: ['화살표', '보고 쓰기'] } as Record<number, string[]>)[v.n] || [v.name];
      lines.forEach((t, k) => { g += `<text x="${cx}" y="${cy + 62 + k * 19}" text-anchor="middle" font-size="15" fill="${INK}" class="h">${t}</text>`; });
      g += `<text x="${cx}" y="${cy + 104}" text-anchor="middle" font-size="11" fill="#7A8AA8" class="h">${v.sub}</text>`;
      if (cleared[i]) g += chk(cx + cw / 2 - 10, cy - 110, 11);
      if (on) g += picked(cleared[i] ? cx - 11 : cx, cy - 117);
      g = g0 + lvWrap(i, g);
    });
    g += pento(546, 74, 58, going ? 'x-happy' : 'talk') + bubble(620, 84, 210, 58, say, 15);
    g += card(538, 156, 292, 138, '#FFFFFF', 18) + pill(552, 166, 104, 30, BLUE, BLUE_SH, `<text x="604" y="187" text-anchor="middle" font-size="15" fill="#FFFFFF" class="h">레벨 ${sel + 1}</text>`);
    g += `<text x="668" y="188" font-size="${L.name.length > 6 ? 15 : 18}" fill="${INK}" class="h">${L.name}</text>`;
    for (let d = 0; d < 10; d++) {
      const x = 566 + (d % 5) * 58, y = 228 + Math.floor(d / 5) * 40, on = met.includes(d);
      g += `<circle cx="${x}" cy="${y + 2}" r="16" fill="${on ? FR[d].sh : '#DCE6EF'}"/><circle cx="${x}" cy="${y}" r="16" fill="${on ? FR[d].c : '#EEF3F8'}"/><text x="${x}" y="${y + 7}" text-anchor="middle" font-size="19" fill="${on ? '#FFFFFF' : '#B5C3D2'}" class="h">${d}</text>`;
    }
    g += pill(538, 310, 292, 56, GREEN, GREEN_SH, `<path d="M${700 - textW(label, 26) / 2 - 26} 328 L${700 - textW(label, 26) / 2 - 26} 348 L${700 - textW(label, 26) / 2 - 9} 338 Z" fill="#FFFFFF"/><text x="${700 + 9}" y="347" text-anchor="middle" font-size="26" fill="#FFFFFF" class="h">${label}</text>`);
  }
  if (going) g += `<g class="wgotxt"><text x="${P ? 935 : 684}" y="${P ? 612 : 303}" text-anchor="middle" font-size="${P ? 40 : 26}" fill="#2F9A4E" stroke="#FFFFFF" stroke-width="${P ? 9 : 6}" stroke-linejoin="round" paint-order="stroke" class="h">${START_TXT}</text></g>`;
  return g;
}
export const SUBJ_POS = [[156, 330], [368, 330], [580, 330], [262, 560], [474, 560]];
export const SUBJ_POS_PH = [0, 1, 2, 3, 4].map((i) => [74 + i * 98, 230]);
/** 입구 화면 누르는 곳 */
export const subjectHits = (P: boolean) => P
  ? { cards: SUBJ_POS.map(([cx, cy]) => [cx - 96, cy - 104, 192, 216]), book: [360, 72, 250, 66], go: [744, 628, 382, 88] }
  : { cards: SUBJ_POS_PH.map(([cx, cy]) => [cx - 45, cy - 118, 90, 240]), book: [234, 22, 176, 46], go: [538, 310, 292, 60] };

// ------------------------------------------------------------------ 숫자 친구 도감
export function bookArt(P: boolean, met: Record<number, number>, sel: number) {
  const [W, H] = WH(P); let g = DEFS + bg(W, H, P);
  const have = (d: number) => met[d] != null, n = Object.keys(met).length, ok = have(sel);
  const where = ok ? `숫자 ${sel} · 레벨 ${met[sel] + 1}에서 만났어요` : '아직 못 만났어요';
  if (P) {
    g += closeBtn(58, 104, 30);
    g += pill(104, 72, 290, 62, YEL, YEL_SH, `<circle cx="144" cy="103" r="24" fill="#FFFFFF"/>${friend(2, 144, 123, 42)}<text x="${104 + 164}" y="115" text-anchor="middle" font-size="30" fill="#7A4E00" class="h">숫자 친구 도감</text>`);
    g += card(880, 74, 266, 60, '#FFFFFF', 30) + `<text x="1013" y="114" text-anchor="middle" font-size="26" fill="${INK}" class="h"><tspan fill="#FF8A3D">${n}</tspan> / 10 만났어요</text>`;
    g += card(36, 160, 820, 600, '#5AAEF0', 30, '#3F8FD6') + `<rect x="52" y="176" width="788" height="568" rx="22" fill="#F7FBFF"/><rect x="60" y="184" width="772" height="552" rx="18" fill="url(#wgrid)"/>`;
    for (let d = 0; d < 10; d++) {
      const [cx, top] = BOOK_POS(true)[d], h = have(d), on = d === sel;
      g += `<rect x="${cx - 66}" y="${top + 6}" width="132" height="246" rx="22" fill="${on ? '#F3C35A' : '#D7E8F6'}"/><rect x="${cx - 66}" y="${top}" width="132" height="246" rx="22" fill="${on ? '#FFF7DA' : '#FFFFFF'}" ${on ? `stroke="${YEL}" stroke-width="5"` : ''}/>`;
      if (on) g += `<ellipse cx="${cx}" cy="${top + 176}" rx="54" ry="10" fill="${YEL}" opacity=".5"/>`;
      g += `<ellipse cx="${cx}" cy="${top + 178}" rx="40" ry="6" fill="${E}" opacity=".1"/>` + friend(d, cx, top + 176, 128, !h);
      g += `<rect x="${cx - 56}" y="${top + 192}" width="112" height="42" rx="14" fill="${h ? FR[d].c : '#EEE9E2'}"/><text x="${cx}" y="${top + 221}" text-anchor="middle" font-size="${FR[d].name.length > 3 ? 19 : 22}" fill="${h ? '#FFFFFF' : '#B8B0A6'}" class="h">${h ? FR[d].name : '???'}</text>`;
    }
    g += card(880, 160, 266, 420, '#FFFFFF', 28) + `<circle cx="1013" cy="320" r="104" fill="url(#wsoft)"/><g class="wpop">` + friend(sel, 1013, 400, 190, !ok, 'open') + '</g>';
    g += `<ellipse cx="1013" cy="404" rx="60" ry="9" fill="${E}" opacity=".1"/><text x="1013" y="462" text-anchor="middle" font-size="40" fill="${INK}" class="h">${ok ? FR[sel].name : '???'}</text><text x="1013" y="498" text-anchor="middle" font-size="19" fill="#7A8AA8" class="h">${where}</text>${ok ? `<text x="1013" y="540" text-anchor="middle" font-size="18" fill="#B07A10" class="h">"${FR[sel].say}"</text>` : ''}`;
    g += pento(884, 604, 70, 'talk') + bubble(970, 616, 176, 52, ok ? '또 만나러 가자!' : '써 보면 만나!', 20);
    g += pill(880, 698, 266, 74, GREEN, GREEN_SH, `<text x="1013" y="746" text-anchor="middle" font-size="30" fill="#FFFFFF" class="h">글씨 쓰러 가기</text>`);
  } else {
    g += closeBtn(34, 42, 20);
    g += pill(62, 22, 196, 42, YEL, YEL_SH, `<circle cx="88" cy="43" r="15" fill="#FFFFFF"/>${friend(2, 88, 57, 26)}<text x="${62 + 112}" y="51" text-anchor="middle" font-size="20" fill="#7A4E00" class="h">숫자 친구 도감</text>`);
    g += card(670, 22, 160, 42, '#FFFFFF', 21) + `<text x="750" y="50" text-anchor="middle" font-size="17" fill="${INK}" class="h"><tspan fill="#FF8A3D">${n}</tspan> / 10 만났어요</text>`;
    g += card(14, 76, 584, 300, '#5AAEF0', 20, '#3F8FD6') + `<rect x="24" y="86" width="564" height="280" rx="14" fill="#F7FBFF"/>`;
    for (let d = 0; d < 10; d++) {
      const [cx, top] = BOOK_POS(false)[d], h = have(d), on = d === sel;
      g += `<rect x="${cx - 50}" y="${top + 4}" width="100" height="128" rx="14" fill="${on ? '#F3C35A' : '#D7E8F6'}"/><rect x="${cx - 50}" y="${top}" width="100" height="128" rx="14" fill="${on ? '#FFF7DA' : '#FFFFFF'}" ${on ? `stroke="${YEL}" stroke-width="3.5"` : ''}/>`;
      g += friend(d, cx, top + 88, 70, !h);
      g += `<rect x="${cx - 42}" y="${top + 98}" width="84" height="24" rx="9" fill="${h ? FR[d].c : '#EEE9E2'}"/><text x="${cx}" y="${top + 115}" text-anchor="middle" font-size="14" fill="${h ? '#FFFFFF' : '#B8B0A6'}" class="h">${h ? FR[d].name : '???'}</text>`;
    }
    g += card(610, 76, 220, 228, '#FFFFFF', 20) + `<circle cx="720" cy="150" r="62" fill="url(#wsoft)"/><g class="wpop">` + friend(sel, 720, 214, 118, !ok, 'open') + '</g>';
    g += `<text x="720" y="250" text-anchor="middle" font-size="24" fill="${INK}" class="h">${ok ? FR[sel].name : '???'}</text><text x="720" y="276" text-anchor="middle" font-size="12" fill="#7A8AA8" class="h">${where}</text>`;
    g += pill(610, 316, 220, 54, GREEN, GREEN_SH, `<text x="720" y="351" text-anchor="middle" font-size="22" fill="#FFFFFF" class="h">글씨 쓰러 가기</text>`);
  }
  return g;
}
export const BOOK_POS = (P: boolean) => [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (P ? [132 + (d % 5) * 156, 204 + Math.floor(d / 5) * 270] : [82 + (d % 5) * 112, 94 + Math.floor(d / 5) * 136]));
export const bookHits = (P: boolean) => P
  ? { cells: BOOK_POS(true).map(([cx, top]) => [cx - 66, top, 132, 250]), go: [880, 698, 266, 78] }
  : { cells: BOOK_POS(false).map(([cx, top]) => [cx - 50, top, 100, 132]), go: [610, 316, 220, 58] };

// ------------------------------------------------------------------ 레벨 통과: 이번에 쓴 숫자 친구들이 줄지어 인사
export function clearArt(P: boolean, o: { title: string; digits: number[]; fresh: number[]; say: string; shiny: boolean }) {
  const [W, H] = WH(P); let g = DEFS + bg(W, H, P);
  const cx = W / 2;
  if (P) {
    g += pill(cx - 230, 56, 460, 84, BLUE, BLUE_SH, `<g transform="translate(${cx - 180} 98)">${pencilIcon(YEL, 1.6)}</g><text x="${cx + 20}" y="114" text-anchor="middle" font-size="42" fill="#FFFFFF" class="h">${o.title}</text>`);
    g += card(70, 176, 1040, 380, '#FFFDF7', 34, '#B9DDD2') + `<rect x="84" y="190" width="1012" height="352" rx="26" fill="url(#wgrid)"/>` + tape(110, 168, -12, '#FFB3C7', true) + tape(1040, 168, 10, '#FFE08A', true);
    g += burst(cx, 380, 330);
    const ds = o.digits, n = ds.length, gap = Math.min(96, 900 / n);
    ds.forEach((d, i) => {
      const x = cx + (i - (n - 1) / 2) * gap, isNew = o.fresh.includes(d);
      g += `<ellipse cx="${r(x)}" cy="470" rx="34" ry="6" fill="${E}" opacity=".1"/><g class="wclr" style="animation-delay:${(0.25 + i * 0.12).toFixed(2)}s">${friend(d, x, 466, n > 6 ? 106 : 150, false, 'open')}</g>`;
      if (isNew) g += `<g class="wclr" style="animation-delay:${(0.4 + i * 0.12).toFixed(2)}s"><rect x="${r(x - 30)}" y="486" width="60" height="28" rx="14" fill="#FF8A3D"/><text x="${r(x)}" y="507" text-anchor="middle" font-size="17" fill="#FFFFFF" class="h">새 친구</text></g>`;
    });
    if (o.shiny) g += `<text x="${cx}" y="244" text-anchor="middle" font-size="28" fill="#E2A62A" class="h">반짝반짝! 한 번도 안 틀렸어!</text>`;
    g += pento(150, 580, 96, 'x-happy') + bubble(270, 600, 420, 90, o.say, 28);
  } else {
    g += pill(cx - 160, 14, 320, 52, BLUE, BLUE_SH, `<g transform="translate(${cx - 124} 40)">${pencilIcon(YEL, 1)}</g><text x="${cx + 14}" y="51" text-anchor="middle" font-size="27" fill="#FFFFFF" class="h">${o.title}</text>`);
    g += card(30, 80, 784, 190, '#FFFDF7', 22, '#B9DDD2') + `<rect x="40" y="90" width="764" height="170" rx="16" fill="url(#wgrid)"/>`;
    g += burst(cx, 178, 170);
    const ds = o.digits, n = ds.length, gap = Math.min(70, 700 / n);
    ds.forEach((d, i) => {
      const x = cx + (i - (n - 1) / 2) * gap, isNew = o.fresh.includes(d);
      g += `<g class="wclr" style="animation-delay:${(0.25 + i * 0.12).toFixed(2)}s">${friend(d, x, 226, n > 6 ? 74 : 96, false, 'open')}</g>`;
      if (isNew) g += `<g class="wclr" style="animation-delay:${(0.4 + i * 0.12).toFixed(2)}s"><rect x="${r(x - 22)}" y="234" width="44" height="20" rx="10" fill="#FF8A3D"/><text x="${r(x)}" y="249" text-anchor="middle" font-size="12" fill="#FFFFFF" class="h">새 친구</text></g>`;
    });
    if (o.shiny) g += `<text x="${cx}" y="112" text-anchor="middle" font-size="16" fill="#E2A62A" class="h">반짝반짝! 한 번도 안 틀렸어!</text>`;
    g += pento(40, 280, 62, 'x-happy') + bubble(118, 294, 260, 56, o.say, 18);
  }
  return g;
}
/** 통과 화면 단추 [x, y, w, h, 글자 크기] */
export const clearBtns = (P: boolean) => (P ? { b1: [720, 610, 190, 84, 30], b2: [924, 610, 222, 84, 30], b0: [720, 706, 426, 60, 24] } : { b1: [430, 290, 170, 56, 22], b2: [612, 290, 202, 56, 22], b0: [430, 350, 384, 34, 16] });
