// Draws the 셈 빵집 problem screen for any generated problem.
// Ported from design/generators/prob.js (problemOp + choiceAnswer) so it looks exactly like ProblemOp.dc.html.
import * as TO from './art/toast';
import { CHARS } from '../chars';
import { currentProfile } from '../store';
import { HAT_DY } from '../CharIcon';
import { jo, SHORT, type OpProblem, type Pic, type Seg } from './op';

const INK = '#1F2A44';
const S = (w = 3.5) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const r = (n: number) => Math.round(n * 10) / 10;
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const card = (x: number, y: number, w: number, h: number, rx: number, fill: string, sw = 3.5, sh = 5) =>
  `<rect x="${x + 2}" y="${y + sh}" width="${w}" height="${h}" rx="${rx}" fill="${INK}" opacity=".16"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" ${S(sw)}/>`;
const speaker = (x: number, y: number, s: number, bg: string) =>
  `<g transform="translate(${x} ${y})"><rect width="${s}" height="${s}" rx="${s * 0.28}" fill="${bg}" ${S(3)}/><g transform="translate(${s * 0.16} ${s * 0.16}) scale(${s * 0.68 / 24})"><path d="M4 9h4l5-4v14l-5-4H4z" fill="#FFFFFF" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/></g></g>`;
const spark = (sx: number, sy: number, rr: number, dl: number, cls: string, sw = 1.6, fill = '#FFF3A0') =>
  `<path class="${cls}" style="animation-delay: ${dl}s" d="M${r(sx)} ${r(sy - rr)} Q${r(sx)} ${r(sy)} ${r(sx + rr)} ${r(sy)} Q${r(sx)} ${r(sy)} ${r(sx)} ${r(sy + rr)} Q${r(sx)} ${r(sy)} ${r(sx - rr)} ${r(sy)} Q${r(sx)} ${r(sy)} ${r(sx)} ${r(sy - rr)} Z" fill="${fill}" stroke="#FFB020" stroke-width="${sw}"/>`;
/** the friend the child picked, wearing the chef hat */
const friendSvg = (w: number) => { const c = CHARS[currentProfile()?.char || 'pento'] || CHARS.pento; return `<svg class="body" width="${w}" height="${r(w * 170 / 120)}" viewBox="${c.viewBox}" aria-hidden="true">${c.inner}</svg>`; };
const outline = (x: number, y: number, s: number) =>
  `<path transform="translate(${r(x)} ${r(y)}) scale(${r(s * 1000) / 1000})" d="${TO.SL}" fill="#FFFFFF" fill-opacity=".7" stroke="#C9A27A" stroke-width="${r(3 / s)}" stroke-dasharray="${r(8 / s)} ${r(6 / s)}"/>`;
/** a bread slice with text on its face instead of a face */
const numSlice = (x: number, y: number, s: number, t: string, color = INK) => {
  const fs = t.length <= 2 ? 46 : t.length === 3 ? 36 : 28;
  return TO.slice(x, y, s, `<text x="0" y="${-50 + fs * 0.36}" text-anchor="middle" font-size="${fs}" class="h" fill="${color}">${esc(t)}</text>`);
};

/** rough width of a line of text in the title font (Do Hyeon) */
export function textW(t: string, fs: number) {
  let w = 0;
  for (const ch of t) w += /[0-9]/.test(ch) ? 0.52 : ch === ' ' ? 0.26 : /[+\-−×=?,.]/.test(ch) ? 0.56 : /[a-zA-Z]/.test(ch) ? 0.55 : 0.96;
  return w * fs;
}

export type Dev = 'pad' | 'phone';
export type Geo = ReturnType<typeof geo>;
export function geo(dev: Dev) {
  const pad = dev === 'pad';
  return pad ? {
    pad, W: 1180, H: 820, awn: 60, back: [28, 74, 60], sign: [104, 72, 250, 64, 30], prog: [420, 132, 66, 0.34],
    q: [36, 152, 1110, 76], qfs: 32, pic: [36, 250, 560, 476], ans: [616, 250, 530, 476],
  } : {
    pad, W: 844, H: 390, awn: 34, back: [14, 40, 40], sign: [62, 36, 160, 44, 20], prog: [262, 80, 56, 0.22],
    q: [14, 92, 816, 42], qfs: 19, pic: [14, 144, 392, 236], ans: [416, 144, 414, 236],
  };
}

export type Result = 'first' | 'second' | 'miss' | null;

// ------------------------------------------------------------------ static layer
export function drawFrame(dev: Dev, p: OpProblem, idx: number, total: number, results: Result[]) {
  const P = geo(dev), pad = P.pad, W = P.W, H = P.H;
  let g = `<rect width="${W}" height="${H}" fill="#FFF4E2"/>`;
  for (let x = 0; x < W; x += pad ? 60 : 36) g += `<rect x="${x}" y="0" width="${pad ? 30 : 18}" height="${H}" fill="#FFE9CC" opacity=".7"/>`;
  const aw = P.awn, n = Math.ceil(W / (aw * 1.1)), step = W / n;
  for (let i = 0; i < n; i++) { const x = i * step; g += `<path d="M${r(x)} 0 H${r(x + step)} V${aw * 0.62} A${r(step / 2)} ${aw * 0.38} 0 0 1 ${r(x)} ${aw * 0.62} Z" fill="${i % 2 ? '#FFFFFF' : '#FF8FA3'}" ${S(3)}/>`; }
  // title sign
  const [sx, sy, sw, sh, sfs] = P.sign;
  const title = `${SHORT[p.unit]} · 레벨 ${p.level + 1}`;
  g += `<path d="M${sx + sw * 0.25} ${sy - 18} V${sy} M${sx + sw * 0.75} ${sy - 18} V${sy}" stroke="${INK}" stroke-width="3"/><rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" rx="${sh * 0.3}" fill="#FF8FA3" ${S(3.5)}/><g transform="translate(${sx + sh * 0.6} ${sy + sh * 0.86}) scale(${sh / 140})">${TO.slice(0, 0, 1)}</g><text x="${sx + sh * 1.1 + (sw - sh * 1.1) / 2}" y="${sy + sh * 0.68}" text-anchor="middle" font-size="${sfs}" fill="#FFFFFF" class="h" stroke="${INK}" stroke-width="${sfs * 0.1}" paint-order="stroke">${title}</text>`;
  // progress: a baked slice for each solved problem, the current one bounces, dashed for the rest
  { const [px, py, ps, pk] = P.prog;
    for (let i = 0; i < total; i++) { const x = px + i * ps;
      if (results[i]) g += `<g class="still">${TO.slice(x, py, pk)}</g>`;
      else if (i === idx) g += `<circle class="halo" cx="${x}" cy="${py - 40 * pk * 1.2}" r="${62 * pk}" fill="#FFE14D" style="filter: blur(${pad ? 6 : 4}px)"/><g class="cur"><g class="still">${TO.slice(x, py, pk * 1.18)}</g></g>`;
      else g += outline(x, py, pk);
    }
    g += `<text x="${px + 10 * ps - ps * 0.3}" y="${py - (pad ? 8 : 4)}" font-size="${pad ? 22 : 14}" class="h" fill="#B9794A">${idx + 1} / ${total}</text>`; }
  // question card
  { const [qx, qy, qw, qh] = P.q, s = qh * 0.74;
    g += card(qx, qy, qw, qh, qh * 0.3, '#FFFFFF', pad ? 3.5 : 2.5, pad ? 5 : 3) + speaker(qx + (qh - s) / 2, qy + (qh - s) / 2, s, '#FFC845');
    const plain = p.q.map((x) => (typeof x === 'string' ? x : String(x.n))).join('');
    const maxW = qw - qh - 30, fs = Math.min(P.qfs, (P.qfs * maxW) / Math.max(1, textW(plain, P.qfs)));
    g += `<text x="${qx + qh + (pad ? 10 : 6)}" y="${qy + qh / 2 + fs * 0.36}" font-size="${r(fs)}" class="h" fill="${INK}">${segs(p.q)}</text>`; }
  g += drawPicture(P, p);
  return g;
}
const segs = (q: Seg[]) => q.map((x) => (typeof x === 'string' ? esc(x) : `<tspan fill="#E8573A">${esc(String(x.n))}</tspan>`)).join('');

// ------------------------------------------------------------------ picture panel
function drawPicture(P: Geo, p: OpProblem) {
  const pad = P.pad, [x, y, w, h] = P.pic, k = pad ? 1 : 0.56, dev = pad ? 'pad' : 'phone';
  let g = card(x, y, w, h, pad ? 26 : 16, '#FFF9EE', pad ? 3.5 : 2.5, pad ? 5 : 3);
  const m = 8, ms = (w - 4) / m, ah = pad ? 34 : 18;
  g += `<clipPath id="pc${dev}"><rect x="${x + 2}" y="${y + 2}" width="${w - 4}" height="${h - 4}" rx="${pad ? 24 : 14}"/></clipPath><g clip-path="url(#pc${dev})">`;
  for (let i = 0; i < m; i++) { const ax = x + 2 + i * ms; g += `<path d="M${r(ax)} ${y} H${r(ax + ms)} V${r(y + ah * 0.6)} A${r(ms / 2)} ${r(ah * 0.4)} 0 0 1 ${r(ax)} ${r(y + ah * 0.6)} Z" fill="${i % 2 ? '#FFFFFF' : '#FF8FA3'}" ${S(pad ? 2.5 : 2)}/>`; }
  const cy = y + h * (pad ? 0.58 : 0.68), ct = pad ? 30 : 16, cf = pad ? 64 : 30;
  g += `<path d="M${x + 14} ${cy + ct} L${x + 40 * k} ${cy} H${x + w - 40 * k} L${x + w - 14} ${cy + ct} Z" fill="#E2AA74" ${S(pad ? 3 : 2.2)}/><rect x="${x + 14}" y="${cy + ct}" width="${w - 28}" height="${cf}" fill="#C98B5A" ${S(pad ? 3 : 2.2)}/>`;
  for (let i = 1; i < 6; i++) g += `<path d="M${r(x + 14 + (w - 28) * i / 6)} ${cy + ct + 4} V${cy + ct + cf - 4}" stroke="#B57847" stroke-width="2"/>`;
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
  return `<rect x="${r(tx - tw / 2)}" y="${r(ty)}" width="${r(tw)}" height="${th}" rx="${th * 0.3}" fill="#FFFFFF" ${S(C.pad ? 2.5 : 2)}/><text x="${r(tx)}" y="${r(ty + th * 0.72)}" text-anchor="middle" font-size="${C.pad ? 24 : 14}" class="h" fill="${INK}">${esc(t)}</text>`;
};
const badge = (cx: number, cy: number, k: number, pad: boolean, sym: string) => {
  const c = sym === '+' ? '#E8573A' : sym === '−' ? '#3A6FE0' : '#8E57C8', rr = 20 * k, a = 9 * k, sw = pad ? 5 : 3.4;
  const mark = sym === '+' ? `M0 ${-a} V${a} M${-a} 0 H${a}` : sym === '−' ? `M${-a} 0 H${a}` : `M${-a * 0.8} ${-a * 0.8} L${a * 0.8} ${a * 0.8} M${a * 0.8} ${-a * 0.8} L${-a * 0.8} ${a * 0.8}`;
  return `<g transform="translate(${r(cx)} ${r(cy)})"><circle r="${rr}" fill="#FFFFFF" ${S(pad ? 3 : 2.2)}/><path d="${mark}" stroke="${c}" stroke-width="${sw}" stroke-linecap="round"/></g>`;
};
const plateAt = (C: Ctx, pcx: number, rx: number) =>
  `<g transform="translate(${r(pcx)} ${r(C.base)})"><ellipse cx="3" cy="${8 * C.k}" rx="${r(rx + 4)}" ry="${12 * C.k}" fill="#8A5A33" opacity=".25"/><ellipse cx="0" cy="0" rx="${r(rx)}" ry="${14 * C.k}" fill="#FFFFFF" ${S(C.pad ? 3 : 2.2)}/><ellipse cx="0" cy="1" rx="${r(rx * 0.72)}" ry="${9 * C.k}" fill="#F6F1EA" stroke="#E6DCD0" stroke-width="2"/></g>`;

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
      pics += outline(pcx, C.base + 2 * C.k, qs) + `<text x="${r(pcx)}" y="${r(C.base - 40 * qs)}" text-anchor="middle" font-size="${r(64 * qs)}" class="h qm" fill="#E8573A">?</text>`;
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
    g += `<text x="${r(centers[0])}" y="${r(C.top + (C.pad ? 30 : 16))}" text-anchor="middle" font-size="${C.pad ? 24 : 14}" class="h" fill="#3A6FE0">${t}</text>`;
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
  let s = `<rect x="${r(cx - w / 2)}" y="${r(by - h)}" width="${r(w)}" height="${r(h)}" rx="${r(h * 0.22)}" fill="#C98B5A" ${S(2)}/>`;
  const cs = Math.min((w * 0.84) / 5, (h * 0.78) / 2), x0 = cx - cs * 2.5, y0 = by - h + (h - cs * 2) / 2;
  for (let i = 0; i < 10; i++) { const c = i % 5, rr = Math.floor(i / 5);
    s += `<rect x="${r(x0 + c * cs + cs * 0.08)}" y="${r(y0 + rr * cs + cs * 0.08)}" width="${r(cs * 0.84)}" height="${r(cs * 0.84)}" rx="${r(cs * 0.28)}" fill="#FCEFD3" stroke="#C9732A" stroke-width="${r(Math.max(1, cs * 0.12))}"/>`; }
  return s;
}
function crate(cx: number, by: number, w: number, h: number, k: number) {
  const fs = Math.max(10, h * 0.42);
  return `<rect x="${r(cx - w / 2)}" y="${r(by - h)}" width="${r(w)}" height="${r(h)}" rx="${r(h * 0.12)}" fill="#E39239" ${S(2 * Math.max(k, 0.7))}/><path d="M${r(cx - w / 2)} ${r(by - h * 0.72)} H${r(cx + w / 2)}" stroke="${INK}" stroke-width="${r(1.6 * Math.max(k, 0.7))}"/><text x="${r(cx)}" y="${r(by - h * 0.18)}" text-anchor="middle" font-size="${r(fs)}" class="h" fill="#FFFFFF" stroke="${INK}" stroke-width="${r(fs * 0.12)}" paint-order="stroke">100</text>`;
}

function line(C: Ctx, seq: (number | null)[]) {
  const n = seq.length, slotW = (C.w - 40) / n, s = Math.min(0.78 * C.k, (slotW * 1.0) / 84);
  let g = '', pics = '';
  seq.forEach((v, i) => {
    const bx = C.x + 20 + slotW * (i + 0.5);
    if (v == null) pics += outline(bx, C.base, s) + `<text x="${r(bx)}" y="${r(C.base - 50 * s + 22 * s)}" text-anchor="middle" font-size="${r(60 * s)}" class="h qm" fill="#E8573A">?</text>`;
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
    if (v == null) pics += outline(xs[i], C.base, s) + `<text x="${r(xs[i])}" y="${r(C.base - 50 * s + 22 * s)}" text-anchor="middle" font-size="${r(60 * s)}" class="h qm" fill="#E8573A">?</text>`;
    else pics += numSlice(xs[i], C.base, s, String(v));
  });
  if (pic.sym && n === 2) g += badge((xs[0] + xs[1]) / 2, C.base - 50 * s, C.k, C.pad, pic.sym);
  if (pic.total != null) {
    const t = `모두 ${pic.total}개`;
    g += `<text x="${r(C.x + C.w / 2)}" y="${r(C.top + (C.pad ? 30 : 16))}" text-anchor="middle" font-size="${C.pad ? 30 : 17}" class="h" fill="${INK}">${t}</text>`;
  }
  return g + `<g class="pic">${pics}</g>`;
}

function chefTip(C: Ctx, hint: string) {
  const pad = C.pad, x = C.x, y = C.y, h = C.h, w = C.w;
  const pw = pad ? 84 : 40, ph = pw * 170 / 120, ppx = pad ? x + 24 : x + 14, ppy = pad ? y + h - ph - 14 : y + 24, hk = pw / 120;
  const hdy = HAT_DY[currentProfile()?.char || 'pento'] || 0;
  const hat = `<g transform="translate(${ppx} ${ppy + hdy * hk}) scale(${hk})"><path d="M36 38 V22 C22 22 20 2 38 4 C42 -12 78 -12 82 4 C100 2 98 22 84 22 V38 Z" fill="#FFFFFF" ${S(3.5)}/><path d="M36 30 H84" stroke="${INK}" stroke-width="3"/></g>`;
  let g = `<g class="chefw" style="--sw: ${pad ? 6 : 3}px"><g class="chef"><foreignObject x="${ppx}" y="${ppy}" width="${pw}" height="${r(ph)}" style="overflow: visible"><div xmlns="http://www.w3.org/1999/xhtml">${friendSvg(pw)}</div></foreignObject>${hat}</g></g>`;
  const bx = ppx + pw + (pad ? 14 : 8), bh = pad ? 50 : 28, by = pad ? ppy + 56 : ppy + 12;
  let fs = pad ? 22 : 13;
  const maxW = x + w - bx - (pad ? 16 : 10);
  let bw = Math.max(pad ? 250 : 150, textW(hint, fs) + (pad ? 36 : 20));
  if (bw > maxW) { fs = (fs * (maxW - (pad ? 36 : 20))) / textW(hint, fs); bw = maxW; }
  g += `<g class="bubw"><rect x="${bx}" y="${by}" width="${r(bw)}" height="${bh}" rx="${bh / 2}" fill="#FFFFFF" ${S(pad ? 3 : 2.2)}/><path d="M${bx + 2} ${by + bh * 0.62} L${bx - (pad ? 14 : 8)} ${by + bh * 0.8} L${bx + 6} ${by + bh * 0.36}" fill="#FFFFFF" ${S(pad ? 3 : 2.2)}/><rect x="${bx + 3}" y="${by + bh * 0.36}" width="8" height="${bh * 0.3}" fill="#FFFFFF"/><text x="${r(bx + bw / 2)}" y="${r(by + bh / 2 + fs * 0.36)}" text-anchor="middle" font-size="${r(fs)}" class="h" fill="${INK}">${esc(hint)}</text></g>`;
  return g;
}

// ------------------------------------------------------------------ answer panel
export type AnsState = { sel: number | null; res: 'ok' | 'no' | 'reveal' | null };
export type AnsGeo = { tiles: { x: number; y: number; s: number }[]; done: { x: number; y: number; w: number; h: number; fs: number } };

export function answerGeo(dev: Dev, p: OpProblem): AnsGeo {
  const P = geo(dev), pad = P.pad, [x, y, w, h] = P.ans;
  const ss = pad ? 128 : 72, sy = y + (pad ? 30 : 12);
  const n = p.choices.length, ts = pad ? (n > 3 ? 100 : 112) : (n > 3 ? 56 : 62), tg = pad ? 20 : 12, ty = sy + ss + (pad ? 40 : 16), tx0 = x + (w - (n * ts + (n - 1) * tg)) / 2;
  return { tiles: p.choices.map((_, i) => ({ x: tx0 + i * (ts + tg), y: ty, s: ts })),
    done: { x: x + (pad ? 24 : 14), y: y + h - (pad ? 104 : 58), w: w - (pad ? 48 : 28), h: pad ? 80 : 44, fs: pad ? 34 : 20 } };
}

const numText = (v: number, cx: number, cy: number, box: number, base: number) => {
  const t = String(v), fs = Math.min(base, (box * 0.86) / (t.length * 0.54));
  return `<text x="${r(cx)}" y="${r(cy + fs * 0.355)}" text-anchor="middle" font-size="${r(fs)}" class="h" fill="${INK}">${t}</text>`;
};

export function drawAnswer(dev: Dev, p: OpProblem, st: AnsState) {
  const P = geo(dev), pad = P.pad, [x, y, w, h] = P.ans, color = '#E8573A';
  let g = `<defs><pattern id="nb${dev}" width="${pad ? 28 : 18}" height="${pad ? 28 : 18}" patternUnits="userSpaceOnUse"><path d="M0 0 H${pad ? 28 : 18} M0 0 V${pad ? 28 : 18}" stroke="${INK}" stroke-opacity=".07" stroke-width="2"/></pattern></defs>`;
  g += card(x, y, w, h, pad ? 26 : 16, '#FFFFFF', pad ? 3.5 : 2.5, pad ? 5 : 3) + `<rect x="${x + 2}" y="${y + 2}" width="${w - 4}" height="${h - 4}" rx="${pad ? 24 : 14}" fill="url(#nb${dev})"/>`;
  // lead text + answer slot
  const ss = pad ? 128 : 72, sy = y + (pad ? 30 : 12);
  let lfs = pad ? 64 : 36;
  const gap = pad ? 18 : 10, room = w - (pad ? 48 : 24) - ss - gap;
  let leadW = textW(p.lead, lfs);
  if (leadW > room) { lfs = (lfs * room) / leadW; leadW = room; }
  const total = leadW + gap + ss, lx = x + (w - total) / 2, sx = lx + leadW + gap;
  g += `<text x="${r(lx)}" y="${r(sy + ss / 2 + lfs * 0.36)}" font-size="${r(lfs)}" class="h" fill="${INK}">${esc(p.lead)}</text>`;
  g += `<rect x="${r(sx)}" y="${sy}" width="${ss}" height="${ss}" rx="${ss * 0.2}" fill="#FFFBF2" stroke="${color}" stroke-width="${pad ? 4 : 3}" stroke-dasharray="${pad ? '12 8' : '7 5'}"/>`;
  const shown = st.res === 'reveal' ? p.answer : st.sel != null ? p.choices[st.sel] : null;
  if (shown == null) g += `<g class="qm"><text x="${r(sx + ss / 2)}" y="${r(sy + ss * 0.7)}" text-anchor="middle" font-size="${ss * 0.56}" class="h" fill="${color}" opacity=".6">?</text></g>`;
  else g += `<g class="slotin" key="${shown}">${numText(shown, sx + ss / 2, sy + ss / 2, ss, 79.36 * ss / 128)}</g>`;
  // choice tiles
  const A = answerGeo(dev, p);
  if (pad) g += `<text x="${x + w / 2}" y="${A.tiles[0].y - 12}" text-anchor="middle" font-size="18" fill="#7A7F8C">알맞은 것을 골라 보세요</text>`;
  p.choices.forEach((v, i) => {
    const { x: tx, y: ty, s: ts } = A.tiles[i];
    const right = (st.res === 'ok' && st.sel === i) || (st.res === 'reveal' && v === p.answer);
    const no = (st.res === 'no' || st.res === 'reveal') && st.sel === i && v !== p.answer;
    const cls = 'ch' + (st.sel === i && st.res !== 'reveal' ? ' on' : '') + (right ? ' right' : '') + (no ? ' no' : '');
    g += `<g class="${cls}"><g class="cg"><rect x="${tx + 2}" y="${ty + (pad ? 6 : 4)}" width="${ts}" height="${ts}" rx="${ts * 0.24}" fill="${INK}"/><rect class="cb" x="${tx}" y="${ty}" width="${ts}" height="${ts}" rx="${ts * 0.24}" ${S(pad ? 3.5 : 2.5)}/>${numText(v, tx + ts / 2, ty + ts / 2, ts, 62 * ts / 100)}</g></g>`;
  });
  // feedback banners
  const bcx = x + w / 2, bcy = y + h * (pad ? 0.36 : 0.32);
  g += banner(bcx, bcy, pad ? 360 : 220, pad ? 86 : 50, pad ? 38 : 22, '딩동댕! 맞았어', '#3DBE6B', st.res === 'ok', true);
  const noTxt = st.res === 'reveal' ? `정답은 ${p.answer}${jo(p.answer, '이야', '야')}!` : '아깝다! 다시 골라 볼까?';
  g += banner(bcx, bcy, pad ? 400 : 240, pad ? 86 : 50, pad ? 32 : 19, noTxt, '#FF9A3C', st.res === 'no' || st.res === 'reveal', false);
  return g;
}
function banner(cx: number, cy: number, w: number, h: number, fs: number, txt: string, color: string, show: boolean, good: boolean) {
  let g = `<g class="okw${show ? ' show' : ''}"><g class="okc"><rect x="${cx - w / 2 + 3}" y="${cy - h / 2 + 6}" width="${w}" height="${h}" rx="${h * 0.4}" fill="${INK}" opacity=".2"/><rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" rx="${h * 0.4}" fill="#FFFFFF" ${S(4)}/>`;
  g += `<circle cx="${cx - w / 2 + h * 0.62}" cy="${cy}" r="${h * 0.32}" fill="${color}" ${S(3)}/>` + (good ? `<path d="M${cx - w / 2 + h * 0.46} ${cy + 1} l${h * 0.12} ${h * 0.12} l${h * 0.22} -${h * 0.24}" fill="none" stroke="#FFFFFF" stroke-width="${h * 0.08}" stroke-linecap="round" stroke-linejoin="round"/>` : `<text x="${cx - w / 2 + h * 0.62}" y="${cy + h * 0.17}" text-anchor="middle" font-size="${h * 0.46}" class="h" fill="#FFFFFF">!</text>`);
  g += `<text x="${cx + h * 0.4}" y="${cy + fs * 0.36}" text-anchor="middle" font-size="${fs}" class="h" fill="${INK}">${esc(txt)}</text></g>`;
  if (good) ([[-0.5, -0.9, 0], [0.48, -0.8, 0.15], [-0.56, 0.8, 0.3], [0.52, 0.86, 0.45], [0, -1.05, 0.6]] as const).forEach(([a, b, dl]) => { g += spark(cx + w * a, cy + h * b, h * 0.2, dl, 'pop', 2); });
  return g + '</g>';
}
