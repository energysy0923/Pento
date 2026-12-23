// Draws the 셈 빵집 problem screen for any generated problem.
// Ported from design/generators/prob.js (problemOp + choiceAnswer) so it looks exactly like ProblemOp.dc.html.
import { SOUND } from '../speech';
import * as TO from './art/toast';
import { ansRect, card, DARK, esc, numText, r, speaker, textW, type AnswerSpec, type Dev, type Result } from './kit';
import { SHORT, type OpProblem, type Pic, type Seg } from './op';
import { breadAt, breadFit, breadOutline, BREADS } from '../rewards/breads';
export { textW };

const outline = (x: number, y: number, s: number) =>
  `<path transform="translate(${r(x)} ${r(y)}) scale(${r(s * 1000) / 1000})" d="${TO.SL}" fill="#FFFFFF" fill-opacity=".92" stroke="#C98A4E" stroke-width="${r(3.6 / s)}" stroke-dasharray="${r(8 / s)} ${r(6 / s)}"/>`;
/** the thing being counted: 식빵, or the bread friend picked on the shelf (2026-12-21 고른 빵으로 문제 풀기).
 *  Breads are ~100 wide like the slice, so the same scale keeps rows and plates the same size.
 *  In problems they move less (.pbq: no looking around, the mouth stays a smile) and all smile wide when the answer is right. */
let BK = 'sik', BN = 0, USED = false;
// (each bread is fitted to the slice size: breadFit)
const bread = (x: number, y: number, s: number) => BK === 'sik' ? `<g class="pbq">${TO.slice(x, y, s)}</g>`
  : (USED = true, `<g class="tb pbq" style="animation-delay: -${((BN++ * 0.53) % 2.4).toFixed(2)}s">${breadAt(x, y, s * breadFit(BK), BK)}</g>`);
const unitOut = (x: number, y: number, s: number) => BK === 'sik' ? outline(x, y, s) : (USED = true, breadOutline(x, y, s * breadFit(BK), BK));
/** a bread slice with text on its face instead of a face */
const numSlice = (x: number, y: number, s: number, t: string, color = DARK) => {
  const fs = t.length <= 2 ? 46 : t.length === 3 ? 36 : 28;
  return TO.slice(x, y, s, `<text x="0" y="${-50 + fs * 0.36}" text-anchor="middle" font-size="${fs}" class="h" fill="${color}">${esc(t)}</text>`);
};


export type Geo = ReturnType<typeof geo>;
export function geo(dev: Dev) {
  const pad = dev === 'pad';
  return pad ? {
    pad, W: 1180, H: 820, awn: 60, back: [28, 74, 60], sign: [104, 72, 272, 64, 30], prog: [432, 132, 65, 0.34],
    q: [36, 152, 1110, 76], qfs: 32, pic: [36, 250, 560, 476], ans: ansRect('pad'),
  } : {
    pad, W: 844, H: 390, awn: 34, back: [14, 40, 40], sign: [62, 36, 172, 44, 20], prog: [270, 80, 44, 0.22],
    q: [14, 92, 816, 42], qfs: 19, pic: [14, 144, 392, 236], ans: ansRect('phone'),
  };
}


// ------------------------------------------------------------------ static layer (glossy style)
/** pink and white scallops along the top edge (colours can be changed) */
export const awning = (x0: number, w: number, y0: number, aw: number, n: number, col: [string, string] = ['#FF9BB0', '#FFFFFF']) => {
  let g = '';
  const step = w / n;
  for (let i = 0; i < n; i++) { const x = x0 + i * step; g += `<path d="M${r(x)} ${y0} H${r(x + step)} V${r(y0 + aw * 0.55)} A${r(step / 2)} ${r(aw * 0.45)} 0 0 1 ${r(x)} ${r(y0 + aw * 0.55)} Z" fill="${i % 2 ? col[1] : col[0]}"/>`; }
  return `<g>${g}</g>`;
};
/** caramel + white striped shop awning, the same as the 셈 빵집 subject screen (design/generators/subjclean.js 'stripe') */
export const stripeAwning = (W: number, pad: boolean, id: string) => {
  const sw = pad ? 33 : 19, band = pad ? 35 : 19, n = Math.ceil(W / sw);
  let g = `<defs><linearGradient id="awC${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E9B27A"/><stop offset="1" stop-color="#C9874B"/></linearGradient><linearGradient id="awW${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#EEF4F2"/></linearGradient><linearGradient id="awS${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6E4614" stop-opacity=".16"/><stop offset=".45" stop-color="#6E4614" stop-opacity="0"/><stop offset=".8" stop-color="#FFFFFF" stop-opacity=".25"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient></defs>`;
  g += `<g style="filter: drop-shadow(0 ${pad ? 6 : 3}px 0 rgba(120, 70, 20, .25))">`;
  for (let i = 0; i < n; i++) { const x = i * sw, c = i % 2;
    g += `<rect x="${x}" y="0" width="${sw}" height="${band}" fill="url(#${c ? 'awW' : 'awC'}${id})"/><path d="M${x} ${band - 1} H${x + sw} V${band} A${sw / 2} ${sw / 2} 0 0 1 ${x} ${band} Z" fill="${c ? '#EEF4F2' : '#C9874B'}"/>`; }
  g += `<rect x="0" y="0" width="${W}" height="${band}" fill="url(#awS${id})"/><rect x="0" y="${band - (pad ? 7 : 4)}" width="${W}" height="${pad ? 3 : 2}" fill="#FFFFFF" opacity=".55"/></g>`;
  return g;
};
/** bakery room behind everything: soft brick wall, wooden wainscot, checker floor (same as the 셈 빵집 subject screen, background A) */
export const bakeryBg = (W: number, H: number, pad: boolean, id: string) => {
  const u = pad ? 1 : 0.58, wain = pad ? 560 : 262, floor = pad ? 748 : 372, t = Math.round(44 * u), bw = 60 * u;
  return `<defs><pattern id="bk${id}" width="96" height="88" patternUnits="userSpaceOnUse" patternTransform="scale(${u})">`
    + `<rect x="3" y="3" width="90" height="38" rx="9" fill="#E6E3DF"/><rect x="11" y="8" width="36" height="5" rx="2.5" fill="#FFFFFF" opacity=".4"/>`
    + `<rect x="-45" y="47" width="90" height="38" rx="9" fill="#DCD8D3"/><rect x="51" y="47" width="90" height="38" rx="9" fill="#E6E3DF"/><rect x="59" y="52" width="36" height="5" rx="2.5" fill="#FFFFFF" opacity=".4"/></pattern>`
    + `<linearGradient id="bkf${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F7F6F3" stop-opacity="0"/><stop offset="1" stop-color="#F7F6F3" stop-opacity=".55"/></linearGradient>`
    + `<pattern id="bkw${id}" width="${bw}" height="10" patternUnits="userSpaceOnUse"><rect width="${bw}" height="10" fill="#E9B27A"/><rect x="${bw - 2 * u}" width="${2 * u}" height="10" fill="#E2A66C"/></pattern>`
    + `<pattern id="bkt${id}" width="${t}" height="${t}" patternUnits="userSpaceOnUse"><rect width="${t}" height="${t}" fill="#F2C9A0"/><rect width="${t / 2}" height="${t / 2}" fill="#FFF3E2"/><rect x="${t / 2}" y="${t / 2}" width="${t / 2}" height="${t / 2}" fill="#FFF3E2"/></pattern></defs>`
    + `<rect width="${W}" height="${floor}" fill="#F5F3F0"/><rect width="${W}" height="${floor}" fill="url(#bk${id})"/><rect width="${W}" height="${floor}" fill="url(#bkf${id})"/>`
    + `<rect y="${wain}" width="${W}" height="${floor - wain}" fill="url(#bkw${id})"/><rect y="${wain}" width="${W}" height="${10 * u}" fill="#F6CC98"/><rect y="${wain + 10 * u}" width="${W}" height="${4 * u}" fill="#D4955A"/>`
    + `<rect y="${floor}" width="${W}" height="${H - floor}" fill="url(#bkt${id})"/><rect y="${floor}" width="${W}" height="${6 * u}" fill="#E8B488"/>`;
};
/** cream paper with a soft grid */
export const paper = (W: number, H: number, pad: boolean, id: string) => {
  const c = pad ? 44 : 26;
  return `<defs><pattern id="pg${id}" width="${c}" height="${c}" patternUnits="userSpaceOnUse"><path d="M0 0 H${c} M0 0 V${c}" stroke="#D6AA6E" stroke-opacity=".16" stroke-width="2"/></pattern></defs><rect width="${W}" height="${H}" fill="#FFF5E2"/><rect width="${W}" height="${H}" fill="url(#pg${id})"/>`;
};
/** glossy candy pill with white text (title sign) */
export const pill = (x: number, y: number, w: number, h: number, a: string, d: string) =>
  `<rect x="${x}" y="${y + h * 0.1}" width="${w}" height="${h}" rx="${h / 2}" fill="${d}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${a}"/><rect x="${x + h * 0.3}" y="${y + h * 0.1}" width="${w - h * 0.6}" height="${h * 0.32}" rx="${h * 0.16}" fill="#FFFFFF" opacity=".3"/>`;

export function drawFrame(dev: Dev, p: OpProblem, idx: number, total: number, results: Result[]) {
  const P = geo(dev), pad = P.pad, W = P.W, H = P.H;
  BK = p.bread && BREADS[p.bread] ? p.bread : 'sik';
  // the bakery room (brick wall, caramel striped awning), the same as the 셈 빵집 subject screen
  let g = bakeryBg(W, H, pad, dev) + stripeAwning(W, pad, dev);
  // title sign
  const [sx, sy, sw, sh, sfs] = P.sign;
  const title = `${SHORT[p.unit]} · 레벨 ${p.level + 1}`;
  // 글씨 자리: 빵 그림 오른쪽 ~ 둥근 끝 안쪽. 양옆에 여백을 두고 그 가운데에
  const tl = sx + sh * 1.12, tr = sx + sw - sh * 0.34, tfs = Math.min(sfs, (tr - tl) / (textW(title, 1) * 0.86));
  g += pill(sx, sy, sw, sh, '#FF8A68', '#D9502F') + `<g transform="translate(${sx + sh * 0.6} ${sy + sh * 0.86}) scale(${sh / 140})">${BK === 'sik' ? `<g class="pbq">${TO.slice(0, 0, 1)}</g>` : `<g class="pbq">${breadAt(0, 0, 1.12, BK)}</g>`}</g><text x="${r((tl + tr) / 2)}" y="${r(sy + sh / 2 + tfs * 0.36)}" text-anchor="middle" font-size="${r(tfs)}" fill="#FFFFFF" class="h">${title}</text>`;
  // progress: a baked slice for each solved problem, the current one bounces, dashed for the rest
  { const [px, py, ps, pk] = P.prog;
    for (let i = 0; i < total; i++) { const x = px + i * ps;
      if (results[i]) g += `<g class="still">${bread(x, py, pk)}</g>`;
      else if (i === idx) g += `<circle class="halo" cx="${x}" cy="${py - 40 * pk * 1.2}" r="${62 * pk}" fill="#FFE14D" style="filter: blur(${pad ? 6 : 4}px)"/><g class="cur"><g class="still">${bread(x, py, pk * 1.18)}</g></g>`;
      else g += unitOut(x, py, pk);
    }
    g += `<text x="${px + 10 * ps - ps * 0.3}" y="${py - (pad ? 8 : 4)}" font-size="${pad ? 22 : 14}" class="h" fill="#9A5F2C">${idx + 1} / ${total}</text>`; }
  // question card
  { const [qx, qy, qw, qh] = P.q, s = qh * 0.74;
    g += card(qx, qy, qw, qh, qh / 2, '#FFFFFF', 0, pad ? 6 : 4) + speaker(qx + (qh - s) / 2 + (pad ? 4 : 2), qy + (qh - s) / 2, s);
    const plain = p.q.map((x) => (typeof x === 'string' ? x : String(x.n))).join('');
    const lead = SOUND ? qh : qh * 0.35, maxW = qw - lead - 30, fs = Math.min(P.qfs, (P.qfs * maxW) / Math.max(1, textW(plain, P.qfs)));
    g += `<text x="${qx + lead + (pad ? 14 : 8)}" y="${qy + qh / 2 + fs * 0.36}" font-size="${r(fs)}" class="h" fill="${DARK}">${segs(p.q)}</text>`; }
  USED = false; // the 오늘의 빵 tag only when the picture really counts the picked bread
  g += drawPicture(P, p);
  return g;
}
const segs = (q: Seg[]) => q.map((x) => (typeof x === 'string' ? esc(x) : `<tspan fill="#F2663F">${esc(String(x.n))}</tspan>`)).join('');

// ------------------------------------------------------------------ picture panel
function drawPicture(P: Geo, p: OpProblem) {
  const pad = P.pad, [x, y, w, h] = P.pic, k = pad ? 1 : 0.56, dev = pad ? 'pad' : 'phone';
  let g = card(x, y, w, h, pad ? 30 : 18, '#FFFBF2', 0, pad ? 6 : 4);
  const ah = pad ? 34 : 18;
  g += `<clipPath id="pc${dev}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${pad ? 30 : 18}"/></clipPath><g clip-path="url(#pc${dev})">`;
  // (그림판 안 작은 차양은 뺌, 2026-12-19: 위 큰 천막과 겹쳐 어색함)
  const cy = y + h * (pad ? 0.66 : 0.68), ct = pad ? 30 : 16, cf = pad ? 64 : 30;
  g += `<path d="M${x + 14} ${cy + ct} L${x + 40 * k} ${cy} H${x + w - 40 * k} L${x + w - 14} ${cy + ct} Z" fill="#F2BC80"/><path d="M${x + 40 * k + 10} ${cy + 4} H${x + w * 0.5}" stroke="#FFFFFF" stroke-opacity=".45" stroke-width="${pad ? 5 : 3}" stroke-linecap="round"/><rect x="${x + 14}" y="${cy + ct}" width="${w - 28}" height="${cf}" fill="#DA9658"/><rect x="${x + 14}" y="${cy + ct}" width="${w - 28}" height="${pad ? 6 : 3}" fill="#C27D41"/>`;
  for (let i = 1; i < 6; i++) g += `<path d="M${r(x + 14 + (w - 28) * i / 6)} ${cy + ct + 10} V${cy + ct + cf - 6}" stroke="#C98648" stroke-width="2" stroke-linecap="round"/>`;
  g += `</g>`;
  const C = { x, y, w, h, k, pad, cy, ct, cf, base: cy + ct * 0.55, top: y + ah + (pad ? 16 : 6) };
  const pic = p.pic;
  if (pic.t === 'plates') g += backWall(C) + plates(C, pic);
  // 상자·쟁반은 선반 아래에서만 쌓음
  else if (pic.t === 'blocks') g += backWall(C, 'store') + blocks({ ...C, top: shelfY(C) + 9 * C.k + (pad ? 22 : 12) }, pic.n);
  else if (pic.t === 'line') g += backWall(C, 'bunting') + line(C, pic.seq);
  else if (pic.t === 'jump') g += backWall(C, 'bunting') + jump(C, pic);
  else if (pic.t === 'tenframe') g += backWall(C, 'store') + tenframe(C, pic);
  else if (pic.t === 'bond') g += backWall(C, 'menu') + bond(C, pic);
  else g += backWall(C, 'menu') + cards(C, pic);
  // (친구와 말풍선은 오른쪽 답 칸 아래로 옮김, 2026-12-19)
  if (USED) g += todayTag(C, BREADS[BK].name);
  return g;
}
/** '오늘의 빵 · 도넛' 이름표: 진열대 아래, 그림판 맨 아래 가운데 (고른 빵일 때만) */
function todayTag(C: { x: number; y: number; w: number; h: number; pad: boolean; cy: number; ct: number; cf: number }, name: string) {
  const fs = C.pad ? 18 : 11, a = '오늘의 빵 · ', ic = fs * 1.7, tw = ic + textW(a + name, fs) + fs * 1.6, th = fs * 2;
  const cy = (C.cy + C.ct + C.cf + C.y + C.h) / 2, x0 = C.x + C.w / 2 - tw / 2;
  return `<rect x="${r(x0)}" y="${r(cy - th / 2)}" width="${r(tw)}" height="${r(th)}" rx="${r(th / 2)}" fill="#FFFFFF" stroke="#F2C9A0" stroke-width="${C.pad ? 2 : 1.4}"/>`
    + `<g class="pbq">${breadAt(x0 + fs * 0.5 + ic / 2, cy + ic * 0.42, ic / 105, BK)}</g>`
    + `<text x="${r(x0 + fs * 0.8 + ic)}" y="${r(cy + fs * 0.36)}" font-size="${fs}" class="h" fill="#9A5F2C">${esc(a)}<tspan fill="#E8573A">${esc(name)}</tspan></text>`;
}
type Ctx = { x: number; y: number; w: number; h: number; k: number; pad: boolean; cy: number; ct: number; cf: number; base: number; top: number };

const tag = (C: Ctx, tx: number, t: string) => {
  const th = C.pad ? 34 : 20, tw = Math.max(C.pad ? 76 : 44, textW(t, C.pad ? 24 : 14) + (C.pad ? 28 : 16)), ty = C.cy + C.ct + (C.cf - th) / 2;
  return `<rect x="${r(tx - tw / 2)}" y="${r(ty + (C.pad ? 3 : 2))}" width="${r(tw)}" height="${th}" rx="${th / 2}" fill="#B0703A" opacity=".5"/><rect x="${r(tx - tw / 2)}" y="${r(ty)}" width="${r(tw)}" height="${th}" rx="${th / 2}" fill="#FFFFFF"/><text x="${r(tx)}" y="${r(ty + th * 0.72)}" text-anchor="middle" font-size="${C.pad ? 24 : 14}" class="h" fill="${DARK}">${esc(t)}</text>`;
};
const BADGE: Record<string, [string, string]> = { '+': ['#FF8A68', '#D9502F'], '−': ['#5C9BFF', '#2F6BF0'], '×': ['#B98CFF', '#8A55EE'] };
const badge = (cx: number, cy: number, k: number, _pad: boolean, sym: string) => {
  const [a, d] = BADGE[sym] || BADGE['+'], rr = 22 * k, m = 9 * k, sw = Math.max(3, 5.5 * k);
  const mark = sym === '+' ? `M0 ${-m} V${m} M${-m} 0 H${m}` : sym === '−' ? `M${-m} 0 H${m}` : `M${-m * 0.8} ${-m * 0.8} L${m * 0.8} ${m * 0.8} M${m * 0.8} ${-m * 0.8} L${-m * 0.8} ${m * 0.8}`;
  return `<g transform="translate(${r(cx)} ${r(cy)})"><circle cy="${r(3 * k)}" r="${rr}" fill="${d}"/><circle r="${rr}" fill="${a}"/><ellipse cy="${r(-rr * 0.45)}" rx="${r(rr * 0.6)}" ry="${r(rr * 0.3)}" fill="#FFFFFF" opacity=".35"/><path d="${mark}" stroke="#FFFFFF" stroke-width="${r(sw)}" stroke-linecap="round"/></g>`;
};
const plateAt = (C: Ctx, pcx: number, rx: number) =>
  `<g transform="translate(${r(pcx)} ${r(C.base)})"><ellipse cx="0" cy="${r(5 * C.k)}" rx="${r(rx)}" ry="${r(14 * C.k)}" fill="#D6CFE4"/><ellipse cx="0" cy="0" rx="${r(rx)}" ry="${r(14 * C.k)}" fill="#FFFFFF"/><ellipse cx="0" cy="1" rx="${r(rx * 0.72)}" ry="${r(9 * C.k)}" fill="#F3EFF8"/></g>`;

/** 그림판 위쪽 꾸밈(연하게): 매달린 조명 두 개 + 문제 종류마다 다른 뒷벽 (2026-12-19 접시, 2026-12-21 묶음·순서·카드)
 *  - 'shelf'   접시 문제: 선반 위 밀가루·잼·밀대·바게트
 *  - 'store'   묶음(상자·쟁반): 선반 위 밀가루 포대·달걀 바구니·우유병·설탕 통 (상자·쟁반은 세는 물건이라 벽에 두지 않음)
 *  - 'bunting' 수의 순서: 선반 대신 가랜드(식빵·하트·동그라미, 숫자 없음) + 벽시계·화분
 *  - 'menu'    큰 수 카드: 선반 양 끝에만 케이크 받침·거품기 컵·쿠키 병·잼 (가운데는 '모두 ○개' 글자 자리) */
type Wall = 'shelf' | 'store' | 'bunting' | 'menu';
const shelfY = (C: Ctx) => C.y + C.h * 0.27;
function backWall(C: Ctx, kind: Wall = 'shelf') {
  const { x, y, w, h, k } = C, sy = shelfY(C), pt = 9 * k;
  let g = '';
  // 조명 빛(가장 뒤)
  const lamps: [number, string, string][] = [[0.27, '#7CD3B4', '#4FB08F'], [0.73, '#FFC845', '#E3A21A']];
  const ly = y + h * (C.pad ? 0.11 : 0.12);
  g += `<defs><linearGradient id="lb${C.pad ? 'p' : 'm'}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE7A0" stop-opacity=".55"/><stop offset="1" stop-color="#FFE7A0" stop-opacity="0"/></linearGradient></defs>`;
  lamps.forEach(([fx]) => { const cx = x + w * fx; g += `<path d="M${r(cx - 20 * k)} ${r(ly + 4 * k)} L${r(cx + 20 * k)} ${r(ly + 4 * k)} L${r(cx + 110 * k)} ${r(C.base)} L${r(cx - 110 * k)} ${r(C.base)} Z" fill="url(#lb${C.pad ? 'p' : 'm'})"/>`; });
  const item = (cx: number, body: string, yy = sy) => `<g transform="translate(${r(cx)} ${r(yy)}) scale(${k})">${body}</g>`;
  if (kind === 'bunting') {
    const x0 = x + 26 * k, x1 = x + w - 26 * k, top = y + h * 0.2, sag = 26 * k, n = 9, cols = ['#FFB3C2', '#FFD36B', '#9FE0C8', '#F6C48E'];
    g += `<g opacity=".72"><path d="M${r(x0)} ${r(top)} Q${r((x0 + x1) / 2)} ${r(top + sag * 2)} ${r(x1)} ${r(top)}" stroke="#C4884E" stroke-width="${r(Math.max(1.5, 2.5 * k))}" fill="none"/>`;
    for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, fx = x0 + (x1 - x0) * t, fy = top + sag * 4 * t * (1 - t);
      g += `<g transform="translate(${r(fx)} ${r(fy)}) scale(${k})"><path d="M-15 0 H15 L0 30 Z" fill="${cols[i % 4]}"/>`
        + (i % 3 === 0 ? '<path d="M-6 9 C-6 4 6 4 6 9 V16 H-6 Z" fill="#FFFFFF" opacity=".85"/>'
          : i % 3 === 1 ? '<path d="M0 17 C-8 11 -6 5 -2.5 5 C-1 5 0 6.5 0 7.5 C0 6.5 1 5 2.5 5 C6 5 8 11 0 17 Z" fill="#FFFFFF" opacity=".85"/>'
          : '<circle cy="10" r="4" fill="#FFFFFF" opacity=".85"/>') + '</g>'; }
    // 양쪽 벽: 왼쪽 벽시계(바늘만, 숫자 없음), 오른쪽 작은 화분
    g += item(x + w * 0.08, '<circle cy="-24" r="17" fill="#FFFFFF" stroke="#E0A86C" stroke-width="5"/><path d="M0 -24 V-34 M0 -24 L7 -20" stroke="#C4884E" stroke-width="3" stroke-linecap="round"/>', y + h * 0.46);
    g += item(x + w * 0.92, '<path d="M-12 -18 H12 L9 0 H-9 Z" fill="#F2A27A"/><path d="M0 -18 C-2 -30 -12 -34 -14 -40 C-4 -40 2 -32 0 -18 C2 -30 10 -36 14 -38 C12 -28 6 -22 0 -18" fill="#7CD3B4"/>', y + h * 0.46);
    g += '</g>';
  } else {
  // 선반
  g += `<g opacity=".7"><rect x="${r(x + 26 * k)}" y="${r(sy)}" width="${r(w - 52 * k)}" height="${r(pt)}" rx="${r(3 * k)}" fill="#E0A86C"/><rect x="${r(x + 26 * k)}" y="${r(sy + pt)}" width="${r(w - 52 * k)}" height="${r(4 * k)}" fill="#C4884E"/>`;
  [0.12, 0.88].forEach((fx) => { const bx = x + w * fx; g += `<path d="M${r(bx - 3 * k)} ${r(sy + pt)} H${r(bx + 3 * k)} V${r(sy + pt + 18 * k)} L${r(bx - 3 * k)} ${r(sy + pt + 10 * k)} Z" fill="#C4884E"/>`; });
  const flour = '<path d="M-20 0 C-24 -18 -20 -34 -14 -40 H14 C20 -34 24 -18 20 0 Z" fill="#F6EEDF"/><path d="M-14 -40 C-8 -46 8 -46 14 -40" stroke="#D9B98C" stroke-width="3" fill="none"/><path d="M-8 -22 C-4 -28 4 -28 8 -22 M0 -30 V-10" stroke="#E0B66A" stroke-width="2.5" fill="none" stroke-linecap="round"/>';
  if (kind === 'store') {
    // 창고 선반: 밀가루 포대 둘, 달걀 바구니, 우유병, 설탕 통
    g += item(x + w * 0.08, flour) + item(x + w * 0.17, '<g transform="scale(.8)">' + flour + '</g>');
    g += item(x + w * 0.42, '<ellipse cx="-9" cy="-14" rx="8" ry="10" fill="#FFF6E6"/><ellipse cx="7" cy="-15" rx="8" ry="10" fill="#FBEBD2"/><ellipse cx="-1" cy="-19" rx="7" ry="9" fill="#FFFDF7"/><path d="M-20 -12 H20 L16 0 H-16 Z" fill="#D9A066"/><path d="M-18 -6 H18" stroke="#B87D45" stroke-width="2"/>');
    g += item(x + w * 0.6, '<rect x="-9" y="-30" width="18" height="30" rx="6" fill="#FFFFFF"/><rect x="-6" y="-38" width="12" height="9" rx="3" fill="#9FC8FF"/><rect x="-9" y="-18" width="18" height="8" fill="#BFDDFF"/>');
    g += item(x + w * 0.88, '<rect x="-16" y="-28" width="32" height="28" rx="7" fill="#FFE3EA"/><rect x="-18" y="-33" width="36" height="8" rx="4" fill="#F7A9BC"/><rect x="-9" y="-19" width="18" height="9" rx="4" fill="#FFFFFF" opacity=".85"/>');
  } else if (kind === 'menu') {
    // 양 끝에만: 케이크 받침, 거품기 컵 | 쿠키 병, 잼
    g += item(x + w * 0.09, '<path d="M-20 -2 H20 M0 -2 V-10 M-16 -10 H16" stroke="#E0A86C" stroke-width="3" stroke-linecap="round"/><path d="M-13 -10 V-24 C-13 -32 13 -32 13 -24 V-10 Z" fill="#FFD9E2"/><path d="M-13 -22 C-8 -18 -4 -24 0 -20 C4 -24 8 -18 13 -22" stroke="#FFFFFF" stroke-width="3" fill="none"/><circle cy="-33" r="4" fill="#FF7E8E"/>');
    g += item(x + w * 0.2, '<rect x="-10" y="-20" width="20" height="20" rx="5" fill="#9FE0C8"/><path d="M-4 -20 L-8 -40 M3 -20 L6 -42" stroke="#C8CDD6" stroke-width="3" stroke-linecap="round"/><ellipse cx="-8" cy="-46" rx="5" ry="8" fill="none" stroke="#C8CDD6" stroke-width="2.5"/><rect x="4" y="-52" width="5" height="14" rx="2.5" fill="#E2A55C"/>');
    g += item(x + w * 0.8, '<rect x="-15" y="-30" width="30" height="30" rx="9" fill="#FFFFFF" opacity=".9"/><rect x="-11" y="-36" width="22" height="8" rx="4" fill="#E39A55"/><circle cx="-5" cy="-12" r="5" fill="#E9B27A"/><circle cx="5" cy="-18" r="5" fill="#D9955A"/><circle cx="6" cy="-7" r="4" fill="#E9B27A"/>');
    g += item(x + w * 0.91, '<rect x="-9" y="-26" width="18" height="26" rx="5" fill="#FFD36B"/><rect x="-10" y="-31" width="20" height="7" rx="2" fill="#E39A55"/>');
  } else {
  // 소품: 밀가루 포대, 잼 병 둘, 밀대, 바게트 바구니
  g += item(x + w * 0.09, flour);
  g += item(x + w * 0.4, '<rect x="-30" y="-26" width="18" height="26" rx="5" fill="#FFB3C2"/><rect x="-31" y="-31" width="20" height="7" rx="2" fill="#E39A55"/><rect x="-6" y="-20" width="16" height="20" rx="5" fill="#FFD36B"/><rect x="-7" y="-25" width="18" height="6" rx="2" fill="#E39A55"/>');
  g += item(x + w * 0.58, '<rect x="-26" y="-10" width="40" height="10" rx="5" fill="#EBC48F"/><rect x="-36" y="-7" width="12" height="4" rx="2" fill="#C98A4E"/><rect x="12" y="-7" width="12" height="4" rx="2" fill="#C98A4E"/>');
  g += item(x + w * 0.9, '<path d="M-10 -14 L4 -52" stroke="#E2A55C" stroke-width="10" stroke-linecap="round"/><path d="M6 -14 L16 -48" stroke="#EDB872" stroke-width="10" stroke-linecap="round"/><path d="M-22 -18 H22 L18 0 H-18 Z" fill="#C98A4E"/><path d="M-20 -11 H20" stroke="#A86F3A" stroke-width="2"/>');
  }
  g += '</g>';
  }
  // 조명(선반 앞)
  lamps.forEach(([fx, a, d]) => { const cx = x + w * fx; g += `<path d="M${r(cx)} ${y} V${r(ly - 16 * k)}" stroke="#8C6A4A" stroke-width="${r(Math.max(1.5, 2.5 * k))}"/><path d="M${r(cx - 24 * k)} ${r(ly + 2 * k)} C${r(cx - 24 * k)} ${r(ly - 20 * k)} ${r(cx + 24 * k)} ${r(ly - 20 * k)} ${r(cx + 24 * k)} ${r(ly + 2 * k)} Z" fill="${a}"/><path d="M${r(cx - 24 * k)} ${r(ly + 2 * k)} H${r(cx + 24 * k)}" stroke="${d}" stroke-width="${r(3 * k)}" stroke-linecap="round"/><ellipse cx="${r(cx)}" cy="${r(ly + 5 * k)}" rx="${r(8 * k)}" ry="${r(5 * k)}" fill="#FFF4C8"/>`; });
  return g;
}

function plates(C: Ctx, pic: Extract<Pic, { t: 'plates' }>) {
  const G = pic.groups.length, slotW = (C.w - 40) / G;
  let g = '', pics = '';
  const centers: number[] = [];
  pic.groups.forEach((n, gi) => {
    const pcx = C.x + 20 + slotW * (gi + 0.5);
    centers.push(pcx);
    const unknown = pic.unknown === gi;
    const rowN = n <= 5 ? n : Math.ceil(n / 2);
    const maxSp = 46 * C.k * 1.3, sp = Math.min(maxSp, (slotW * 0.86) / Math.max(rowN, 1));
    const s = Math.min(0.6 * C.k * 1.3, (sp * 1.25) / 80);
    // 접시 폭: 식빵 줄 너비(반쪽 식빵 40·s 포함)에 맞춤, 두 줄 수가 같으면 엇갈린 만큼 더
    const even = n > 5 && n % 2 === 0;
    const rx = Math.max(56 * C.k, Math.min(slotW * 0.49, ((rowN - 1) / 2 + (even ? 0.25 : 0)) * sp + 40 * s + 10 * C.k));
    g += plateAt(C, pcx, rx);
    if (unknown) {
      const qs = 0.62 * C.k * 1.3;
      pics += unitOut(pcx, C.base + 2 * C.k, qs) + `<text x="${r(pcx)}" y="${r(C.base - (BK === 'sik' ? 40 : 28) * qs)}" text-anchor="middle" font-size="${r(64 * qs)}" class="h qm" fill="#FF5FA0">?</text>`;
    } else {
      const eatenFrom = pic.eaten != null ? n - pic.eaten : n;
      const rows = n <= 5 ? [n] : [Math.ceil(n / 2), Math.floor(n / 2)];
      let idx = 0;
      rows.forEach((cnt, ri) => {
        const back = rows.length === 2 && ri === 0, yy = C.base + 2 * C.k - (back ? 30 * C.k : 0), ss = back ? s * 0.9 : s;
        for (let i = 0; i < cnt; i++, idx++) {
          const bx = pcx + (i - (cnt - 1) / 2) * sp + (rows.length === 2 && rows[0] === rows[1] ? (back ? sp * 0.25 : -sp * 0.25) : 0);
          pics += idx >= eatenFrom ? unitOut(bx, yy, ss) : bread(bx, yy, ss);
        }
      });
    }
    const t = pic.tags?.[gi];
    if (t) g += tag(C, pcx, t);
  });
  g += `<g class="pic">${pics}</g>`;
  // + 표시는 진열대 앞 이름표 줄 가운데: '7개 + 9개' (2026-12-19)
  if (pic.sym && G === 2) g += badge((centers[0] + centers[1]) / 2, C.cy + C.ct + C.cf / 2 - 2 * C.k, C.k * 0.82, C.pad, pic.sym);
  if (pic.total != null) g += topText(C, `모두 ${pic.total}개`);
  if (pic.eaten) {
    const t = `${pic.eaten}개 먹었어요`;
    g += `<text x="${r(centers[0])}" y="${r(C.y + C.h * 0.27 + (C.pad ? 44 : 24))}" text-anchor="middle" font-size="${C.pad ? 24 : 14}" class="h" fill="#2F6BF0">${t}</text>`;
  }
  return g;
}

function blocks(C: Ctx, n: number) {
  const h = Math.floor(n / 100), t = Math.floor((n % 100) / 10), o = n % 10;
  const parts = ([[h, 'crate', '상자'], [t, 'tray', '쟁반'], [o, 'one', '개']] as [number, string, string][]).filter(([c]) => c > 0);
  const G = parts.length, slotW = (C.w - 40) / G, k = C.k;
  let g = '', pics = '';
  parts.forEach(([c, kind, unit], gi) => {
    const gx = C.x + 20 + slotW * (gi + 0.5);
    const cols = Math.min(c, kind === 'one' ? 5 : 3), rows = Math.ceil(c / cols);
    const cw = kind === 'crate' ? 58 * k : kind === 'tray' ? 62 * k : 34 * k, chh = kind === 'crate' ? 50 * k : kind === 'tray' ? 30 * k : 40 * k;
    const sc = Math.min(1, (slotW * 0.9) / (cols * cw), (C.base - C.top - 10) / (rows * chh));
    const W = cw * sc, Hh = chh * sc;
    for (let i = 0; i < c; i++) {
      const col = i % cols, row = Math.floor(i / cols);
      const cx = gx + (col - (cols - 1) / 2) * W, by = C.base - (rows - 1 - row) * Hh;
      if (kind === 'one') pics += bread(cx, by, 0.34 * k * sc);
      else if (kind === 'tray') pics += tray(cx, by, W * 0.94, Hh * 0.9);
      else pics += crate(cx, by, W * 0.92, Hh * 0.92, k);
    }
    g += tag(C, gx, kind === 'one' ? `${c}개` : `${c}${unit}`);
  });
  return g + `<g class="pic">${pics}</g>`;
}
function tray(cx: number, by: number, w: number, h: number) {
  // a baking tray with ten little toasts (2 rows of 5)
  let s = `<rect x="${r(cx - w / 2)}" y="${r(by - h + h * 0.08)}" width="${r(w)}" height="${r(h)}" rx="${r(h * 0.22)}" fill="#B9773C"/><rect x="${r(cx - w / 2)}" y="${r(by - h)}" width="${r(w)}" height="${r(h)}" rx="${r(h * 0.22)}" fill="#DA9658"/>`;
  const cs = Math.min((w * 0.84) / 5, (h * 0.78) / 2), x0 = cx - cs * 2.5, y0 = by - h + (h - cs * 2) / 2;
  for (let i = 0; i < 10; i++) { const c = i % 5, rr = Math.floor(i / 5);
    s += `<rect x="${r(x0 + c * cs + cs * 0.08)}" y="${r(y0 + rr * cs + cs * 0.08)}" width="${r(cs * 0.84)}" height="${r(cs * 0.84)}" rx="${r(cs * 0.28)}" fill="#E99A45"/><rect x="${r(x0 + c * cs + cs * 0.2)}" y="${r(y0 + rr * cs + cs * 0.22)}" width="${r(cs * 0.6)}" height="${r(cs * 0.6)}" rx="${r(cs * 0.2)}" fill="#FFF5DC"/>`; }
  return s;
}
function crate(cx: number, by: number, w: number, h: number, _k: number) {
  const fs = Math.max(10, h * 0.42);
  return `<rect x="${r(cx - w / 2)}" y="${r(by - h + h * 0.08)}" width="${r(w)}" height="${r(h)}" rx="${r(h * 0.14)}" fill="#D9822F"/><rect x="${r(cx - w / 2)}" y="${r(by - h)}" width="${r(w)}" height="${r(h)}" rx="${r(h * 0.14)}" fill="#F2A14E"/><rect x="${r(cx - w / 2 + w * 0.08)}" y="${r(by - h + h * 0.08)}" width="${r(w * 0.84)}" height="${r(h * 0.2)}" rx="${r(h * 0.1)}" fill="#FFFFFF" opacity=".35"/><text x="${r(cx)}" y="${r(by - h * 0.2)}" text-anchor="middle" font-size="${r(fs)}" class="h" fill="#FFFFFF">100</text>`;
}

function line(C: Ctx, seq: (number | null)[]) {
  const n = seq.length, slotW = (C.w - 40) / n, s = Math.min(0.78 * C.k, (slotW * 1.0) / 84);
  let g = '', pics = '';
  seq.forEach((v, i) => {
    const bx = C.x + 20 + slotW * (i + 0.5);
    if (v == null) pics += outline(bx, C.base, s) + `<text x="${r(bx)}" y="${r(C.base - 50 * s + 22 * s)}" text-anchor="middle" font-size="${r(60 * s)}" class="h qm" fill="#FF5FA0">?</text>`;
    else pics += numSlice(bx, C.base, s, String(v));
    if (i < n - 1) g += `<path d="M${r(bx + slotW * 0.42)} ${r(C.cy + C.ct + C.cf / 2)} l${r(10 * C.k)} 0" stroke="#FFFFFF" stroke-width="${C.pad ? 4 : 3}" stroke-linecap="round"/>`;
  });
  return g + `<g class="pic">${pics}</g>`;
}

function cards(C: Ctx, pic: Extract<Pic, { t: 'cards' }>) {
  let g = '', pics = '';
  const n = pic.nums.length, slotW = (C.w - 40) / n, s = Math.min(1.0 * C.k, (slotW * 0.9) / 84);
  const xs = pic.nums.map((_, i) => C.x + 20 + slotW * (i + 0.5));
  pic.nums.forEach((v, i) => {
    if (v == null) pics += outline(xs[i], C.base, s) + `<text x="${r(xs[i])}" y="${r(C.base - 50 * s + 22 * s)}" text-anchor="middle" font-size="${r(60 * s)}" class="h qm" fill="#FF5FA0">?</text>`;
    else pics += numSlice(xs[i], C.base, s, String(v));
  });
  if (pic.sym && n === 2) g += badge((xs[0] + xs[1]) / 2, C.base - 50 * s, C.k, C.pad, pic.sym);
  if (pic.total != null) {
    const t = `모두 ${pic.total}개`;
    g += `<text x="${r(C.x + C.w / 2)}" y="${r(C.top + (C.pad ? 30 : 16))}" text-anchor="middle" font-size="${C.pad ? 30 : 17}" class="h" fill="${DARK}">${t}</text>`;
  }
  return g + `<g class="pic">${pics}</g>`;
}

/** 그림판 위쪽 가운데 큰 글씨 ('모두 10개') — 흰 알약 위에 */
function topText(C: Ctx, t: string) {
  const fs = C.pad ? 30 : 17, tw = textW(t, fs) + (C.pad ? 36 : 20), th = fs * 1.5, cx = C.x + C.w / 2, ty = C.top + (C.pad ? 4 : 2);
  return `<rect x="${r(cx - tw / 2)}" y="${r(ty)}" width="${r(tw)}" height="${r(th)}" rx="${r(th / 2)}" fill="#FFFFFF" opacity=".92"/><text x="${r(cx)}" y="${r(ty + th * 0.68)}" text-anchor="middle" font-size="${fs}" class="h" fill="${DARK}">${esc(t)}</text>`;
}

/** 수 줄 뛰기 (2026-12-21, 빵은 자 아래·뜀은 위): 진열대 위 흰 자(눈금 lo~hi), 출발 숫자 밑에 작은 빵이 꼬리로 출발 칸을 가리킴,
 *  자 위는 뜀 전용(칸마다 크고 둥근 점선 무지개 + 꼭대기 흰 숫자 배지), 도착 칸 위 높이 ? */
function jump(C: Ctx, pic: Extract<Pic, { t: 'jump' }>) {
  const k = C.k, n = pic.hi - pic.lo, x0 = C.x + 40 * k, x1 = C.x + C.w - 40 * k, step = (x1 - x0) / n;
  const ry = C.cy - 22 * k, rh = 54 * k, X = (v: number) => x0 + (v - pic.lo) * step;
  const end = pic.from + pic.dir * pic.n, fs = C.pad ? 28 : 17, d = pic.dir;
  const orange = '#FF8A68', sw = r(Math.max(2, 4.5 * k));
  // 자: 그림자 + 흰 판 + 눈금·숫자
  let g = `<rect x="${r(x0 - 26 * k)}" y="${r(ry + 5 * k)}" width="${r(x1 - x0 + 52 * k)}" height="${r(rh)}" rx="${r(rh / 2)}" fill="#C27D41" opacity=".35"/><rect x="${r(x0 - 26 * k)}" y="${r(ry)}" width="${r(x1 - x0 + 52 * k)}" height="${r(rh)}" rx="${r(rh / 2)}" fill="#FFFFFF"/>`;
  for (let v = pic.lo; v <= pic.hi; v++) {
    const x = X(v), start = v === pic.from;
    g += `<path d="M${r(x)} ${r(ry)} V${r(ry + 11 * k)}" stroke="#D9B98C" stroke-width="${r(Math.max(1.5, 3 * k))}" stroke-linecap="round"/>`;
    if (start) g += `<circle cx="${r(x)}" cy="${r(ry + rh * 0.6)}" r="${r(19 * k)}" fill="${orange}"/>`;
    g += `<text x="${r(x)}" y="${r(ry + rh * 0.6 + fs * 0.36)}" text-anchor="middle" font-size="${fs}" class="h" fill="${start ? '#FFFFFF' : DARK}">${v}</text>`;
  }
  // 뜀: 한 칸마다 크고 둥근 점선 무지개, 끝에 화살촉, 꼭대기에 흰 동그라미 숫자 배지
  const hy = ry - 4 * k, P = step * 0.85, br = Math.min(15 * k, step * 0.42);
  let badges = '';
  for (let i = 0; i < pic.n; i++) {
    const a = X(pic.from + d * i), b = X(pic.from + d * (i + 1)), mx = (a + b) / 2, top = hy - P;
    // 두 개의 3차 곡선 대신 하나의 둥근 아치(시작·끝이 거의 수직으로 올라감)
    g += `<path d="M${r(a)} ${r(hy)} C${r(a)} ${r(hy - P * 1.33)} ${r(b)} ${r(hy - P * 1.33)} ${r(b)} ${r(hy)}" fill="none" stroke="${orange}" stroke-width="${sw}" stroke-dasharray="${r(8 * k)} ${r(6 * k)}" stroke-linecap="round"/>`;
    g += `<path d="M${r(b - 7 * k)} ${r(hy - 11 * k)} L${r(b)} ${r(hy)} L${r(b + 7 * k)} ${r(hy - 11 * k)}" fill="none" stroke="${orange}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
    badges += `<circle cx="${r(mx)}" cy="${r(top + 2 * k)}" r="${r(br)}" fill="#C27D41" opacity=".25"/><circle cx="${r(mx)}" cy="${r(top)}" r="${r(br)}" fill="#FFFFFF" stroke="${orange}" stroke-width="${r(Math.max(1.5, 2.5 * k))}"/>`
      + `<text x="${r(mx)}" y="${r(top + br * 0.42)}" text-anchor="middle" font-size="${r(br * 1.25)}" class="h" fill="#E0663F">${i + 1}</text>`;
  }
  g += badges;
  // 도착 ?: 마지막 무지개 배지보다 위, 도착 눈금 바로 위
  const qr = 22 * k, qy = hy - P - br - qr - 8 * k, ex = X(end);
  const qm = `<circle cx="${r(ex)}" cy="${r(qy)}" r="${r(qr)}" fill="#FFFFFF" stroke="#FF5FA0" stroke-width="${r(Math.max(2, 3.5 * k))}" stroke-dasharray="${r(6 * k)} ${r(4 * k)}"/><text x="${r(ex)}" y="${r(qy + 13 * k)}" text-anchor="middle" font-size="${r(36 * k)}" class="h qm" fill="#FF5FA0">?</text>`;
  // 출발 빵: 자 아래, 출발 숫자 바로 밑 (위로 뾰족한 꼬리가 출발 칸을 가리킴)
  const sx = X(pic.from), tb = ry + rh + 2 * k, s = 0.5 * k, bb = tb + 10 * k + 90 * s;
  const tail = `<path d="M${r(sx)} ${r(tb)} L${r(sx + 9 * k)} ${r(tb + 11 * k)} H${r(sx - 9 * k)} Z" fill="${orange}"/>`;
  return g + qm + `<g class="pic">${tail}${bread(sx, bb, s)}</g>`;
}

/** 10칸 쟁반 (2026-12-21): 5×2 칸. fill = 처음부터 있던 빵, add = 반짝이는 새 빵(빈칸을 채움),
 *  loose = 쟁반 밖 낱개, eaten = 먹은 빵(낱개 끝부터, 그다음 쟁반 끝부터 점선) */
function tenframe(C: Ctx, pic: Extract<Pic, { t: 'tenframe' }>) {
  const k = C.k, loose = pic.loose || 0, add = pic.add || 0, eaten = pic.eaten || 0;
  const lc = loose ? Math.min(loose, 5) : 0, lrows = loose > 5 ? 2 : 1;
  const avail = C.w - 60 * k, top = shelfY(C) + 20 * k, availH = C.base - top - 8 * k;
  const cs = Math.min(72 * k, avail / (5.6 + (lc ? lc * 0.95 + 0.9 : 0)), availH / 2.4);
  const pw = cs * 0.24, tw = 5 * cs + pw * 2, th = 2 * cs + pw * 2, gap = lc ? cs * 0.7 : 0, lw = lc * cs * 0.95;
  const left = C.x + (C.w - (tw + gap + lw)) / 2, ty = C.base - th;
  let g = `<rect x="${r(left)}" y="${r(ty + 6 * k)}" width="${r(tw)}" height="${r(th)}" rx="${r(pw * 1.2)}" fill="#B9773C"/><rect x="${r(left)}" y="${r(ty)}" width="${r(tw)}" height="${r(th)}" rx="${r(pw * 1.2)}" fill="#DA9658"/><rect x="${r(left + pw * 0.5)}" y="${r(ty + pw * 0.25)}" width="${r(tw - pw)}" height="${r(pw * 0.35)}" rx="${r(pw * 0.17)}" fill="#FFFFFF" opacity=".3"/>`;
  let pics = '';
  const inTray = Math.min(10, pic.fill + add), eatTray = Math.max(0, eaten - loose), eatLoose = Math.min(eaten, loose);
  const s = (cs * 0.86) / 100;
  for (let i = 0; i < 10; i++) {
    const c = i % 5, rr = Math.floor(i / 5), cx = left + pw + c * cs + cs / 2, cyy = ty + pw + rr * cs;
    g += `<rect x="${r(cx - cs * 0.44)}" y="${r(cyy + cs * 0.06)}" width="${r(cs * 0.88)}" height="${r(cs * 0.88)}" rx="${r(cs * 0.22)}" fill="#F7D3A6"/>`;
    if (i >= inTray) continue;
    const isNew = i >= pic.fill, gone = i >= inTray - eatTray;
    if (isNew) pics += `<circle cx="${r(cx)}" cy="${r(cyy + cs * 0.5)}" r="${r(cs * 0.5)}" fill="#FFE14D" opacity=".75" style="filter: blur(${C.pad ? 4 : 2}px)"/>`;
    pics += gone ? unitOut(cx, cyy + cs * 0.92, s) : bread(cx, cyy + cs * 0.92, s);
  }
  // 낱개 (한 줄 5개까지, 6개부터 두 줄)
  for (let i = 0; i < loose; i++) {
    const c = i % 5, rr = Math.floor(i / 5), cx = left + tw + gap + c * cs * 0.95 + cs * 0.47, by = C.base - (lrows - 1 - rr) * cs * 1.02;
    const gone = i >= loose - eatLoose;
    if (add) pics += `<circle cx="${r(cx)}" cy="${r(by - cs * 0.45)}" r="${r(cs * 0.48)}" fill="#FFE14D" opacity=".75" style="filter: blur(${C.pad ? 4 : 2}px)"/>`;
    pics += gone ? unitOut(cx, by, s) : bread(cx, by, s);
  }
  g += tag(C, left + tw / 2, '10칸 쟁반');
  if (eaten) g += `<text x="${r(C.x + C.w / 2)}" y="${r(top - 2 * k)}" text-anchor="middle" font-size="${C.pad ? 24 : 14}" class="h" fill="#2F6BF0">${eaten}개 먹었어요</text>`;
  return g + `<g class="pic">${pics}</g>`;
}

/** 가르기 나무 (2026-12-21): 위 수 하나가 아래 두 수로. null은 점선 빵 + ? */
function bond(C: Ctx, pic: Extract<Pic, { t: 'bond' }>) {
  const k = C.k, cx = C.x + C.w / 2, avail = C.base - C.top;
  const s = Math.min(0.92 * k, (avail - 40 * k) / 210), sh = 100 * s;
  const topY = C.top + sh + 6 * k, botY = C.base, dx = Math.min(C.w * 0.26, 150 * k);
  const node = (x: number, y: number, v: number | null) => v == null
    ? outline(x, y, s) + `<text x="${r(x)}" y="${r(y - 50 * s + 22 * s)}" text-anchor="middle" font-size="${r(60 * s)}" class="h qm" fill="#FF5FA0">?</text>`
    : numSlice(x, y, s, String(v));
  let g = '';
  [-1, 1].forEach((d) => { g += `<path d="M${r(cx + d * 14 * k)} ${r(topY + 4 * k)} L${r(cx + d * dx)} ${r(botY - sh - 2 * k)}" stroke="#C98A4E" stroke-width="${r(Math.max(3, 7 * k))}" stroke-linecap="round"/>`; });
  const pics = node(cx, topY, pic.top) + node(cx - dx, botY, pic.left) + node(cx + dx, botY, pic.right);
  return g + `<g class="pic">${pics}</g>`;
}

/** the right-hand answer panel for a bakery problem */
export function opAnswer(p: OpProblem): AnswerSpec {
  return { lead: p.lead, color: '#E8573A', choices: p.choices.map((v) => (cx: number, cy: number, box: number) => numText(v, cx, cy, box, '#FFFFFF')), candy: true, helper: p.hint,
    answer: p.choices.indexOf(p.answer) };
}
