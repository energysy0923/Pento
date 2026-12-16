// Pieces shared by both problem screens (셈 빵집 and 퍼즐 탑): drawing helpers, the helper friend, the answer panel.
// Ported from design/generators/prob.js (choiceAnswer, okBanner).
import { CHARS } from '../chars';
import { currentProfile } from '../store';
import { HAT_DY } from '../CharIcon';

export const INK = '#1F2A44';
export const S = (w = 3.5) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
export const r = (n: number) => Math.round(n * 10) / 10;
export const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
export const card = (x: number, y: number, w: number, h: number, rx: number, fill: string, sw = 3.5, sh = 5) =>
  `<rect x="${x + 2}" y="${y + sh}" width="${w}" height="${h}" rx="${rx}" fill="${INK}" opacity=".16"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" ${S(sw)}/>`;
export const speaker = (x: number, y: number, s: number, bg: string) =>
  `<g transform="translate(${x} ${y})"><rect width="${s}" height="${s}" rx="${s * 0.28}" fill="${bg}" ${S(3)}/><g transform="translate(${s * 0.16} ${s * 0.16}) scale(${s * 0.68 / 24})"><path d="M4 9h4l5-4v14l-5-4H4z" fill="#FFFFFF" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/></g></g>`;
export const spark = (sx: number, sy: number, rr: number, dl: number, cls: string, sw = 1.6, fill = '#FFF3A0') =>
  `<path class="${cls}" style="animation-delay: ${dl}s" d="M${r(sx)} ${r(sy - rr)} Q${r(sx)} ${r(sy)} ${r(sx + rr)} ${r(sy)} Q${r(sx)} ${r(sy)} ${r(sx)} ${r(sy + rr)} Q${r(sx)} ${r(sy)} ${r(sx - rr)} ${r(sy)} Q${r(sx)} ${r(sy)} ${r(sx)} ${r(sy - rr)} Z" fill="${fill}" stroke="#FFB020" stroke-width="${sw}"/>`;

/** rough width of a line of text in the title font (Do Hyeon) */
export function textW(t: string, fs: number) {
  let w = 0;
  for (const ch of t) w += /[0-9]/.test(ch) ? 0.52 : ch === ' ' ? 0.26 : /[+\-−×=?,.:]/.test(ch) ? 0.56 : /[a-zA-Z]/.test(ch) ? 0.55 : 0.96;
  return w * fs;
}

export type Dev = 'pad' | 'phone';
export type Result = 'first' | 'second' | 'miss' | null;
/** the answer panel on the right, same place on both problem screens */
export const ansRect = (dev: Dev) => (dev === 'pad' ? [616, 250, 530, 476] : [416, 144, 414, 236]);

/** the friend the child picked (optionally in a chef hat) with a tip bubble */
export function helper(pad: boolean, x: number, y: number, pw: number, hint: string, maxRight: number, hat: boolean, bubbleDy: number) {
  const k = currentProfile()?.char || 'pento', c = CHARS[k] || CHARS.pento, ph = pw * 170 / 120, hk = pw / 120;
  const body = `<svg class="body" width="${pw}" height="${r(ph)}" viewBox="${c.viewBox}" aria-hidden="true">${c.inner}</svg>`;
  const hatSvg = hat ? `<g transform="translate(${x} ${y + (HAT_DY[k] || 0) * hk}) scale(${hk})"><path d="M36 38 V22 C22 22 20 2 38 4 C42 -12 78 -12 82 4 C100 2 98 22 84 22 V38 Z" fill="#FFFFFF" ${S(3.5)}/><path d="M36 30 H84" stroke="${INK}" stroke-width="3"/></g>` : '';
  let g = `<g class="chefw" style="--sw: ${pad ? 6 : 3}px"><g class="chef"><foreignObject x="${x}" y="${y}" width="${pw}" height="${r(ph)}" style="overflow: visible"><div xmlns="http://www.w3.org/1999/xhtml">${body}</div></foreignObject>${hatSvg}</g></g>`;
  const bx = x + pw + (pad ? 14 : 8), bh = pad ? 50 : 28, by = y + bubbleDy;
  let fs = pad ? 22 : 13;
  const maxW = maxRight - bx - (pad ? 16 : 10);
  let bw = Math.max(pad ? 250 : 150, textW(hint, fs) + (pad ? 36 : 20));
  if (bw > maxW) { fs = (fs * (maxW - (pad ? 36 : 20))) / textW(hint, fs); bw = maxW; }
  g += `<g class="bubw"><rect x="${bx}" y="${by}" width="${r(bw)}" height="${bh}" rx="${bh / 2}" fill="#FFFFFF" ${S(pad ? 3 : 2.2)}/><path d="M${bx + 2} ${by + bh * 0.62} L${bx - (pad ? 14 : 8)} ${by + bh * 0.8} L${bx + 6} ${by + bh * 0.36}" fill="#FFFFFF" ${S(pad ? 3 : 2.2)}/><rect x="${bx + 3}" y="${by + bh * 0.36}" width="8" height="${bh * 0.3}" fill="#FFFFFF"/><text x="${r(bx + bw / 2)}" y="${r(by + bh / 2 + fs * 0.36)}" text-anchor="middle" font-size="${r(fs)}" class="h" fill="${INK}">${esc(hint)}</text></g>`;
  return g;
}

/** a number centred in a box */
export const numText = (v: number | string, cx: number, cy: number, box: number, color = INK) => {
  const t = String(v), fs = Math.min(0.62 * box, (box * 0.86) / (t.length * 0.54));
  return `<text x="${r(cx)}" y="${r(cy + fs * 0.355)}" text-anchor="middle" font-size="${r(fs)}" class="h" fill="${color}">${esc(t)}</text>`;
};

// ------------------------------------------------------------------ answer panel
export type AnsState = { sel: number | null; res: 'ok' | 'no' | 'reveal' | null };
export type AnsGeo = { tiles: { x: number; y: number; s: number }[]; done: { x: number; y: number; w: number; h: number; fs: number } };
/** draws one choice centred at cx,cy inside a square of size box */
export type Drawer = (cx: number, cy: number, box: number) => string;
export type AnswerSpec = {
  lead: string;      // text left of the slot ('' = slot alone, centred)
  color: string;     // slot outline colour
  choices: Drawer[];
  answer: number;    // index of the right choice
  reveal: string;    // shown after the second miss, e.g. "정답은 7이야!"
};

export function answerGeo(dev: Dev, n: number): AnsGeo {
  const pad = dev === 'pad', [x, y, w, h] = ansRect(dev);
  const ss = pad ? 128 : 72, sy = y + (pad ? 30 : 12);
  const ts = pad ? (n > 3 ? 100 : 112) : (n > 3 ? 56 : 62), tg = pad ? 20 : 12, ty = sy + ss + (pad ? 40 : 16), tx0 = x + (w - (n * ts + (n - 1) * tg)) / 2;
  return { tiles: Array.from({ length: n }, (_, i) => ({ x: tx0 + i * (ts + tg), y: ty, s: ts })),
    done: { x: x + (pad ? 24 : 14), y: y + h - (pad ? 104 : 58), w: w - (pad ? 48 : 28), h: pad ? 80 : 44, fs: pad ? 34 : 20 } };
}

export function drawAnswer(dev: Dev, o: AnswerSpec, st: AnsState) {
  const pad = dev === 'pad', [x, y, w, h] = ansRect(dev), color = o.color;
  let g = `<defs><pattern id="nb${dev}" width="${pad ? 28 : 18}" height="${pad ? 28 : 18}" patternUnits="userSpaceOnUse"><path d="M0 0 H${pad ? 28 : 18} M0 0 V${pad ? 28 : 18}" stroke="${INK}" stroke-opacity=".07" stroke-width="2"/></pattern></defs>`;
  g += card(x, y, w, h, pad ? 26 : 16, '#FFFFFF', pad ? 3.5 : 2.5, pad ? 5 : 3) + `<rect x="${x + 2}" y="${y + 2}" width="${w - 4}" height="${h - 4}" rx="${pad ? 24 : 14}" fill="url(#nb${dev})"/>`;
  // lead text + answer slot
  const ss = pad ? 128 : 72, sy = y + (pad ? 30 : 12);
  let lfs = pad ? 64 : 36;
  const gap = o.lead ? (pad ? 18 : 10) : 0, room = w - (pad ? 48 : 24) - ss - gap;
  let leadW = o.lead ? textW(o.lead, lfs) : 0;
  if (leadW > room) { lfs = (lfs * room) / leadW; leadW = room; }
  const total = leadW + gap + ss, lx = x + (w - total) / 2, sx = lx + leadW + gap;
  if (o.lead) g += `<text x="${r(lx)}" y="${r(sy + ss / 2 + lfs * 0.36)}" font-size="${r(lfs)}" class="h" fill="${INK}">${esc(o.lead)}</text>`;
  g += `<rect x="${r(sx)}" y="${sy}" width="${ss}" height="${ss}" rx="${ss * 0.2}" fill="#FFFBF2" stroke="${color}" stroke-width="${pad ? 4 : 3}" stroke-dasharray="${pad ? '12 8' : '7 5'}"/>`;
  const shown = st.res === 'reveal' ? o.answer : st.sel;
  if (shown == null) g += `<g class="qm"><text x="${r(sx + ss / 2)}" y="${r(sy + ss * 0.7)}" text-anchor="middle" font-size="${ss * 0.56}" class="h" fill="${color}" opacity=".6">?</text></g>`;
  else g += `<g class="slotin">${o.choices[shown](sx + ss / 2, sy + ss / 2, ss)}</g>`;
  // choice tiles
  const A = answerGeo(dev, o.choices.length);
  if (pad) g += `<text x="${x + w / 2}" y="${A.tiles[0].y - 12}" text-anchor="middle" font-size="18" fill="#7A7F8C">알맞은 것을 골라 보세요</text>`;
  o.choices.forEach((draw, i) => {
    const { x: tx, y: ty, s: ts } = A.tiles[i];
    const right = (st.res === 'ok' && st.sel === i) || (st.res === 'reveal' && i === o.answer);
    const no = (st.res === 'no' || st.res === 'reveal') && st.sel === i && i !== o.answer;
    const cls = 'ch' + (st.sel === i && st.res !== 'reveal' ? ' on' : '') + (right ? ' right' : '') + (no ? ' no' : '');
    g += `<g class="${cls}"><g class="cg"><rect x="${tx + 2}" y="${ty + (pad ? 6 : 4)}" width="${ts}" height="${ts}" rx="${ts * 0.24}" fill="${INK}"/><rect class="cb" x="${tx}" y="${ty}" width="${ts}" height="${ts}" rx="${ts * 0.24}" ${S(pad ? 3.5 : 2.5)}/>${draw(tx + ts / 2, ty + ts / 2, ts)}</g></g>`;
  });
  // feedback banners
  const bcx = x + w / 2, bcy = y + h * (pad ? 0.36 : 0.32), bh = pad ? 86 : 50;
  g += banner(bcx, bcy, pad ? 360 : 220, bh, pad ? 38 : 22, '딩동댕! 맞았어', '#3DBE6B', st.res === 'ok', true);
  const noTxt = st.res === 'reveal' ? o.reveal : '아깝다! 다시 골라 볼까?';
  let nfs = pad ? 32 : 19;
  const maxBw = w - (pad ? 20 : 10), needW = textW(noTxt, nfs) + bh * 1.5;
  if (needW > maxBw) nfs = (nfs * (maxBw - bh * 1.5)) / textW(noTxt, nfs);
  g += banner(bcx, bcy, Math.min(maxBw, Math.max(pad ? 400 : 240, needW)), bh, r(nfs), noTxt, '#FF9A3C', st.res === 'no' || st.res === 'reveal', false);
  return g;
}
function banner(cx: number, cy: number, w: number, h: number, fs: number, txt: string, color: string, show: boolean, good: boolean) {
  let g = `<g class="okw${show ? ' show' : ''}"><g class="okc"><rect x="${cx - w / 2 + 3}" y="${cy - h / 2 + 6}" width="${w}" height="${h}" rx="${h * 0.4}" fill="${INK}" opacity=".2"/><rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" rx="${h * 0.4}" fill="#FFFFFF" ${S(4)}/>`;
  g += `<circle cx="${cx - w / 2 + h * 0.62}" cy="${cy}" r="${h * 0.32}" fill="${color}" ${S(3)}/>` + (good ? `<path d="M${cx - w / 2 + h * 0.46} ${cy + 1} l${h * 0.12} ${h * 0.12} l${h * 0.22} -${h * 0.24}" fill="none" stroke="#FFFFFF" stroke-width="${h * 0.08}" stroke-linecap="round" stroke-linejoin="round"/>` : `<text x="${cx - w / 2 + h * 0.62}" y="${cy + h * 0.17}" text-anchor="middle" font-size="${h * 0.46}" class="h" fill="#FFFFFF">!</text>`);
  g += `<text x="${cx + h * 0.4}" y="${cy + fs * 0.36}" text-anchor="middle" font-size="${fs}" class="h" fill="${INK}">${esc(txt)}</text></g>`;
  if (good) ([[-0.5, -0.9, 0], [0.48, -0.8, 0.15], [-0.56, 0.8, 0.3], [0.52, 0.86, 0.45], [0, -1.05, 0.6]] as const).forEach(([a, b, dl]) => { g += spark(cx + w * a, cy + h * b, h * 0.2, dl, 'pop', 2); });
  return g + '</g>';
}
