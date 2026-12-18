// Draws the 셈 빵집 problem screen for any generated problem.
// Ported from design/generators/prob.js (problemOp + choiceAnswer) so it looks exactly like ProblemOp.dc.html.
import * as TO from './art/toast';
import { ansRect, card, DARK, esc, helper, numText, r, speaker, textW, type AnswerSpec, type Dev, type Result } from './kit';
import { jo, SHORT, type OpProblem, type Pic, type Seg } from './op';
export { textW };

const outline = (x: number, y: number, s: number) =>
  `<path transform="translate(${r(x)} ${r(y)}) scale(${r(s * 1000) / 1000})" d="${TO.SL}" fill="#FFFFFF" fill-opacity=".75" stroke="#E2C08E" stroke-width="${r(3 / s)}" stroke-dasharray="${r(8 / s)} ${r(6 / s)}"/>`;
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
    pad, W: 844, H: 390, awn: 34, back: [14, 40, 40], sign: [62, 36, 172, 44, 20], prog: [270, 80, 55, 0.22],
    q: [14, 92, 816, 42], qfs: 19, pic: [14, 144, 392, 236], ans: ansRect('phone'),
  };
}


// ------------------------------------------------------------------ static layer (glossy style)
/** pink and white scallops along the top edge */
export const awning = (x0: number, w: number, y0: number, aw: number, n: number) => {
  let g = '';
  const step = w / n;
  for (let i = 0; i < n; i++) { const x = x0 + i * step; g += `<path d="M${r(x)} ${y0} H${r(x + step)} V${r(y0 + aw * 0.55)} A${r(step / 2)} ${r(aw * 0.45)} 0 0 1 ${r(x)} ${r(y0 + aw * 0.55)} Z" fill="${i % 2 ? '#FFFFFF' : '#FF9BB0'}"/>`; }
  return `<g>${g}</g>`;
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
  let g = paper(W, H, pad, dev);
  g += `<g style="filter: drop-shadow(0 ${pad ? 5 : 3}px 0 rgba(214, 150, 120, .25))">${awning(0, W, 0, P.awn, Math.ceil(W / (P.awn * 1.1)))}</g>`;
  // title sign
  const [sx, sy, sw, sh, sfs] = P.sign;
  const title = `${SHORT[p.unit]} · 레벨 ${p.level + 1}`;
  g += pill(sx, sy, sw, sh, '#FF8A68', '#D9502F') + `<g transform="translate(${sx + sh * 0.6} ${sy + sh * 0.86}) scale(${sh / 140})">${TO.slice(0, 0, 1)}</g><text x="${sx + sh * 1.1 + (sw - sh * 1.1) / 2}" y="${sy + sh * 0.68}" text-anchor="middle" font-size="${r(Math.min(sfs, (sfs * (sw - sh * 1.3)) / (textW(title, sfs) * 0.86)))}" fill="#FFFFFF" class="h">${title}</text>`;
  // progress: a baked slice for each solved problem, the current one bounces, dashed for the rest
  { const [px, py, ps, pk] = P.prog;
    for (let i = 0; i < total; i++) { const x = px + i * ps;
      if (results[i]) g += `<g class="still">${TO.slice(x, py, pk)}</g>`;
      else if (i === idx) g += `<circle class="halo" cx="${x}" cy="${py - 40 * pk * 1.2}" r="${62 * pk}" fill="#FFE14D" style="filter: blur(${pad ? 6 : 4}px)"/><g class="cur"><g class="still">${TO.slice(x, py, pk * 1.18)}</g></g>`;
      else g += outline(x, py, pk);
    }
    g += `<text x="${px + 10 * ps - ps * 0.3}" y="${py - (pad ? 8 : 4)}" font-size="${pad ? 22 : 14}" class="h" fill="#C08A55">${idx + 1} / ${total}</text>`; }
  // question card
  { const [qx, qy, qw, qh] = P.q, s = qh * 0.74;
    g += card(qx, qy, qw, qh, qh / 2, '#FFFFFF', 0, pad ? 6 : 4) + speaker(qx + (qh - s) / 2 + (pad ? 4 : 2), qy + (qh - s) / 2, s);
    const plain = p.q.map((x) => (typeof x === 'string' ? x : String(x.n))).join('');
    const maxW = qw - qh - 30, fs = Math.min(P.qfs, (P.qfs * maxW) / Math.max(1, textW(plain, P.qfs)));
    g += `<text x="${qx + qh + (pad ? 14 : 8)}" y="${qy + qh / 2 + fs * 0.36}" font-size="${r(fs)}" class="h" fill="${DARK}">${segs(p.q)}</text>`; }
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
  g += awning(x, w, y, ah, 8);
  const cy = y + h * (pad ? 0.58 : 0.68), ct = pad ? 30 : 16, cf = pad ? 64 : 30;
  g += `<path d="M${x + 14} ${cy + ct} L${x + 40 * k} ${cy} H${x + w - 40 * k} L${x + w - 14} ${cy + ct} Z" fill="#F2BC80"/><path d="M${x + 40 * k + 10} ${cy + 4} H${x + w * 0.5}" stroke="#FFFFFF" stroke-opacity=".45" stroke-width="${pad ? 5 : 3}" stroke-linecap="round"/><rect x="${x + 14}" y="${cy + ct}" width="${w - 28}" height="${cf}" fill="#DA9658"/><rect x="${x + 14}" y="${cy + ct}" width="${w - 28}" height="${pad ? 6 : 3}" fill="#C27D41"/>`;
  for (let i = 1; i < 6; i++) g += `<path d="M${r(x + 14 + (w - 28) * i / 6)} ${cy + ct + 10} V${cy + ct + cf - 6}" stroke="#C98648" stroke-width="2" stroke-linecap="round"/>`;
  g += `</g>`;
  const C = { x, y, w, h, k, pad, cy, ct, cf, base: cy + ct * 0.55, top: y + ah + (pad ? 16 : 6) };
  const pic = p.pic;
  if (pic.t === 'plates') g += plates(C, pic);
  else if (pic.t === 'blocks') g += blocks(C, pic.n);
  else if (pic.t === 'line') g += line(C, pic.seq);
  else g += cards(C, pic);
  g += chefTip(C, p.hint);
  return g;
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

function plates(C: Ctx, pic: Extract<Pic, { t: 'plates' }>) {
  const G = pic.groups.length, slotW = (C.w - 40) / G;
  let g = '', pics = '';
  const centers: number[] = [];
  pic.groups.forEach((n, gi) => {
    const pcx = C.x + 20 + slotW * (gi + 0.5);
    centers.push(pcx);
    const unknown = pic.unknown === gi;
    const rowN = n <= 5 ? n : Math.ceil(n / 2);
    const maxSp = 46 * C.k * 1.12, sp = Math.min(maxSp, (slotW * 0.86) / Math.max(rowN, 1));
    const s = Math.min(0.6 * C.k * 1.12, (sp * 1.25) / 80);
    const rx = Math.max(56 * C.k, Math.min(slotW * 0.48, (rowN * sp) / 2 + 26 * C.k));
    g += plateAt(C, pcx, rx);
    if (unknown) {
      const qs = 0.62 * C.k * 1.12;
      pics += outline(pcx, C.base + 2 * C.k, qs) + `<text x="${r(pcx)}" y="${r(C.base - 40 * qs)}" text-anchor="middle" font-size="${r(64 * qs)}" class="h qm" fill="#FF5FA0">?</text>`;
    } else {
      const eatenFrom = pic.eaten != null ? n - pic.eaten : n;
      const rows = n <= 5 ? [n] : [Math.ceil(n / 2), Math.floor(n / 2)];
      let idx = 0;
      rows.forEach((cnt, ri) => {
        const back = rows.length === 2 && ri === 0, yy = C.base + 2 * C.k - (back ? 30 * C.k : 0), ss = back ? s * 0.9 : s;
        for (let i = 0; i < cnt; i++, idx++) {
          const bx = pcx + (i - (cnt - 1) / 2) * sp + (back ? sp * 0.25 : 0);
          pics += idx >= eatenFrom ? outline(bx, yy, ss) : TO.slice(bx, yy, ss);
        }
      });
    }
    const t = pic.tags?.[gi];
    if (t) g += tag(C, pcx, t);
  });
  g += `<g class="pic">${pics}</g>`;
  if (pic.sym && G === 2) g += badge((centers[0] + centers[1]) / 2, C.cy - (C.pad ? 104 : 60) * C.k, C.k, C.pad, pic.sym);
  if (pic.eaten) {
    const t = `${pic.eaten}개 먹었어요`;
    g += `<text x="${r(centers[0])}" y="${r(C.top + (C.pad ? 30 : 16))}" text-anchor="middle" font-size="${C.pad ? 24 : 14}" class="h" fill="#2F6BF0">${t}</text>`;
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
      if (kind === 'one') pics += TO.slice(cx, by, 0.34 * k * sc);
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
function chefTip(C: Ctx, hint: string) {
  const pad = C.pad, pw = pad ? 84 : 40, ph = pw * 170 / 120;
  const ppx = pad ? C.x + 24 : C.x + 14, ppy = pad ? C.y + C.h - ph - 14 : C.y + 24;
  return helper(pad, ppx, ppy, pw, hint, C.x + C.w, true, pad ? 56 : 12);
}

/** the right-hand answer panel for a bakery problem */
export function opAnswer(p: OpProblem): AnswerSpec {
  return { lead: p.lead, color: '#E8573A', choices: p.choices.map((v) => (cx: number, cy: number, box: number) => numText(v, cx, cy, box, '#FFFFFF')), candy: true,
    answer: p.choices.indexOf(p.answer), reveal: `정답은 ${p.answer}${jo(p.answer, '이야', '야')}!` };
}
