// Draws the 퍼즐 탑 problem screen for any generated problem.
// Frame ported from design/generators/prob.js (problemThink) so it looks like ProblemThink.dc.html.
import { SOUND } from '../speech';
import { card, esc, INK, numText, r, S, speaker, textW, type AnswerSpec, type Dev, type Result } from './kit';
import { DAYS, THINK_UNITS, type ColorKey, type ShapeKey, type Thing, type ThinkProblem } from './think';

export const PZ = 'M0 0 H38 A12 12 0 1 1 62 0 H100 V38 A12 12 0 1 1 100 62 V100 H0 Z';
const COL: Record<ColorKey, string> = { pink: '#FF8FA3', blue: '#5BC0EB', yellow: '#FFC845', green: '#A6D84A', purple: '#B79CF0', orange: '#FF9A2E' };
const ACCENT = '#8E7CF0';

export function thinkGeo(dev: Dev) {
  const pad = dev === 'pad';
  return pad ? {
    pad, W: 1180, H: 820, gar: 60, back: [28, 74, 60], sign: [104, 72, 250, 64, 30], prog: [424, 92, 64, 0.4],
    q: [36, 152, 1110, 76], qfs: 32, pic: [36, 250, 560, 476],
  } : {
    pad, W: 844, H: 390, gar: 34, back: [14, 40, 40], sign: [62, 36, 160, 44, 20], prog: [262, 52, 54, 0.26],
    q: [14, 92, 816, 42], qfs: 19, pic: [14, 144, 392, 236],
  };
}


/** lilac puzzle background with a bunting garland */
export function thinkBg(dev: Dev, W: number, H: number, gar: number) {
  let g = `<defs><pattern id="pz${dev}" width="80" height="80" patternUnits="userSpaceOnUse"><path d="M0 0 H30 A10 10 0 1 1 50 0 H80 M0 40 H80" fill="none" stroke="#DED3FB" stroke-width="2"/><path d="M40 0 V20 A10 10 0 1 0 40 40 V80" fill="none" stroke="#DED3FB" stroke-width="2"/></pattern></defs>`;
  g += `<rect width="${W}" height="${H}" fill="#F1ECFF"/><rect width="${W}" height="${H}" fill="url(#pz${dev})"/>`;
  { const ga = gar, half = W / 2, yy = (x: number) => 6 + ga * 0.34 * Math.sin(Math.PI * ((x % half) / half));
    let d = `M0 ${yy(0)}`; for (let x = 8; x <= W; x += 8) d += ` L${x} ${r(yy(x === W ? W - 0.01 : x))}`;
    g += `<path d="${d}" fill="none" stroke="${INK}" stroke-width="2.5"/>`;
    const PC = ['#FFC845', '#FF8A6B', '#5BC0EB', '#A6D84A', '#B79CF0'], pw = ga * 0.62, st = ga * 0.95;
    for (let i = 0, x = st / 2; x < W - pw / 2; i++, x += st) { const y = yy(x); g += `<path d="M${r(x - pw / 2)} ${r(y)} L${r(x + pw / 2)} ${r(y)} L${r(x)} ${r(y + ga * 0.62)} Z" fill="${PC[i % 5]}" ${S(2.5)}/>`; } }
  return g;
}

// ------------------------------------------------------------------ things
const face = (x: number, y: number, k: number) => `<circle cx="${r(x - 3.2 * k)}" cy="${r(y)}" r="${r(1.5 * k)}" fill="${INK}"/><circle cx="${r(x + 3.2 * k)}" cy="${r(y)}" r="${r(1.5 * k)}" fill="${INK}"/><path d="M${r(x - 2 * k)} ${r(y + 2 * k)} Q${r(x)} ${r(y + 4.2 * k)} ${r(x + 2 * k)} ${r(y + 2 * k)}" stroke="${INK}" stroke-width="${r(1.2 * k)}" fill="none" stroke-linecap="round"/><ellipse cx="${r(x - 5.6 * k)}" cy="${r(y + 2 * k)}" rx="${r(1.5 * k)}" ry="${r(0.9 * k)}" fill="#FF8FA3" opacity=".8"/><ellipse cx="${r(x + 5.6 * k)}" cy="${r(y + 2 * k)}" rx="${r(1.5 * k)}" ry="${r(0.9 * k)}" fill="#FF8FA3" opacity=".8"/>`;
const sw = (s: number) => r(Math.min(3.5, 1.6 + s * 0.4));
/** a shape friend; s = 1 means about 22px across */
export function shape(k: ShapeKey, x: number, y: number, s: number, c: string) {
  const st = `stroke="${INK}" stroke-width="${sw(s)}" stroke-linejoin="round"`;
  switch (k) {
    case 'circ': return `<circle cx="${r(x)}" cy="${r(y)}" r="${r(10 * s)}" fill="${c}" ${st}/>` + face(x, y - s, s * 0.85);
    case 'tri': return `<path d="M${r(x)} ${r(y - 12 * s)} L${r(x + 11.5 * s)} ${r(y + 9 * s)} L${r(x - 11.5 * s)} ${r(y + 9 * s)} Z" fill="${c}" ${st}/>` + face(x, y + 2.5 * s, s * 0.7);
    case 'sq': return `<rect x="${r(x - 9.5 * s)}" y="${r(y - 9.5 * s)}" width="${r(19 * s)}" height="${r(19 * s)}" rx="${r(3 * s)}" fill="${c}" ${st}/>` + face(x, y - s * 0.5, s * 0.85);
    case 'star': {
      let d = '';
      for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = (i % 2 ? 5.2 : 12) * s; d += (i ? 'L' : 'M') + r(x + rr * Math.cos(a)) + ' ' + r(y + 1 * s + rr * Math.sin(a)); }
      return `<path d="${d}Z" fill="${c}" ${st}/>` + face(x, y + 1.5 * s, s * 0.6);
    }
    case 'heart': return `<path d="M${r(x)} ${r(y + 10 * s)} C${r(x - 14 * s)} ${r(y + 1 * s)} ${r(x - 12 * s)} ${r(y - 11 * s)} ${r(x - 5 * s)} ${r(y - 10 * s)} C${r(x - 2 * s)} ${r(y - 10 * s)} ${r(x)} ${r(y - 7 * s)} ${r(x)} ${r(y - 5 * s)} C${r(x)} ${r(y - 7 * s)} ${r(x + 2 * s)} ${r(y - 10 * s)} ${r(x + 5 * s)} ${r(y - 10 * s)} C${r(x + 12 * s)} ${r(y - 11 * s)} ${r(x + 14 * s)} ${r(y + 1 * s)} ${r(x)} ${r(y + 10 * s)} Z" fill="${c}" ${st}/>` + face(x, y - s * 1.5, s * 0.7);
  }
}

/** a cute clock: hands for h:m. R = radius */
export function clockFace(cx: number, cy: number, R: number, h: number, m: number, big: boolean) {
  const w = Math.max(1.6, R * 0.05);
  let g = '';
  if (big) g += `<circle cx="${r(cx - R * 0.66)}" cy="${r(cy - R * 0.82)}" r="${r(R * 0.26)}" fill="#FF8A6B" ${S(w)}/><circle cx="${r(cx + R * 0.66)}" cy="${r(cy - R * 0.82)}" r="${r(R * 0.26)}" fill="#FF8A6B" ${S(w)}/>`;
  g += `<circle cx="${r(cx)}" cy="${r(cy)}" r="${r(R)}" fill="#FFFFFF" stroke="${INK}" stroke-width="${r(w * 1.3)}"/><circle cx="${r(cx)}" cy="${r(cy)}" r="${r(R * 0.88)}" fill="none" stroke="#E3DBFF" stroke-width="${r(w)}"/>`;
  for (let i = 0; i < 60; i++) {
    const a = (i * Math.PI) / 30, big5 = i % 5 === 0;
    if (!big5 && R < 70) continue;
    const r1 = R * (big5 ? 0.8 : 0.86), r2 = R * 0.92;
    g += `<path d="M${r(cx + r1 * Math.sin(a))} ${r(cy - r1 * Math.cos(a))} L${r(cx + r2 * Math.sin(a))} ${r(cy - r2 * Math.cos(a))}" stroke="${INK}" stroke-width="${r(big5 ? w : w * 0.5)}" stroke-linecap="round" opacity="${big5 ? 1 : 0.6}"/>`;
  }
  if (R >= 28) for (let i = 1; i <= 12; i++) {
    const a = (i * Math.PI) / 6, rr = R * (R < 40 ? 0.6 : 0.64), fs = R * (R < 40 ? 0.24 : 0.2);
    g += `<text x="${r(cx + rr * Math.sin(a))}" y="${r(cy - rr * Math.cos(a) + fs * 0.36)}" text-anchor="middle" font-size="${r(fs)}" class="h" fill="${INK}">${i}</text>`;
  }
  const ha = ((h % 12) + m / 60) * (Math.PI / 6), ma = m * (Math.PI / 30);
  g += `<path d="M${r(cx)} ${r(cy)} L${r(cx + R * 0.45 * Math.sin(ha))} ${r(cy - R * 0.45 * Math.cos(ha))}" stroke="#E8573A" stroke-width="${r(w * 2.2)}" stroke-linecap="round"/>`;
  g += `<path d="M${r(cx)} ${r(cy)} L${r(cx + R * 0.74 * Math.sin(ma))} ${r(cy - R * 0.74 * Math.cos(ma))}" stroke="#3A6FE0" stroke-width="${r(w * 1.5)}" stroke-linecap="round"/>`;
  g += `<circle cx="${r(cx)}" cy="${r(cy)}" r="${r(w * 1.6)}" fill="${INK}"/>`;
  return g;
}

/** draws a thing centred at cx,cy inside a square of size box */
export function drawThing(t: Thing, cx: number, cy: number, box: number): string {
  const k = box / 100;
  switch (t.k) {
    case 'shape': return shape(t.s, cx, cy + 2 * k, 3.1 * k, COL[t.c]);
    case 'num': return numText(t.n, cx, cy, box);
    case 'text': {
      const fs = Math.min(box * 0.4, (box * 0.84) / (textW(t.t, 1) || 1));
      return `<text x="${r(cx)}" y="${r(cy + fs * 0.36)}" text-anchor="middle" font-size="${r(fs)}" class="h" fill="${INK}">${esc(t.t)}</text>`;
    }
    case 'time': {
      if (!t.m) { const fs = Math.min(box * 0.4, (box * 0.84) / textW(`${t.h}시`, 1)); return `<text x="${r(cx)}" y="${r(cy + fs * 0.36)}" text-anchor="middle" font-size="${r(fs)}" class="h" fill="${INK}">${t.h}시</text>`; }
      const fs = Math.min(box * 0.3, (box * 0.84) / textW('12시', 1));
      return `<text x="${r(cx)}" y="${r(cy - fs * 0.16)}" text-anchor="middle" font-size="${r(fs)}" class="h" fill="${INK}">${t.h}시</text><text x="${r(cx)}" y="${r(cy + fs * 0.9)}" text-anchor="middle" font-size="${r(fs)}" class="h" fill="#3A6FE0">${t.m}분</text>`;
    }
    case 'clock': return clockFace(cx, cy, box * 0.42, t.h, t.m, false);
    case 'pencil': {
      const L = box * 0.125 * t.len, H = box * 0.16, x0 = cx - L / 2, y0 = cy - H / 2, tip = H * 1.1;
      return `<path d="M${r(x0 + tip)} ${r(y0)} H${r(x0 + L - H * 0.3)} V${r(y0 + H)} H${r(x0 + tip)} Z" fill="${COL[t.c]}" ${S(Math.max(1.5, k * 2.4))}/>` +
        `<rect x="${r(x0 + L - H * 0.6)}" y="${r(y0)}" width="${r(H * 0.6)}" height="${r(H)}" rx="${r(H * 0.2)}" fill="#FF8FA3" ${S(Math.max(1.5, k * 2.4))}/>` +
        `<path d="M${r(x0 + tip)} ${r(y0)} L${r(x0)} ${r(cy)} L${r(x0 + tip)} ${r(y0 + H)} Z" fill="#F6D7A7" ${S(Math.max(1.5, k * 2.4))}/><path d="M${r(x0 + tip * 0.36)} ${r(cy - H * 0.18)} L${r(x0)} ${r(cy)} L${r(x0 + tip * 0.36)} ${r(cy + H * 0.18)} Z" fill="${INK}"/>`;
    }
    case 'ball': { const R = box * 0.065 * t.size; return `<circle cx="${r(cx)}" cy="${r(cy)}" r="${r(R)}" fill="${COL[t.c]}" ${S(Math.max(1.5, k * 2.6))}/><path d="M${r(cx - R * 0.55)} ${r(cy - R * 0.35)} Q${r(cx - R * 0.3)} ${r(cy - R * 0.7)} ${r(cx + R * 0.05)} ${r(cy - R * 0.72)}" stroke="#FFFFFF" stroke-width="${r(Math.max(1.5, R * 0.14))}" fill="none" stroke-linecap="round" opacity=".8"/>` + face(cx, cy + R * 0.1, R / 11); }
    case 'blob': {
      const c = (box * 0.8) / 4, x0 = cx - 2 * c, y0 = cy - 1.5 * c;
      let g = '';
      for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) g += `<rect x="${r(x0 + i * c)}" y="${r(y0 + j * c)}" width="${r(c)}" height="${r(c)}" fill="none" stroke="#E3DBFF" stroke-width="1.2"/>`;
      for (const [i, j] of t.cells) g += `<rect x="${r(x0 + i * c)}" y="${r(y0 + j * c)}" width="${r(c)}" height="${r(c)}" fill="${COL[t.c]}" ${S(Math.max(1.4, k * 2.2))}/>`;
      return g;
    }
    case 'sky': return skyTile(t.p, cx, cy, box * 0.86);
    case 'tag': {
      const s = box * 0.8;
      return `<rect x="${r(cx - s / 2)}" y="${r(cy - s / 2)}" width="${r(s)}" height="${r(s)}" rx="${r(s * 0.28)}" fill="${COL[t.c]}" ${S(Math.max(1.5, k * 2.6))}/><ellipse cx="${r(cx - s * 0.14)}" cy="${r(cy - s * 0.3)}" rx="${r(s * 0.24)}" ry="${r(s * 0.08)}" fill="#FFFFFF" opacity=".45"/><text x="${r(cx)}" y="${r(cy + s * 0.2)}" text-anchor="middle" font-size="${r(s * 0.56)}" class="h" fill="#FFFFFF">${esc(t.t)}</text>`;
    }
    case 'poly': return polyCells(t.cells, COL[t.c], cx, cy, (box * 0.84) / 3);
  }
}

// ------------------------------------------------------------------ frame
export function drawThinkFrame(dev: Dev, p: ThinkProblem, idx: number, total: number, results: Result[]) {
  const P = thinkGeo(dev), pad = P.pad, W = P.W, H = P.H;
  let g = thinkBg(dev, W, H, P.gar);
  const [sx, sy, sw2, sh, sfs] = P.sign, title = `${THINK_UNITS[p.unit]} · 레벨 ${p.level + 1}`;
  const tfs = Math.min(sfs, (sfs * (sw2 - sh * 1.2)) / textW(title, sfs));
  g += `<path d="M${sx + sw2 * 0.25} ${sy - 18} V${sy} M${sx + sw2 * 0.75} ${sy - 18} V${sy}" stroke="${INK}" stroke-width="3"/><rect x="${sx}" y="${sy}" width="${sw2}" height="${sh}" rx="${sh * 0.3}" fill="${ACCENT}" ${S(3.5)}/><path transform="translate(${sx + sh * 0.22} ${sy + sh * 0.24}) scale(${sh * 0.0052})" d="${PZ}" fill="#FFC845" ${S(3.5 / (sh * 0.0052))}/><text x="${r(sx + sh * 1.1 + (sw2 - sh * 1.1) / 2)}" y="${r(sy + sh / 2 + tfs * 0.36)}" text-anchor="middle" font-size="${r(tfs)}" fill="#FFFFFF" class="h" stroke="${INK}" stroke-width="${r(tfs * 0.1)}" paint-order="stroke">${title}</text>`;
  // progress: 10 puzzle pieces
  { const [px, py, ps, pk] = P.prog, LC = ['#FF9EC4', '#FFB070', '#7FE0D0', '#A6E07A', '#7FB8FF'], sc = pk * 0.9;
    for (let i = 0; i < total; i++) { const x = px + i * ps;
      if (results[i]) g += `<path transform="translate(${x} ${py}) scale(${sc})" d="${PZ}" fill="${LC[i % 5]}" ${S(3 / sc)}/>`;
      else if (i === idx) g += `<circle class="halo" cx="${x + 50 * sc}" cy="${py + 50 * sc}" r="${70 * sc}" fill="#FFE14D" style="filter: blur(${pad ? 6 : 4}px)"/><g class="cur"><path transform="translate(${x} ${py}) scale(${sc})" d="${PZ}" fill="#FFE14D" ${S(3 / sc)}/><text x="${x + 50 * sc}" y="${py + 72 * sc}" text-anchor="middle" font-size="${60 * sc}" class="h" fill="${INK}">${i + 1}</text></g>`;
      else g += `<path transform="translate(${x} ${py}) scale(${sc})" d="${PZ}" fill="#FFFFFF" fill-opacity=".7" stroke="#9C8AE8" stroke-width="${2.5 / sc}" stroke-dasharray="${7 / sc} ${5 / sc}"/>`;
    }
    g += `<text x="${px + total * ps}" y="${py + (pad ? 34 : 22)}" font-size="${pad ? 22 : 14}" class="h" fill="#7A68D8">${idx + 1} / ${total}</text>`; }
  { const [qx, qy, qw, qh] = P.q, s = qh * 0.74;
    g += card(qx, qy, qw, qh, qh * 0.3, '#FFFFFF', pad ? 3.5 : 2.5, pad ? 5 : 3) + speaker(qx + (qh - s) / 2, qy + (qh - s) / 2, s, '#B79CF0');
    const plain = p.q.map((x) => (typeof x === 'string' ? x : String(x.n))).join('');
    const lead = SOUND ? qh : qh * 0.35, maxW = qw - lead - 30, fs = Math.min(P.qfs, (P.qfs * maxW) / Math.max(1, textW(plain, P.qfs)));
    const html = esc(plain).replace(/ \? /g, ` <tspan fill="${ACCENT}">?</tspan> `);
    g += `<text x="${qx + lead + (pad ? 10 : 6)}" y="${r(qy + qh / 2 + fs * 0.36)}" font-size="${r(fs)}" class="h" fill="${INK}">${html}</text>`; }
  g += picture(P, p);
  return g;
}

// ------------------------------------------------------------------ picture panel
type Box = { x: number; y: number; w: number; h: number };
function picture(P: ReturnType<typeof thinkGeo>, p: ThinkProblem) {
  const pad = P.pad, [x, y, w, h] = P.pic;
  let g = card(x, y, w, h, pad ? 26 : 16, '#C3B4FF', pad ? 3.5 : 2.5, pad ? 5 : 3) + `<path d="M${x + 16} ${y + 10} H${x + w - 16}" stroke="#E3DBFF" stroke-width="${pad ? 6 : 4}" stroke-linecap="round"/>`;
  // drifting pieces in the empty corner
  ([[0.84, 0.8, 0.26, 20, '#FFC845'], [0.94, 0.62, 0.18, -14, '#FF9EC4']] as const).forEach(([fx, fy, fs2, rot, c], i) => { const s2 = fs2 * (pad ? 1 : 0.6); g += `<g class="fly" style="animation-delay: -${i * 0.8}s"><g transform="translate(${r(x + w * fx)} ${r(y + h * fy)}) rotate(${rot}) scale(${r(s2)})"><path d="${PZ}" transform="translate(-50 -50)" fill="${c}" ${S(3.2 / s2)}/></g></g>`; });
  // the friend with the tip now sits in the answer panel, so the puzzle gets the whole card
  const B: Box = { x: x + (pad ? 20 : 10), y: y + (pad ? 26 : 14), w: w - (pad ? 40 : 20), h: h - (pad ? 52 : 28) };
  let pic = '';
  const pp = p.pic;
  if (pp.t === 'track') pic = track(B, pad, pp.items);
  else if (pp.t === 'lineup') pic = lineup(B, pad, pp.items);
  else if (pp.t === 'seesaw') pic = seesaw(B, pad, pp.a, pp.b, pp.heavy);
  else if (pp.t === 'scatter') pic = scatter(B, pad, pp.items);
  else if (pp.t === 'clock' && pp.tag) pic = clockTag(B, pad, pp.h, pp.m, pp.tag);
  else if (pp.t === 'clock') pic = clockFace(B.x + B.w / 2, B.y + B.h / 2 + (pad ? 10 : 4), Math.min(B.h, B.w) * 0.42, pp.h, pp.m, true);
  else if (pp.t === 'clocks') pic = clocks(B, pad, pp.a, pp.b);
  else if (pp.t === 'label') pic = label(B, pad, pp.text);
  else if (pp.t === 'runs') pic = runs(B, pad, pp.a, pp.b);
  else if (pp.t === 'week') pic = week(B, pad, pp.today);
  else if (pp.t === 'shelf') pic = shelf(B, pad, pp.cols, pp.items);
  else if (pp.t === 'poly') pic = polyPic(B, pad, pp.cells, pp.c, pp.mirror);
  else if (pp.t === 'cubes') pic = cubes(B, pad, pp.h);
  else if (pp.t === 'scales') pic = scales(B, pad, pp.pairs);
  else if (pp.t === 'eqs') pic = eqs(B, pad, pp.rows);
  else if (pp.t === 'walk') pic = walk(B, pad, pp.n, pp.start, pp.moves, pp.items);
  g += `<g class="pic">${pic}</g>`;
  return g;
}
const board = (pad: boolean, x: number, y: number, w: number, h: number) => `<rect x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${r(h)}" rx="${pad ? 20 : 12}" fill="#F4F0FF" ${S(pad ? 3 : 2.2)}/>`;
const tileBg = (x: number, y: number, s: number, pad: boolean, blank = false) => blank
  ? `<rect x="${r(x)}" y="${r(y)}" width="${r(s)}" height="${r(s)}" rx="${r(s * 0.2)}" fill="#FFF7D6" stroke="${ACCENT}" stroke-width="${pad ? 3.5 : 2.5}" stroke-dasharray="${pad ? '9 6' : '6 4'}"/><g class="qm"><text x="${r(x + s / 2)}" y="${r(y + s / 2 + s * 0.24)}" text-anchor="middle" font-size="${r(s * 0.66)}" class="h" fill="${ACCENT}">?</text></g>`
  : `<rect x="${r(x)}" y="${r(y)}" width="${r(s)}" height="${r(s)}" rx="${r(s * 0.2)}" fill="#FFFFFF" ${S(pad ? 3 : 2.2)}/>`;

function track(B: Box, pad: boolean, items: (Thing | null)[]) {
  const n = items.length, gap = pad ? 8 : 5, edge = pad ? 14 : 8;
  // one row when it fits, else two rows
  const rows = (B.w - 2 * edge - (n - 1) * gap) / n < (pad ? 60 : 38) ? 2 : 1, per = Math.ceil(n / rows);
  const tile = Math.min(pad ? 84 : 52, (B.w - 2 * edge - (per - 1) * gap) / per, (B.h - 2 * edge - (rows - 1) * gap) / rows);
  const bw = per * tile + (per - 1) * gap + 2 * edge, bh = rows * tile + (rows - 1) * gap + 2 * edge;
  const bx = B.x + (B.w - bw) / 2, by = B.y + (B.h - bh) / 2;
  let g = board(pad, bx, by, bw, bh);
  items.forEach((t, i) => {
    const row = Math.floor(i / per), col = i % per, tx = bx + edge + col * (tile + gap), ty = by + edge + row * (tile + gap);
    g += tileBg(tx, ty, tile, pad, t == null);
    if (t) g += `<g class="ph" style="animation-delay: ${(i * 0.12).toFixed(2)}s">${drawThing(t, tx + tile / 2, ty + tile / 2, tile * 0.9)}</g>`;
  });
  return g;
}
function lineup(B: Box, pad: boolean, items: Thing[]) {
  const n = items.length, gap = pad ? 14 : 8, edge = pad ? 16 : 8;
  const tile = Math.min(pad ? 150 : 84, (B.w - 2 * edge - (n - 1) * gap) / n, B.h - 2 * edge);
  const bw = n * tile + (n - 1) * gap + 2 * edge, bh = tile + 2 * edge, bx = B.x + (B.w - bw) / 2, by = B.y + (B.h - bh) / 2;
  let g = board(pad, bx, by, bw, bh);
  items.forEach((t, i) => { const tx = bx + edge + i * (tile + gap), ty = by + edge; g += tileBg(tx, ty, tile, pad) + drawThing(t, tx + tile / 2, ty + tile / 2, tile); });
  return g;
}
function seesaw(B: Box, pad: boolean, a: Thing, b: Thing, heavy: 0 | 1, even = false) {
  const cx = B.x + B.w / 2, base = B.y + B.h - (pad ? 10 : 4), ph = B.h * 0.3, L = Math.min(B.w * 0.86, B.h * 2.4), ang = (heavy === 0 ? -1 : 1) * 10 * Math.PI / 180;
  const top = base - ph, dx = (L / 2) * Math.cos(ang), dy = (L / 2) * Math.sin(ang);
  let g = `<path d="M${r(cx)} ${r(top)} L${r(cx + ph * 0.7)} ${r(base)} H${r(cx - ph * 0.7)} Z" fill="#FFB070" ${S(pad ? 3 : 2.2)}/>`;
  g += `<g transform="rotate(${r((ang * 180) / Math.PI)} ${r(cx)} ${r(top)})"><rect x="${r(cx - L / 2)}" y="${r(top - (pad ? 14 : 8))}" width="${r(L)}" height="${pad ? 14 : 8}" rx="${pad ? 6 : 4}" fill="#8B5A3C" ${S(pad ? 3 : 2.2)}/></g>`;
  const s = Math.min(B.h * 0.62, L * 0.36) * (even ? 1.25 : 1), lift = (pad ? 14 : 8) + s * 0.36;
  // the heavy one is drawn bigger: it weighs more
  const sa = heavy === 0 || even ? s : s * 0.78, sb = heavy === 1 || even ? s : s * 0.78;
  g += drawThing(a, cx - dx * 0.78, top - dy * 0.78 - lift - (sa - s) * 0.36, sa);
  g += drawThing(b, cx + dx * 0.78, top + dy * 0.78 - lift - (sb - s) * 0.36, sb);
  return g;
}
function scatter(B: Box, pad: boolean, items: Thing[]) {
  const n = items.length, cols = Math.ceil(n / 2) > 5 ? 5 : Math.ceil(n / 2), rows = Math.ceil(n / cols);
  const cw = B.w / cols, ch = B.h / rows, s = Math.min(cw, ch) * 0.86;
  let g = board(pad, B.x, B.y, B.w, B.h);
  items.forEach((t, i) => {
    const c = i % cols, rr = Math.floor(i / cols), j = ((i * 37) % 11) / 11 - 0.5;
    g += `<g class="ph" style="animation-delay: ${(i * 0.08).toFixed(2)}s">${drawThing(t, B.x + cw * (c + 0.5) + j * cw * 0.16, B.y + ch * (rr + 0.5) - j * ch * 0.12, s)}</g>`;
  });
  return g;
}
function clocks(B: Box, pad: boolean, a: [number, number], b: [number, number]) {
  const R = Math.min(B.h * 0.36, B.w * 0.2), cy = B.y + B.h / 2 + (pad ? 14 : 6), x1 = B.x + B.w * 0.25, x2 = B.x + B.w * 0.75, fs = pad ? 24 : 14;
  let g = clockFace(x1, cy, R, a[0], a[1], true) + clockFace(x2, cy, R, b[0], b[1], true);
  g += `<path d="M${r(x1 + R + 10)} ${r(cy)} H${r(x2 - R - 14)}" stroke="${INK}" stroke-width="${pad ? 4 : 3}" stroke-linecap="round"/><path d="M${r(x2 - R - 24)} ${r(cy - 9)} L${r(x2 - R - 12)} ${r(cy)} L${r(x2 - R - 24)} ${r(cy + 9)}" fill="none" stroke="${INK}" stroke-width="${pad ? 4 : 3}" stroke-linecap="round" stroke-linejoin="round"/>`;
  g += `<text x="${r(x1)}" y="${r(cy + R + fs * 1.3)}" text-anchor="middle" font-size="${fs}" class="h" fill="${INK}">시작</text><text x="${r(x2)}" y="${r(cy + R + fs * 1.3)}" text-anchor="middle" font-size="${fs}" class="h" fill="${INK}">끝</text>`;
  return g;
}
function label(B: Box, pad: boolean, text: string) {
  const fs = Math.min(pad ? 80 : 44, (B.w * 0.8) / textW(text, 1)), w = textW(text, fs) + (pad ? 80 : 40), h = fs * 1.8;
  const x = B.x + (B.w - w) / 2, y = B.y + (B.h - h) / 2;
  return `<rect x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${r(h)}" rx="${r(h * 0.3)}" fill="#FFFFFF" ${S(pad ? 3.5 : 2.5)}/><text x="${r(x + w / 2)}" y="${r(y + h / 2 + fs * 0.36)}" text-anchor="middle" font-size="${r(fs)}" class="h" fill="${INK}">${esc(text)}</text>`;
}


// ------------------------------------------------------------------ new tower units (공간 감각 · 논리 퍼즐 · 시간 알기)
/** 아침 · 낮 · 저녁 · 밤 as a little window picture, s = side */
function skyTile(p: number, cx: number, cy: number, s: number) {
  const x = cx - s / 2, y = cy - s / 2, rx = s * 0.2;
  const SKYC = ['#CFEFFF', '#7CC8F4', '#FFB07A', '#3C3F82'], HILL = ['#A6D84A', '#8CCB45', '#C07AB8', '#2E5E58'];
  let g = `<rect x="${r(x)}" y="${r(y)}" width="${r(s)}" height="${r(s)}" rx="${r(rx)}" fill="${SKYC[p]}" ${S(Math.max(1.5, s * 0.025))}/>`;
  const sun = (sx: number, sy: number, R: number, c: string) => {
    let d = '';
    for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; d += `M${r(sx + R * 1.3 * Math.cos(a))} ${r(sy + R * 1.3 * Math.sin(a))} L${r(sx + R * 1.65 * Math.cos(a))} ${r(sy + R * 1.65 * Math.sin(a))} `; }
    return `<path d="${d}" stroke="${c}" stroke-width="${r(s * 0.03)}" stroke-linecap="round"/><circle cx="${r(sx)}" cy="${r(sy)}" r="${r(R)}" fill="${c}"/><ellipse cx="${r(sx - R * 0.3)}" cy="${r(sy - R * 0.4)}" rx="${r(R * 0.35)}" ry="${r(R * 0.2)}" fill="#FFFFFF" opacity=".5"/>`;
  };
  const hy = y + s * 0.72;
  if (p === 0) g += sun(x + s * 0.3, hy - s * 0.04, s * 0.12, '#FFC845');
  if (p === 1) g += sun(cx, y + s * 0.26, s * 0.12, '#FFD84D') + `<ellipse cx="${r(x + s * 0.24)}" cy="${r(y + s * 0.5)}" rx="${r(s * 0.12)}" ry="${r(s * 0.05)}" fill="#FFFFFF"/><ellipse cx="${r(x + s * 0.3)}" cy="${r(y + s * 0.46)}" rx="${r(s * 0.07)}" ry="${r(s * 0.05)}" fill="#FFFFFF"/>`;
  if (p === 2) g += `<circle cx="${r(x + s * 0.7)}" cy="${r(hy)}" r="${r(s * 0.15)}" fill="#FF6B4A"/>`;
  if (p === 3) {
    g += `<circle cx="${r(x + s * 0.68)}" cy="${r(y + s * 0.3)}" r="${r(s * 0.13)}" fill="#FFE58A"/><circle cx="${r(x + s * 0.74)}" cy="${r(y + s * 0.26)}" r="${r(s * 0.12)}" fill="${SKYC[3]}"/>`;
    [[0.22, 0.22], [0.4, 0.4], [0.18, 0.52], [0.48, 0.18]].forEach(([fx, fy]) => { const sx = x + s * fx, sy = y + s * fy, a = s * 0.035; g += `<path d="M${r(sx)} ${r(sy - a * 2)} L${r(sx + a * 0.6)} ${r(sy - a * 0.6)} L${r(sx + a * 2)} ${r(sy)} L${r(sx + a * 0.6)} ${r(sy + a * 0.6)} L${r(sx)} ${r(sy + a * 2)} L${r(sx - a * 0.6)} ${r(sy + a * 0.6)} L${r(sx - a * 2)} ${r(sy)} L${r(sx - a * 0.6)} ${r(sy - a * 0.6)} Z" fill="#FFF3B0"/>`; });
  }
  // hill in front (covers the low sun), bottom corners rounded like the tile
  g += `<path d="M${r(x)} ${r(hy)} Q${r(x + s * 0.3)} ${r(hy - s * 0.12)} ${r(x + s * 0.55)} ${r(hy - s * 0.02)} T${r(x + s)} ${r(hy - s * 0.04)} V${r(y + s - rx)} Q${r(x + s)} ${r(y + s)} ${r(x + s - rx)} ${r(y + s)} H${r(x + rx)} Q${r(x)} ${r(y + s)} ${r(x)} ${r(y + s - rx)} Z" fill="${HILL[p]}"/>`;
  g += `<path d="M${r(x + s * 0.12)} ${r(y + s * 0.1)} H${r(x + s * 0.4)}" stroke="#FFFFFF" stroke-opacity=".5" stroke-width="${r(s * 0.04)}" stroke-linecap="round"/>`;
  return g;
}
/** squares of a 3 x 3 piece, centred, c = cell side */
function polyCells(cells: [number, number][], fill: string, cx: number, cy: number, c: number) {
  const w = Math.max(...cells.map((q) => q[0])) + 1, h = Math.max(...cells.map((q) => q[1])) + 1, x0 = cx - (w * c) / 2, y0 = cy - (h * c) / 2;
  let g = '';
  for (const [i, j] of cells) g += `<rect x="${r(x0 + i * c)}" y="${r(y0 + j * c)}" width="${r(c)}" height="${r(c)}" rx="${r(c * 0.14)}" fill="${fill}" ${S(Math.max(1.4, c * 0.06))}/><rect x="${r(x0 + i * c + c * 0.18)}" y="${r(y0 + j * c + c * 0.14)}" width="${r(c * 0.36)}" height="${r(c * 0.12)}" rx="${r(c * 0.06)}" fill="#FFFFFF" opacity=".45"/>`;
  return g;
}
const pill = (pad: boolean, cx: number, cy: number, text: string, fs: number, fill = '#FFFFFF', color = INK) => {
  const w = textW(text, fs) + fs * 1.4, h = fs * 1.7;
  return `<rect x="${r(cx - w / 2)}" y="${r(cy - h / 2)}" width="${r(w)}" height="${r(h)}" rx="${r(h / 2)}" fill="${fill}" ${S(pad ? 3 : 2.2)}/><text x="${r(cx)}" y="${r(cy + fs * 0.36)}" text-anchor="middle" font-size="${r(fs)}" class="h" fill="${color}">${esc(text)}</text>`;
};
function clockTag(B: Box, pad: boolean, h: number, m: number, tag: string) {
  const R = Math.min(B.h * 0.4, B.w * 0.3), cx = B.x + B.w * 0.36, cy = B.y + B.h / 2 + (pad ? 10 : 4), fs = pad ? 30 : 17;
  const tx = B.x + B.w * 0.82;
  return clockFace(cx, cy, R, h, m, true) + pill(pad, cx, cy + R + fs * 0.2 > B.y + B.h ? cy : cy - R - fs * 1.4, '지금', fs * 0.7) +
    `<path d="M${r(cx + R + 10)} ${r(cy)} H${r(tx - fs * 2.4)}" stroke="${ACCENT}" stroke-width="${pad ? 4 : 3}" stroke-linecap="round" stroke-dasharray="${pad ? '8 7' : '5 5'}"/>` +
    pill(pad, tx, cy, tag, fs, '#FFF7D6', '#E8573A');
}
function runs(B: Box, pad: boolean, a: [[number, number], [number, number]], b: [[number, number], [number, number]]) {
  const rowH = B.h / 2, R = Math.min(rowH * 0.4, B.w * 0.15);
  let g = '';
  ([[a, '가', 'pink'], [b, '나', 'blue']] as const).forEach(([[s, e], t, c], i) => {
    const cy = B.y + rowH * (i + 0.5), bx = B.x + B.w * 0.1, x1 = B.x + B.w * 0.42, x2 = B.x + B.w * 0.82;
    g += board(pad, B.x, B.y + rowH * i + (pad ? 6 : 3), B.w, rowH - (pad ? 12 : 6));
    g += drawThing({ k: 'tag', t, c }, bx, cy, R * 2.2);
    g += clockFace(x1, cy, R, s[0], s[1], false) + clockFace(x2, cy, R, e[0], e[1], false);
    g += `<path d="M${r(x1 + R + 8)} ${r(cy)} H${r(x2 - R - 10)}" stroke="${INK}" stroke-width="${pad ? 4 : 3}" stroke-linecap="round"/><path d="M${r(x2 - R - 20)} ${r(cy - 8)} L${r(x2 - R - 10)} ${r(cy)} L${r(x2 - R - 20)} ${r(cy + 8)}" fill="none" stroke="${INK}" stroke-width="${pad ? 4 : 3}" stroke-linecap="round" stroke-linejoin="round"/>`;
  });
  return g;
}
function week(B: Box, pad: boolean, today: number) {
  const gap = pad ? 8 : 5, tw = Math.min((B.w - 6 * gap - (pad ? 24 : 12)) / 7, pad ? 66 : 46), th = tw * 1.25;
  const w = 7 * tw + 6 * gap, x0 = B.x + (B.w - w) / 2, y0 = B.y + B.h / 2 - th / 2 + (pad ? 16 : 8);
  let g = board(pad, x0 - (pad ? 14 : 8), y0 - th * 0.55, w + (pad ? 28 : 16), th * 1.55 + (pad ? 14 : 8));
  g += `<rect x="${r(x0 - (pad ? 14 : 8))}" y="${r(y0 - th * 0.55)}" width="${r(w + (pad ? 28 : 16))}" height="${r(th * 0.36)}" rx="${pad ? 18 : 10}" fill="#FF8A6B"/>`;
  DAYS.forEach((d, i) => {
    const x = x0 + i * (tw + gap), on = i === today, col = i === 5 ? '#3A6FE0' : i === 6 ? '#E8573A' : INK;
    g += `<rect x="${r(x)}" y="${r(y0)}" width="${r(tw)}" height="${r(th)}" rx="${r(tw * 0.2)}" fill="${on ? '#FFE14D' : '#FFFFFF'}" ${S(pad ? 3 : 2.2)}/>`;
    g += `<text x="${r(x + tw / 2)}" y="${r(y0 + th / 2 + tw * 0.2)}" text-anchor="middle" font-size="${r(tw * 0.56)}" class="h" fill="${col}">${d}</text>`;
    if (on) g += pill(pad, x + tw / 2, y0 + th + (pad ? 26 : 15), '오늘', pad ? 22 : 12, '#FFFFFF', '#E8573A');
  });
  return g;
}
function shelf(B: Box, pad: boolean, cols: number, items: (Thing | null)[]) {
  const rows = Math.ceil(items.length / cols), cs = Math.min((B.w - (pad ? 40 : 20)) / cols, (B.h - (pad ? 40 : 20)) / rows, pad ? 150 : 90);
  const w = cols * cs, h = rows * cs, x0 = B.x + (B.w - w) / 2, y0 = B.y + (B.h - h) / 2;
  let g = `<rect x="${r(x0 - (pad ? 12 : 7))}" y="${r(y0 - (pad ? 12 : 7))}" width="${r(w + (pad ? 24 : 14))}" height="${r(h + (pad ? 24 : 14))}" rx="${pad ? 18 : 11}" fill="#E7A86A" ${S(pad ? 3 : 2.2)}/>`;
  items.forEach((t, i) => {
    const x = x0 + (i % cols) * cs, y = y0 + Math.floor(i / cols) * cs;
    g += `<rect x="${r(x + 3)}" y="${r(y + 3)}" width="${r(cs - 6)}" height="${r(cs - 6)}" rx="${r(cs * 0.12)}" fill="#FFF4E2"/>`;
    if (t) g += `<g class="ph" style="animation-delay: ${(i * 0.1).toFixed(2)}s">${drawThing(t, x + cs / 2, y + cs / 2, cs * 0.8)}</g>`;
  });
  return g;
}
function polyPic(B: Box, pad: boolean, cells: [number, number][], c: ColorKey, mirror?: boolean) {
  const side = Math.min(B.h * 0.8, mirror ? B.w * 0.4 : B.w * 0.6), cell = side / (mirror ? 3.8 : 3.4);
  if (!mirror) {
    const x = B.x + (B.w - side) / 2, y = B.y + (B.h - side) / 2;
    return board(pad, x, y, side, side) + polyCells(cells, COL[c], x + side / 2, y + side / 2, cell);
  }
  const mx = B.x + B.w / 2, x1 = mx - side - (pad ? 18 : 10), x2 = mx + (pad ? 18 : 10), y = B.y + (B.h - side) / 2;
  let g = board(pad, x1, y, side, side) + polyCells(cells, COL[c], x1 + side / 2, y + side / 2, cell);
  g += `<rect x="${r(mx - (pad ? 7 : 4))}" y="${r(y - (pad ? 10 : 6))}" width="${pad ? 14 : 8}" height="${r(side + (pad ? 20 : 12))}" rx="${pad ? 7 : 4}" fill="#BFE6FF" ${S(pad ? 3 : 2)}/><path d="M${r(mx - 1)} ${r(y + side * 0.1)} V${r(y + side * 0.4)}" stroke="#FFFFFF" stroke-width="${pad ? 3 : 2}" stroke-linecap="round"/>`;
  g += `<rect x="${r(x2)}" y="${r(y)}" width="${r(side)}" height="${r(side)}" rx="${pad ? 20 : 12}" fill="#FFF7D6" stroke="${ACCENT}" stroke-width="${pad ? 3.5 : 2.5}" stroke-dasharray="${pad ? '9 6' : '6 4'}"/><g class="qm"><text x="${r(x2 + side / 2)}" y="${r(y + side / 2 + side * 0.17)}" text-anchor="middle" font-size="${r(side * 0.46)}" class="h" fill="${ACCENT}">?</text></g>`;
  g += `<text x="${r(mx)}" y="${r(y + side + (pad ? 40 : 22))}" text-anchor="middle" font-size="${pad ? 20 : 12}" class="h" fill="#7A68D8">거울</text>`;
  return g;
}
function cubes(B: Box, pad: boolean, hs: number[]) {
  const n = hs.length, maxH = Math.max(...hs), dk = 0.45;
  const s = Math.min((B.w * 0.8) / (n + dk), (B.h * 0.78) / (maxH + dk), pad ? 110 : 64), d = s * dk;
  const w = n * s + d, h = maxH * s + d, x0 = B.x + (B.w - w) / 2, base = B.y + (B.h + h) / 2;
  const FR = ['#FFC845', '#7FD3F7', '#FF9EB5', '#A6D84A'], TOP = ['#FFE08A', '#B8E8FF', '#FFC9D6', '#CDEB94'], SIDE = ['#E9A92C', '#4FB2DF', '#E87C97', '#86BC30'];
  let g = `<ellipse cx="${r(x0 + w / 2)}" cy="${r(base + (pad ? 8 : 5))}" rx="${r(w * 0.6)}" ry="${pad ? 12 : 7}" fill="#9C8AE8" opacity=".25"/>`;
  const sw2 = pad ? 2.6 : 1.8;
  hs.forEach((hh, i) => {
    for (let j = 0; j < hh; j++) {
      const x = x0 + i * s, y = base - (j + 1) * s, ci = i % 4;
      g += `<rect x="${r(x)}" y="${r(y)}" width="${r(s)}" height="${r(s)}" fill="${FR[ci]}" ${S(sw2)}/>`;
      g += `<path d="M${r(x + s)} ${r(y)} L${r(x + s + d)} ${r(y - d)} V${r(y + s - d)} L${r(x + s)} ${r(y + s)} Z" fill="${SIDE[ci]}" ${S(sw2)}/>`;
      g += `<path d="M${r(x)} ${r(y)} L${r(x + d)} ${r(y - d)} H${r(x + s + d)} L${r(x + s)} ${r(y)} Z" fill="${TOP[ci]}" ${S(sw2)}/>`;
      g += `<rect x="${r(x + s * 0.14)}" y="${r(y + s * 0.12)}" width="${r(s * 0.3)}" height="${r(s * 0.1)}" rx="${r(s * 0.05)}" fill="#FFFFFF" opacity=".5"/>`;
    }
  });
  return g;
}
function scales(B: Box, pad: boolean, pairs: { a: Thing; b: Thing; heavy: 0 | 1 }[]) {
  const gap = pad ? 16 : 8, w = (B.w - gap) / 2;
  return pairs.map((p, i) => { const bx = B.x + i * (w + gap); return board(pad, bx, B.y + B.h * 0.12, w, B.h * 0.8) + seesaw({ x: bx + w * 0.04, y: B.y + B.h * 0.16, w: w * 0.92, h: B.h * 0.72 }, pad, p.a, p.b, p.heavy, true); }).join('');
}
function eqs(B: Box, pad: boolean, rows: { items: Thing[]; sum: number }[]) {
  const n = Math.max(...rows.map((q) => q.items.length)), slots = n * 2 + 1; // thing, +, thing, =, sum
  const rowH = Math.min(B.h / rows.length, pad ? 150 : 90), t = Math.min(rowH * 0.78, (B.w * 0.92) / (slots * 0.82)), opW = t * 0.62;
  const W = n * t + (n - 1) * opW + opW + t, x0 = B.x + (B.w - W) / 2, y0 = B.y + (B.h - rowH * rows.length) / 2;
  let g = '';
  rows.forEach((row, ri2) => {
    const cy = y0 + rowH * (ri2 + 0.5);
    g += board(pad, x0 - (pad ? 14 : 8), cy - t / 2 - (pad ? 8 : 5), W + (pad ? 28 : 16), t + (pad ? 16 : 10));
    let x = x0 + (n - row.items.length) * (t + opW);
    row.items.forEach((it, i) => {
      g += drawThing(it, x + t / 2, cy, t * 0.95);
      x += t;
      g += `<text x="${r(x + opW / 2)}" y="${r(cy + t * 0.16)}" text-anchor="middle" font-size="${r(t * 0.46)}" class="h" fill="${INK}">${i < row.items.length - 1 ? '+' : '='}</text>`;
      x += opW;
    });
    g += tileBg(x, cy - t / 2, t, pad) + numText(row.sum, x + t / 2, cy, t);
  });
  return g;
}
const ARROW: Record<string, number> = { R: 0, D: 90, L: 180, U: 270 };
function walk(B: Box, pad: boolean, n: number, start: [number, number], moves: string, items: { x: number; y: number; t: Thing }[]) {
  const stripW = Math.min(B.w * 0.26, pad ? 120 : 76), gs = Math.min(B.h, B.w - stripW - (pad ? 24 : 12)), cs = gs / n;
  const gx = B.x + (B.w - gs - stripW - (pad ? 24 : 12)) / 2, gy = B.y + (B.h - gs) / 2;
  let g = `<rect x="${r(gx)}" y="${r(gy)}" width="${r(gs)}" height="${r(gs)}" rx="${pad ? 16 : 10}" fill="#CDEB94" ${S(pad ? 3 : 2.2)}/>`;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) g += `<rect x="${r(gx + i * cs + 3)}" y="${r(gy + j * cs + 3)}" width="${r(cs - 6)}" height="${r(cs - 6)}" rx="${r(cs * 0.14)}" fill="${(i + j) % 2 ? '#F6FBEA' : '#FFFFFF'}"/>`;
  // flag at the start
  { const fx = gx + start[0] * cs + cs * 0.36, fy = gy + start[1] * cs + cs * 0.84, fh = cs * 0.66;
    g += `<path d="M${r(fx)} ${r(fy)} V${r(fy - fh)}" stroke="#8B5A3C" stroke-width="${r(Math.max(2, cs * 0.06))}" stroke-linecap="round"/><path d="M${r(fx)} ${r(fy - fh)} L${r(fx + cs * 0.4)} ${r(fy - fh + cs * 0.15)} L${r(fx)} ${r(fy - fh + cs * 0.3)} Z" fill="#FF5A5F"/><ellipse cx="${r(fx)}" cy="${r(fy)}" rx="${r(cs * 0.16)}" ry="${r(cs * 0.05)}" fill="#8B5A3C" opacity=".35"/>`; }
  items.forEach((it) => { g += drawThing(it.t, gx + it.x * cs + cs / 2, gy + it.y * cs + cs / 2, cs * 0.86); });
  // the arrows to follow, top to bottom
  const sx = gx + gs + (pad ? 24 : 12), k = moves.length, at = Math.min((gs - (k - 1) * (pad ? 8 : 5)) / k, stripW * 0.62), sh2 = k * at + (k - 1) * (pad ? 8 : 5);
  g += board(pad, sx, B.y + (B.h - sh2) / 2 - (pad ? 14 : 8), stripW, sh2 + (pad ? 28 : 16));
  [...moves].forEach((m, i) => {
    const cx = sx + stripW * 0.58, cy = B.y + (B.h - sh2) / 2 + i * (at + (pad ? 8 : 5)) + at / 2, a = at * 0.34;
    g += `<text x="${r(sx + stripW * 0.16)}" y="${r(cy + at * 0.12)}" text-anchor="middle" font-size="${r(at * 0.34)}" class="h" fill="#7A68D8">${i + 1}</text>`;
    g += `<g transform="translate(${r(cx)} ${r(cy)}) rotate(${ARROW[m]})"><circle r="${r(at * 0.46)}" fill="#FF8A6B"/><path d="M${r(-a)} 0 H${r(a * 0.7)} M${r(a * 0.1)} ${r(-a * 0.6)} L${r(a * 0.75)} 0 L${r(a * 0.1)} ${r(a * 0.6)}" stroke="#FFFFFF" stroke-width="${r(at * 0.12)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  });
  return g;
}

/** the right-hand answer panel for a tower problem */
export function thinkAnswer(p: ThinkProblem): AnswerSpec {
  // 시계 고르기: bigger tiles, and the clock nearly fills its tile so the numbers and hands are easy to read
  const big = p.choices.every((t) => t.k === 'clock' || t.k === 'sky' || t.k === 'poly');
  return { lead: '', color: ACCENT, choices: p.choices.map((t) => (cx: number, cy: number, box: number) => drawThing(t, cx, cy, box * (big ? 1.1 : 0.92))), answer: p.answer, helper: p.hint, hat: false, big };
}
