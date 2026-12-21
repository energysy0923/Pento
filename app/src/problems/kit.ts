// Pieces shared by both problem screens (셈 빵집 and 퍼즐 탑): drawing helpers, the helper friend, the answer panel.
// Ported from design/generators/prob.js (choiceAnswer, okBanner).
import { SOUND } from '../speech';
import { CHARS } from '../chars';
import { currentProfile } from '../store';
import { HAT_DY } from '../CharIcon';

export const INK = '#1F2A44';
export const S = (w = 3.5) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
export const r = (n: number) => Math.round(n * 10) / 10;
export const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
/** a panel: soft shadow, no outline (glossy style). sw is kept for old callers and ignored. */
export const card = (x: number, y: number, w: number, h: number, rx: number, fill: string, _sw = 3.5, sh = 5) =>
  `<rect x="${x}" y="${y + sh}" width="${w}" height="${h}" rx="${rx}" fill="#C9A27A" opacity=".22"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"/>`;
/** round yellow candy button with a white speaker */
export const speaker = (x: number, y: number, s: number, _bg?: string) => !SOUND ? '' :
  `<g transform="translate(${x} ${y})"><circle cx="${s / 2}" cy="${s / 2 + s * 0.07}" r="${s / 2}" fill="#E39A00"/><circle cx="${s / 2}" cy="${s / 2}" r="${s / 2}" fill="#FFC93C"/><ellipse cx="${s / 2}" cy="${s * 0.3}" rx="${s * 0.34}" ry="${s * 0.18}" fill="#FFFFFF" opacity=".35"/><g transform="translate(${s * 0.2} ${s * 0.2}) scale(${s * 0.6 / 24})"><path d="M4 9h4l5-4v14l-5-4H4z" fill="#FFFFFF"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round"/></g></g>`;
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
export const HAT = '<path d="M34 40 V24 C20 24 18 4 36 6 C40 -10 80 -10 84 6 C102 4 100 24 86 24 V40 Z" fill="#FFFFFF"/><path d="M74 -4 C84 -2 92 4 92 14 C96 18 98 22 86 24 V40 H76 Z" fill="#E6E9F2"/><path d="M34 32 H86" stroke="#D5DAE6" stroke-width="2.5"/><path d="M42 10 C46 4 52 2 58 3" stroke="#E6E9F2" stroke-width="3.4" fill="none" stroke-linecap="round"/>';
export const DARK = '#2B3560'; // text in the glossy style
export function helper(pad: boolean, x: number, y: number, pw: number, hint: string, maxRight: number, hat: boolean, bubbleDy: number, big = false) {
  const k = currentProfile()?.char || 'pento', c = CHARS[k] || CHARS.pento, ph = pw * 170 / 120, hk = pw / 120;
  const body = `<svg class="body" width="${pw}" height="${r(ph)}" viewBox="${c.viewBox}" aria-hidden="true">${c.inner}</svg>`;
  const hatSvg = hat ? `<g transform="translate(${x} ${y + (HAT_DY[k] || 0) * hk}) scale(${hk})">${HAT}</g>` : '';
  let g = `<g class="chefw" style="--sw: ${pad ? 6 : 3}px"><g class="chef"><foreignObject x="${x}" y="${y}" width="${pw}" height="${r(ph)}" style="overflow: visible"><div xmlns="http://www.w3.org/1999/xhtml">${body}</div></foreignObject>${hatSvg}</g></g>`;
  const bx = x + pw + (pad ? 14 : 8), bh = big ? (pad ? 66 : 38) : pad ? 50 : 28, by = y + bubbleDy;
  let fs = big ? (pad ? 27 : 16) : pad ? 22 : 13;
  const maxW = maxRight - bx - (pad ? 16 : 10);
  let bw = Math.max(big ? (pad ? 330 : 190) : pad ? 250 : 150, textW(hint, fs) + (pad ? 36 : 20));
  if (bw > maxW) { fs = (fs * (maxW - (pad ? 36 : 20))) / textW(hint, fs); bw = maxW; }
  g += `<g class="bubw"><rect x="${bx}" y="${by + (pad ? 4 : 2)}" width="${r(bw)}" height="${bh}" rx="${bh / 2}" fill="#2B3560" opacity=".1"/><rect x="${bx}" y="${by}" width="${r(bw)}" height="${bh}" rx="${bh / 2}" fill="#FFFFFF"/><path d="M${bx + 4} ${by + bh * 0.3} L${bx - (pad ? 12 : 7)} ${by + bh * 0.5} L${bx + 4} ${by + bh * 0.7} Z" fill="#FFFFFF"/><text x="${r(bx + bw / 2)}" y="${r(by + bh / 2 + fs * 0.36)}" text-anchor="middle" font-size="${r(fs)}" class="h" fill="${DARK}">${esc(hint)}</text></g>`;
  return g;
}

/** a number centred in a box */
export const numText = (v: number | string, cx: number, cy: number, box: number, color = DARK) => {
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
  candy?: boolean;   // coloured candy tiles (numbers); otherwise white tiles (pictures)
  helper?: string;   // set: no check button; picking answers at once and the friend + tip sits at the bottom
  hat?: boolean;     // the friend wears a chef hat (셈 빵집); default true
  big?: boolean;     // bigger tiles for detailed pictures (시계 고르기)
};

export function answerGeo(dev: Dev, n: number, big = false): AnsGeo {
  const pad = dev === 'pad', [x, y, w, h] = ansRect(dev);
  const ss = pad ? 128 : 72, sy = y + (pad ? 30 : 12);
  // big: larger tiles with tighter gaps, still one row inside the panel and above the friend
  const ts = big ? (pad ? (n > 3 ? 116 : 130) : (n > 3 ? 70 : 76)) : pad ? (n > 3 ? 100 : 112) : (n > 3 ? 56 : 62);
  const tg = big ? (pad ? 14 : 9) : pad ? 20 : 12, ty = sy + ss + (big ? (pad ? 36 : 10) : pad ? 40 : 16), tx0 = x + (w - (n * ts + (n - 1) * tg)) / 2;
  return { tiles: Array.from({ length: n }, (_, i) => ({ x: tx0 + i * (ts + tg), y: ty, s: ts })),
    done: { x: x + (pad ? 24 : 14), y: y + h - (pad ? 104 : 58), w: w - (pad ? 48 : 28), h: pad ? 80 : 44, fs: pad ? 34 : 20 } };
}

const CANDY = [['#FFC93C', '#E39A00'], ['#4F8EF7', '#2C63D2'], ['#FF7A5C', '#D9502F'], ['#5CCB5F', '#36A23A']];
const tint = (c: string) => c === '#E8573A' ? ['#FF5FA0', '#FFF0F6'] : [c, '#F4F0FF']; // slot outline + fill

export function drawAnswer(dev: Dev, o: AnswerSpec, st: AnsState) {
  const pad = dev === 'pad', [x, y, w, h] = ansRect(dev), [sc, sf] = tint(o.color);
  let g = `<defs><pattern id="nb${dev}" width="${pad ? 28 : 18}" height="${pad ? 28 : 18}" patternUnits="userSpaceOnUse"><path d="M0 0 H${pad ? 28 : 18} M0 0 V${pad ? 28 : 18}" stroke="#D6AA6E" stroke-opacity=".12" stroke-width="2"/></pattern></defs>`;
  g += card(x, y, w, h, pad ? 30 : 18, '#FFFFFF', 0, pad ? 6 : 4) + `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${pad ? 30 : 18}" fill="url(#nb${dev})"/>`;
  // lead text + answer slot
  const ss = pad ? 128 : 72, sy = y + (pad ? 30 : 12);
  let lfs = pad ? 64 : 36;
  const gap = o.lead ? (pad ? 18 : 10) : 0, room = w - (pad ? 48 : 24) - ss - gap;
  let leadW = o.lead ? textW(o.lead, lfs) : 0;
  if (leadW > room) { lfs = (lfs * room) / leadW; leadW = room; }
  const total = leadW + gap + ss, lx = x + (w - total) / 2, sx = lx + leadW + gap;
  if (o.lead) g += `<text x="${r(lx)}" y="${r(sy + ss / 2 + lfs * 0.36)}" font-size="${r(lfs)}" class="h" fill="${DARK}">${esc(o.lead)}</text>`;
  const right = st.res === 'ok' || st.res === 'reveal';
  g += `<rect x="${r(sx)}" y="${sy}" width="${ss}" height="${ss}" rx="${ss * 0.22}" fill="${right ? '#EAFBEA' : sf}" stroke="${right ? '#3DBE4A' : sc}" stroke-width="${pad ? 5 : 3.5}" stroke-dasharray="${pad ? '14 9' : '8 6'}"/>`;
  const shown = st.res === 'reveal' ? o.answer : st.sel;
  if (shown == null) g += `<g class="qm"><text x="${r(sx + ss / 2)}" y="${r(sy + ss * 0.7)}" text-anchor="middle" font-size="${ss * 0.56}" class="h" fill="${sc}">?</text></g>`;
  else g += `<g class="slotin">${o.candy ? `<g style="fill: ${right ? '#2E9E3A' : DARK}">${o.choices[shown](sx + ss / 2, sy + ss / 2, ss).replace(/fill="#FFFFFF"/, `fill="${right ? '#2E9E3A' : DARK}"`)}</g>` : o.choices[shown](sx + ss / 2, sy + ss / 2, ss)}</g>`;
  // choice tiles
  const A = answerGeo(dev, o.choices.length, o.big);
  o.choices.forEach((draw, i) => {
    const { x: tx, y: ty, s: ts } = A.tiles[i];
    const ok = (st.res === 'ok' && st.sel === i) || (st.res === 'reveal' && i === o.answer);
    const no = (st.res === 'no' || st.res === 'reveal') && st.sel === i && i !== o.answer;
    const cls = 'ch' + (st.sel === i && st.res !== 'reveal' ? ' on' : '') + (ok ? ' right' : '') + (no ? ' no' : '') + (st.res === 'ok' && !ok ? ' dim' : '');
    const [f, d] = o.candy ? CANDY[i % 4] : ['#FFFFFF', '#E6DAF2'], rr = ts * 0.26, dz = pad ? 7 : 4;
    g += `<g class="${cls}" style="--i: ${i}"><g class="cg"><rect x="${tx}" y="${ty + dz}" width="${ts}" height="${ts}" rx="${rr}" fill="${d}"/><rect class="cgf" x="${tx}" y="${ty}" width="${ts}" height="${ts}" rx="${rr}" fill="${f}"/>`
      + `<rect x="${r(tx + ts * 0.12)}" y="${r(ty + ts * 0.07)}" width="${r(ts * 0.76)}" height="${r(ts * 0.34)}" rx="${r(ts * 0.17)}" fill="#FFFFFF" opacity="${o.candy ? 0.3 : 0.9}"/><circle cx="${r(tx + ts * 0.22)}" cy="${r(ty + ts * 0.18)}" r="${r(ts * 0.05)}" fill="#FFFFFF" opacity=".9"/>`
      + `<rect class="ring" x="${tx - (pad ? 5 : 3)}" y="${ty - (pad ? 5 : 3)}" width="${ts + (pad ? 10 : 6)}" height="${ts + dz + (pad ? 10 : 6)}" rx="${rr + 5}" fill="none" stroke="${ok ? '#3DBE4A' : '#FFB81F'}" stroke-width="${pad ? 5 : 3.5}"/>`
      + `${o.candy ? `<g class="cshade" opacity=".25" transform="translate(0 ${pad ? 3 : 2})">${draw(tx + ts / 2, ty + ts / 2, ts).replace(/fill="[^"]*"/, `fill="${d}"`)}</g>` : ''}${draw(tx + ts / 2, ty + ts / 2, ts)}</g></g>`;
  });
  // the friend with a tip where the check button would be
  if (o.helper != null) {
    const pw = pad ? 84 : 40, ph = pw * 170 / 120;
    const tip = st.res === 'ok' ? '잘했어!' : st.res === 'no' ? '괜찮아, 다시 해 보자!' : st.res === 'reveal' ? '다음엔 맞힐 수 있어!' : o.helper;
    g += helper(pad, x + (pad ? 28 : 14), y + h - ph - (pad ? 22 : 10), pw, tip, x + w - (pad ? 4 : 2), o.hat !== false, (ph - (pad ? 66 : 38)) / 2, true);
  }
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
/** a glossy pill banner: green for right, orange for "try again" */
function banner(cx: number, cy: number, w: number, h: number, fs: number, txt: string, color: string, show: boolean, good: boolean) {
  const [a, d] = good ? ['#5CCB5F', '#36A23A'] : [color, '#E07A1C'];
  let g = `<g class="okw${show ? ' show' : ''}"><g class="okc"><rect x="${cx - w / 2}" y="${cy - h / 2 + h * 0.1}" width="${w}" height="${h}" rx="${h / 2}" fill="${d}"/><rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" rx="${h / 2}" fill="${a}"/><rect x="${cx - w / 2 + h * 0.3}" y="${cy - h / 2 + h * 0.1}" width="${w - h * 0.6}" height="${h * 0.34}" rx="${h * 0.17}" fill="#FFFFFF" opacity=".3"/>`;
  g += `<text x="${cx}" y="${cy + fs * 0.36}" text-anchor="middle" font-size="${fs}" class="h" fill="#FFFFFF">${esc(txt)}</text></g>`;
  if (good) ([[-0.5, -0.9, 0], [0.48, -0.8, 0.15], [-0.56, 0.8, 0.3], [0.52, 0.86, 0.45], [0, -1.05, 0.6]] as const).forEach(([a2, b, dl]) => { g += spark(cx + w * a2, cy + h * b, h * 0.2, dl, 'pop', 0, '#FFE066'); });
  return g + '</g>';
}

// ------------------------------------------------------------------ glossy pass for older drawings
const shadeHex = (hex: string, f: number) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * f).toString(16).padStart(2, '0')).join('');
const bright = (hex: string) => [1, 3, 5].reduce((a, i) => a + parseInt(hex.slice(i, i + 2), 16), 0) / 3;
/** turns navy outlines into soft same-colour edges (white shapes get a pale warm edge), drops outlines on text, other navy becomes dark brown */
export function glossify(svg: string) {
  return svg.replace(/<[^>]+>/g, (tag) => {
    if (!tag.includes(INK)) return tag;
    if (/^<(text|tspan)/.test(tag)) return tag.replace(/stroke="#1F2A44"/, 'stroke="rgba(120, 60, 20, .25)"').split(INK).join(DARK);
    const f = /fill="(#[0-9A-Fa-f]{6})"/.exec(tag);
    if (f && /stroke="#1F2A44"/.test(tag)) {
      const edge = bright(f[1]) > 225 ? '#EADCC8' : shadeHex(f[1], 0.74);
      return tag.replace(/stroke="#1F2A44"/, `stroke="${edge}"`).replace(/stroke-width="([\d.]+)"/, (_m, w) => `stroke-width="${Math.min(+w, 2.6)}"`);
    }
    return tag.split(INK).join('#4A3222');
  });
}
