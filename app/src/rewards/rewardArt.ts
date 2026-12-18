// 보상 화면 그리기: 레벨 통과(오븐에서 새 빵 친구), 빵 친구 진열장.
// Ported from design/generators/reward.body.js with the real friend, level and collection filled in.
import * as TO from '../problems/art/toast';
import { card, DARK, esc, glossify, helper, INK, r, S, spark, textW, type Dev } from '../problems/kit';
import { awning, paper, pill } from '../problems/opArt';
import { BREADS, BREAD_GRID, breadAt, breadShadow } from './breads';

export const GOLD = `<defs><radialGradient id="gold"><stop offset="0" stop-color="#FFF2A8"/><stop offset=".6" stop-color="#FFE066" stop-opacity=".6"/><stop offset="1" stop-color="#FFE066" stop-opacity="0"/></radialGradient></defs>`;
export const shinyHalo = (x: number, y: number, rr: number, pad: boolean) => `<circle cx="${r(x)}" cy="${r(y)}" r="${r(rr)}" fill="url(#gold)" class="halo"/>` + ([[-0.9, -0.7, 0], [0.85, -0.5, 0.4], [0.7, 0.55, 0.8], [-0.75, 0.4, 1.1]] as const).map(([a, b, dl]) => spark(x + rr * a, y + rr * b, rr * 0.22, dl, 'spk', pad ? 2 : 1.4)).join('');
export const awningBg = (W: number, H: number, aw: number, pad: boolean) =>
  paper(W, H, pad, 'r' + W) + `<g style="filter: drop-shadow(0 ${pad ? 5 : 3}px 0 rgba(214, 150, 120, .25))">${awning(0, W, 0, aw, Math.ceil(W / (aw * 1.1)))}</g>`;
export const sign = (sx: number, sy: number, sw: number, sh: number, sfs: number, txt: string, fill = '#FF8A68') => pill(sx, sy, sw, sh, fill, fill === '#FF8A68' ? '#D9502F' : '#6A57D6') + `<g transform="translate(${sx + sh * 0.6} ${sy + sh * 0.86}) scale(${sh / 140})">${TO.slice(0, 0, 1)}</g><text x="${sx + sh * 1.1 + (sw - sh * 1.1) / 2}" y="${sy + sh * 0.68}" text-anchor="middle" font-size="${r(Math.min(sfs, (sfs * (sw - sh * 1.3)) / (textW(txt, sfs) * 0.86)))}" fill="#FFFFFF" class="h">${esc(txt)}</text>`;
export const bubble = (bx: number, by: number, bw: number, bh: number, fs: number, txt: string, pad: boolean, tail: 'left' | 'down' = 'left') => {
  const f = Math.min(fs, (fs * (bw - bh * 0.6)) / textW(txt, fs));
  return `<g class="bubw"><rect x="${bx}" y="${by + (pad ? 4 : 2)}" width="${bw}" height="${bh}" rx="${bh / 2}" fill="#2B3560" opacity=".1"/><rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="${bh / 2}" fill="#FFFFFF"/>` + (tail === 'left'
    ? `<path d="M${bx + 4} ${by + bh * 0.3} L${bx - (pad ? 12 : 7)} ${by + bh * 0.5} L${bx + 4} ${by + bh * 0.7} Z" fill="#FFFFFF"/>`
    : `<path d="M${bx + bw * 0.14} ${by + bh - 2} L${bx + bw * 0.12} ${by + bh + (pad ? 16 : 9)} L${bx + bw * 0.3} ${by + bh - 2} Z" fill="#FFFFFF"/>`)
    + `<text x="${bx + bw / 2}" y="${r(by + bh / 2 + f * 0.36)}" text-anchor="middle" font-size="${r(f)}" class="h" fill="${DARK}">${esc(txt)}</text></g>`;
};
/** the child's friend in a chef hat, bubble drawn separately */
export const chef = (x: number, y: number, w: number) => helper(w > 80, x, y, w, '', -1e9, true, 0).replace(/<g class="bubw">[\s\S]*$/, '');

/** falling confetti over the whole screen */
export const confetti = (W: number, H: number, pad: boolean) => { let g = ''; const CC = ['#FF8FA3', '#FFC845', '#5BC0EB', '#A6D84A', '#B79CF0'], n = pad ? 26 : 18; for (let i = 0; i < n; i++) { const x = (i + 0.5) * W / n + ((i * 37) % 23) - 11, s = pad ? 1 : 0.6; g += `<g class="conf" style="--fall: ${H + 80}px; animation-delay: -${((i * 0.53) % 3.2).toFixed(2)}s; animation-duration: ${(2.8 + (i % 5) * 0.35).toFixed(2)}s"><rect x="${r(x)}" y="0" width="${12 * s}" height="${7 * s}" rx="${2 * s}" fill="${CC[i % 5]}" transform="rotate(${i * 41} ${r(x)} 0)"/></g>`; } return g; };
/** the title ribbon: [centre x, top y, width, height, font size] */
export const ribbon = (rib: number[], title: string, fill = '#FF8A68', tails = '#D9502F') => {
  const [rx, ry, rw0, rh, rfs0] = rib, rfs = Math.min(rfs0, (rfs0 * (rw0 - 40)) / (textW(title, rfs0) * 0.9)), rw = rw0, t = rh * 0.5;
  const tail = (sgn: number) => { const e = rx + sgn * (rw / 2 + t * 1.4), i2 = rx + sgn * (rw / 2 - 8), m = rx + sgn * (rw / 2 + t * 0.7); return `<path d="M${e} ${ry + t * 0.5} H${i2} V${ry + rh + t * 0.5} H${e} L${m} ${ry + rh / 2 + t * 0.5} Z" fill="${tails}"/>`; };
  return tail(-1) + tail(1) + pill(rx - rw / 2, ry, rw, rh, fill, tails) + `<text x="${rx}" y="${r(ry + rh / 2 + rfs * 0.36)}" text-anchor="middle" font-size="${r(rfs)}" class="h" fill="#FFFFFF">${esc(title)}</text>`;
};

// ------------------------------------------------------------------ level clear
export type ClearInfo = {
  title: string;        // "덧셈 레벨 2 통과!"
  newKey: string;       // bread friend key
  shiny: boolean;
  say: string;          // friend's bubble
  nextKey: string | null;
  nextText: string;     // under the silhouette
};
export function clearGeo(dev: Dev) {
  const pad = dev === 'pad';
  return pad ? { W: 1180, H: 820, aw: 60, rib: [590, 84, 460, 72, 40], ov: [440, 430, 300, 290], fk: 1.9, pento: [96, 410, 128], bub: [70, 330, 250, 56, 24], next: [872, 300, 260, 250], b1: [64, 712, 330, 80, 32], b2: [786, 712, 330, 80, 32] }
    : { W: 844, H: 390, aw: 34, rib: [422, 42, 300, 44, 24], ov: [342, 236, 160, 148], fk: 0.98, pento: [56, 210, 66], bub: [24, 160, 150, 32, 14], next: [604, 96, 200, 150], b1: [24, 322, 260, 52, 20], b2: [560, 322, 260, 52, 20] };
}
export function drawBakeClear(dev: Dev, o: ClearInfo) { return glossify(drawBakeClear0(dev, o)); }
function drawBakeClear0(dev: Dev, o: ClearInfo) {
  const pad = dev === 'pad', L = clearGeo(dev), W = L.W, H = L.H;
  let g = GOLD + awningBg(W, H, L.aw, pad);
  const [ox, oy, ow, oh] = L.ov, cx = ox + ow / 2, fy = oy;
  { const rc = pad ? 330 : 165; let ray = ''; for (let i = 0; i < 12; i++) { const a = i * 30 * Math.PI / 180, b = a + 0.2; ray += `<path d="M${cx} ${fy - 95 * L.fk} L${r(cx + rc * Math.cos(a))} ${r(fy - 95 * L.fk + rc * Math.sin(a))} L${r(cx + rc * Math.cos(b))} ${r(fy - 95 * L.fk + rc * Math.sin(b))} Z" fill="#FFE7A0"/>`; } g += `<g class="rays" opacity=".75">${ray}</g><circle cx="${cx}" cy="${fy - 95 * L.fk}" r="${pad ? 150 : 76}" fill="url(#gold)"/>`; }
  g += confetti(W, H, pad) + ribbon(L.rib, o.title);
  // oven
  { const k = ow / 300; g += `<rect x="${ox + 4}" y="${oy + 7}" width="${ow}" height="${oh}" rx="${30 * k}" fill="${INK}" opacity=".18"/><rect x="${ox}" y="${oy}" width="${ow}" height="${oh}" rx="${30 * k}" fill="#FFD6DE" ${S(pad ? 4 : 3)}/>`;
    g += `<rect x="${ox}" y="${oy}" width="${ow}" height="${78 * k}" rx="${30 * k}" fill="#FF8FA3" ${S(pad ? 4 : 3)}/><rect x="${ox + 2}" y="${oy + 50 * k}" width="${ow - 4}" height="${26 * k}" fill="#FF8FA3"/><path d="M${ox} ${oy + 78 * k} H${ox + ow}" stroke="${INK}" stroke-width="${pad ? 4 : 3}"/>`;
    [0.16, 0.84].forEach((p) => { g += `<circle cx="${ox + ow * p}" cy="${oy + 39 * k}" r="${15 * k}" fill="#FFFFFF" ${S(pad ? 3 : 2.2)}/><path d="M${ox + ow * p} ${oy + 39 * k} V${oy + 28 * k}" stroke="${INK}" stroke-width="${pad ? 3.4 : 2.4}" stroke-linecap="round"/>`; });
    const name = BREADS[o.newKey].name, nw = 150 * k, nh = 44 * k, nfs = Math.min(28 * k, (28 * k * (nw - 16 * k)) / textW(name, 28 * k));
    g += `<rect x="${cx - nw / 2}" y="${oy + 17 * k}" width="${nw}" height="${nh}" rx="${nh * 0.3}" fill="#FFFFFF" ${S(pad ? 3 : 2.2)}/><text x="${cx}" y="${r(oy + 17 * k + nh / 2 + nfs * 0.36)}" text-anchor="middle" font-size="${r(nfs)}" class="h" fill="${DARK}">${esc(name)}</text>`;
    const ix = ox + 34 * k, iy = oy + 100 * k, iw = ow - 68 * k, ih = 120 * k;
    g += `<rect x="${ix}" y="${iy}" width="${iw}" height="${ih}" rx="${14 * k}" fill="#7A3B2A" ${S(pad ? 3.5 : 2.5)}/><ellipse cx="${cx}" cy="${iy + ih * 0.7}" rx="${iw * 0.42}" ry="${ih * 0.4}" fill="#FFB14A" opacity=".75" class="halo"/><path d="M${ix + 14 * k} ${iy + ih - 22 * k} H${ix + iw - 14 * k}" stroke="#D9D2C7" stroke-width="${6 * k}" stroke-linecap="round"/>`;
    g += `<path d="M${ix} ${iy + ih + 4 * k} H${ix + iw} L${ix + iw + 14 * k} ${oy + oh - 10 * k} H${ix - 14 * k} Z" fill="#FFFFFF" ${S(pad ? 3.5 : 2.5)}/><rect x="${cx - 40 * k}" y="${iy + ih + 18 * k}" width="${80 * k}" height="${12 * k}" rx="${6 * k}" fill="#B9C3CE" ${S(pad ? 2.5 : 2)}/>`; }
  // the new friend jumps out and lands on the oven
  if (o.shiny) g += shinyHalo(cx, fy - 46 * L.fk, 70 * L.fk, pad);
  g += `<g class="newf"><g class="newh">${breadAt(cx, fy - 2, L.fk, o.newKey)}</g></g>`;
  g += `<g class="zzan"><text x="${cx + 96 * L.fk}" y="${fy - 98 * L.fk}" font-size="${pad ? 56 : 28}" class="h" fill="#FF8A3D" stroke="#FFFFFF" stroke-width="${pad ? 6 : 4}" paint-order="stroke">${o.shiny ? '반짝!' : '짠!'}</text></g>`;
  ([[-1.15, -1.1, 0], [1.2, -0.55, 0.3], [-1.3, -0.35, 0.6], [0.95, -1.5, 0.9]] as const).forEach(([a, b, dl]) => { g += spark(cx + 80 * L.fk * a, fy + 70 * L.fk * b, pad ? 16 : 9, dl, 'spk', pad ? 2 : 1.4); });
  { const [px, py, pw] = L.pento; g += `<g class="cheer2">${chef(px, py, pw)}</g>`; const [bx, by, bw, bh, bfs] = L.bub; g += bubble(bx, by, bw, bh, bfs, o.say, pad, 'down'); }
  // next friend preview
  { const [nx, ny, nw, nh] = L.next; g += card(nx, ny, nw, nh, pad ? 24 : 14, '#FFFFFF', pad ? 3.5 : 2.5, pad ? 5 : 3);
    const head = o.nextKey ? '다음엔 누가 나올까?' : '빵 친구를 다 모았어요!';
    g += `<text x="${nx + nw / 2}" y="${ny + (pad ? 40 : 22)}" text-anchor="middle" font-size="${pad ? 24 : 14}" class="h" fill="${DARK}">${head}</text>`;
    g += `<ellipse cx="${nx + nw / 2}" cy="${ny + nh * 0.72}" rx="${nw * 0.3}" ry="${pad ? 10 : 6}" fill="#F1E4D0"/>`;
    if (o.nextKey) g += breadShadow(nx + nw / 2, ny + nh * 0.72, pad ? 1.05 : 0.58, o.nextKey) + `<g class="qm"><text x="${nx + nw / 2}" y="${ny + nh * 0.6}" text-anchor="middle" font-size="${pad ? 54 : 30}" class="h" fill="#C9A27A">?</text></g>`;
    else g += shinyHalo(nx + nw / 2, ny + nh * 0.52, nh * 0.22, pad) + breadAt(nx + nw / 2, ny + nh * 0.72, pad ? 0.9 : 0.5, 'sik');
    const tfs = Math.min(pad ? 19 : 11, ((pad ? 19 : 11) * (nw - 20)) / textW(o.nextText, pad ? 19 : 11));
    g += `<text x="${nx + nw / 2}" y="${ny + nh - (pad ? 18 : 10)}" text-anchor="middle" font-size="${r(tfs)}" fill="#7A7F8C">${esc(o.nextText)}</text>`; }
  return g;
}

// ------------------------------------------------------------------ shelf
export const UNIT_LABEL = ['① 수 세기', '② 순서', '③ 가르기', '④ 덧셈', '⑤ 뺄셈', '⑥ 곱셈'];
export type ShelfInfo = {
  page: 0 | 1;                       // units 0-2 or 3-5
  owned: (u: number, l: number) => boolean;
  shiny: (u: number, l: number) => boolean;
  newKey: string | null;
  sel: string | null;
  count: number;
  gotText: (key: string) => string;  // "덧셈 레벨 2에서 구웠어요"
};
export function shelfGeo(dev: Dev) {
  const pad = dev === 'pad';
  return pad ? { W: 1180, H: 820, aw: 60, back: [28, 74, 60], sign: [104, 72, 290, 64, 30], tabs: [420, 84, 440, 52], chip: [896, 80, 250, 56], cab: [36, 156, 836, 632], card: [896, 156, 250, 458], pento: [904, 628, 74], bub: [994, 640, 152, 48, 19], go: [896, 712, 250, 76, 28] }
    : { W: 844, H: 390, aw: 34, back: [14, 40, 40], sign: [62, 36, 196, 44, 20], tabs: [272, 44, 318, 34], chip: [604, 42, 226, 40], cab: [14, 92, 552, 290], card: [578, 92, 252, 214], pento: null, bub: null, go: [578, 318, 252, 56, 20] };
}
/** slot rectangles for tapping (in screen px) */
export function shelfSlots(dev: Dev, page: number) {
  const pad = dev === 'pad', L = shelfGeo(dev), [cx0, cy0, cw, ch] = L.cab, fr = pad ? 18 : 10, ix = cx0 + fr, iy = cy0 + fr + (pad ? 10 : 4), iw = cw - fr * 2, ih = ch - fr * 2 - (pad ? 10 : 4), rh = ih / 3, sw = iw / 5;
  const out: { u: number; l: number; x: number; y: number; w: number; h: number }[] = [];
  for (let ri = 0; ri < 3; ri++) for (let l = 0; l < 5; l++) out.push({ u: page * 3 + ri, l, x: ix + sw * l, y: iy + ri * rh + (pad ? 40 : 22), w: sw, h: rh - (pad ? 40 : 22) });
  return { out, ix, iy, iw, ih, rh, sw };
}
export function drawShelf(dev: Dev, o: ShelfInfo) { return glossify(drawShelf0(dev, o)); }
function drawShelf0(dev: Dev, o: ShelfInfo) {
  const pad = dev === 'pad', L = shelfGeo(dev), W = L.W, H = L.H;
  let g = GOLD + awningBg(W, H, L.aw, pad);
  g += sign(L.sign[0], L.sign[1], L.sign[2], L.sign[3], L.sign[4], '빵 친구 진열장');
  // page tabs
  { const [tx, ty, tw, th] = L.tabs, half = tw / 2 - 4;
    ['수 세기·순서·가르기', '덧셈·뺄셈·곱셈'].forEach((t, i) => { const on = o.page === i, x = tx + i * (half + 8), fs = Math.min(th * 0.42, (th * 0.42 * (half - 16)) / textW(t, th * 0.42));
      g += `<rect x="${x}" y="${ty + (on ? 0 : 3)}" width="${half}" height="${th}" rx="${th * 0.4}" fill="${on ? '#FF8FA3' : '#FFFFFF'}" ${S(pad ? 3 : 2.2)}/><text x="${x + half / 2}" y="${r(ty + (on ? 0 : 3) + th / 2 + fs * 0.36)}" text-anchor="middle" font-size="${r(fs)}" class="h" fill="${on ? '#FFFFFF' : INK}"${on ? ` stroke="${INK}" stroke-width="${r(fs * 0.08)}" paint-order="stroke"` : ''}>${t}</text>`; }); }
  { const [x, y, w, h] = L.chip; g += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="#FFFFFF" ${S(pad ? 3 : 2.4)}/><g transform="translate(${x + h * 0.55} ${y + h * 0.86}) scale(${h / 150})">${TO.slice(0, 0, 1)}</g><text x="${x + h * 1.2}" y="${y + h * 0.66}" font-size="${h * 0.42}" class="h" fill="${DARK}"><tspan fill="#E8573A">${o.count}</tspan> / 30 모았어요</text>`; }
  const [cx0, cy0, cw, ch] = L.cab, fr = pad ? 18 : 10;
  const { ix, iy, iw, ih, rh, sw } = shelfSlots(dev, o.page);
  g += `<rect x="${cx0 + 3}" y="${cy0 + 6}" width="${cw}" height="${ch}" rx="${pad ? 24 : 14}" fill="${INK}" opacity=".18"/><rect x="${cx0}" y="${cy0}" width="${cw}" height="${ch}" rx="${pad ? 24 : 14}" fill="#C98B5A" ${S(pad ? 4 : 3)}/><rect x="${ix}" y="${iy}" width="${iw}" height="${ih}" rx="${pad ? 12 : 8}" fill="#FFF7E8" ${S(pad ? 3 : 2.2)}/>`;
  void fr;
  const ks = pad ? 0.92 : 0.44, plank = pad ? 34 : 18;
  for (let ri = 0; ri < 3; ri++) {
    const u = o.page * 3 + ri, ry = iy + ri * rh, by = ry + rh - plank;
    g += `<rect x="${ix}" y="${by}" width="${iw}" height="${plank}" fill="#E2AA74" ${S(pad ? 3 : 2.2)}/>`;
    const lw = pad ? 118 : 70, lh = pad ? 30 : 18;
    g += `<rect x="${ix + (pad ? 10 : 6)}" y="${ry + (pad ? 10 : 5)}" width="${lw}" height="${lh}" rx="${lh / 2}" fill="#FF8FA3" ${S(pad ? 2.5 : 2)}/><text x="${ix + (pad ? 10 : 6) + lw / 2}" y="${ry + (pad ? 10 : 5) + lh * 0.72}" text-anchor="middle" font-size="${lh * 0.62}" class="h" fill="#FFFFFF" stroke="${INK}" stroke-width="${lh * 0.06}" paint-order="stroke">${UNIT_LABEL[u]}</text>`;
    const firstMissing = [0, 1, 2, 3, 4].find((l) => !o.owned(u, l));
    for (let l = 0; l < 5; l++) {
      const key = BREAD_GRID[u][l], sx = ix + sw * l + sw / 2, own = o.owned(u, l);
      if (own) {
        if (o.shiny(u, l)) g += shinyHalo(sx, by - 46 * ks, 64 * ks, pad);
        if (o.sel === key) g += `<ellipse cx="${sx}" cy="${by - 2}" rx="${sw * 0.42}" ry="${pad ? 12 : 7}" fill="#FFE14D"/>`;
        g += key === o.newKey ? `<g class="newh">${breadAt(sx, by - 1, ks, key)}</g>` : breadAt(sx, by - 1, ks, key);
        if (key === o.newKey) { let d = ''; for (let j = 0; j < 16; j++) { const a = j * Math.PI / 8, rr = j % 2 ? (pad ? 17 : 10) : (pad ? 25 : 14); d += (j ? 'L' : 'M') + r(sx + sw * 0.3 + rr * Math.cos(a)) + ' ' + r(ry + (pad ? 34 : 18) + rr * Math.sin(a)) + ' '; } g += `<g class="badge"><path d="${d}Z" fill="#FFE14D" ${S(pad ? 2.5 : 1.8)}/><text x="${sx + sw * 0.3}" y="${ry + (pad ? 39 : 21)}" text-anchor="middle" font-size="${pad ? 14 : 8}" class="h" fill="#E8573A">NEW</text></g>`; }
        g += `<text x="${sx}" y="${by + plank * 0.72}" text-anchor="middle" font-size="${pad ? 19 : 10}" class="h" fill="${DARK}">${BREADS[key].name}${o.shiny(u, l) ? ' ★' : ''}</text>`;
      } else {
        const next = l === firstMissing;
        if (next) g += breadShadow(sx, by - 1, ks, key);
        else g += `<rect x="${sx - sw * 0.3}" y="${by - rh * 0.56}" width="${sw * 0.6}" height="${rh * 0.5}" rx="${pad ? 14 : 8}" fill="none" stroke="#D9C2A2" stroke-width="${pad ? 3 : 2}" stroke-dasharray="${pad ? '8 6' : '5 4'}"/>`;
        g += `<text x="${sx}" y="${by - rh * (next ? 0.24 : 0.22)}" text-anchor="middle" font-size="${pad ? 40 : 20}" class="h" fill="#C9A27A">?</text><text x="${sx}" y="${by + plank * 0.72}" text-anchor="middle" font-size="${pad ? 19 : 10}" class="h" fill="#B9A58C">???</text>`;
      }
    }
  }
  g += `<path d="M${ix + iw * 0.08} ${iy} L${ix + iw * 0.02} ${iy + ih} M${ix + iw * 0.56} ${iy} L${ix + iw * 0.5} ${iy + ih}" stroke="#FFFFFF" stroke-opacity=".28" stroke-width="${pad ? 10 : 6}"/>`;
  // detail card
  { const [x, y, w, h] = L.card, fk = pad ? 1.45 : 0.9, fy = y + (pad ? 216 : 110);
    g += card(x, y, w, h, pad ? 24 : 14, '#FFFFFF', pad ? 3.5 : 2.5, pad ? 5 : 3);
    const key = o.sel;
    if (key) {
      const [u, l] = (() => { for (let a = 0; a < 6; a++) { const b = BREAD_GRID[a].indexOf(key); if (b >= 0) return [a, b]; } return [0, 0]; })();
      g += `<ellipse cx="${x + w / 2}" cy="${fy}" rx="${w * 0.32}" ry="${pad ? 12 : 7}" fill="#FFE9CC"/>`;
      if (o.shiny(u, l)) g += shinyHalo(x + w / 2, fy - 50 * fk, 66 * fk, pad);
      g += breadAt(x + w / 2, fy, fk, key);
      if (key === o.newKey) g += `<rect x="${x + w / 2 - (pad ? 52 : 34)}" y="${y + (pad ? 18 : 10)}" width="${pad ? 104 : 68}" height="${pad ? 30 : 20}" rx="${pad ? 15 : 10}" fill="#FFE14D" ${S(pad ? 2.5 : 2)}/><text x="${x + w / 2}" y="${y + (pad ? 39 : 24)}" text-anchor="middle" font-size="${pad ? 17 : 11}" class="h" fill="${DARK}">새로 온 친구</text>`;
      g += `<text x="${x + w / 2}" y="${fy + (pad ? 56 : 30)}" text-anchor="middle" font-size="${pad ? 36 : 20}" class="h" fill="${DARK}">${BREADS[key].name}</text>`;
      g += `<text x="${x + w / 2}" y="${fy + (pad ? 92 : 50)}" text-anchor="middle" font-size="${pad ? 18 : 11}" fill="#7A7F8C">${esc(o.gotText(key))}</text>`;
      if (o.shiny(u, l)) g += `<text x="${x + w / 2}" y="${fy + (pad ? 124 : 68)}" text-anchor="middle" font-size="${pad ? 18 : 11}" class="h" fill="#D9930D">10문제 다 맞혀서 반짝반짝!</text>`;
    } else {
      g += `<ellipse cx="${x + w / 2}" cy="${fy}" rx="${w * 0.32}" ry="${pad ? 12 : 7}" fill="#F1E4D0"/>` + breadShadow(x + w / 2, fy, fk, 'sik');
      g += `<text x="${x + w / 2}" y="${fy + (pad ? 56 : 30)}" text-anchor="middle" font-size="${pad ? 24 : 14}" class="h" fill="${DARK}">아직 빈 진열장</text><text x="${x + w / 2}" y="${fy + (pad ? 92 : 50)}" text-anchor="middle" font-size="${pad ? 18 : 11}" fill="#7A7F8C">빵을 구우면 여기에 놓여요</text>`;
    }
  }
  if (L.pento && L.bub) { const [px, py, pw] = L.pento; g += chef(px, py, pw); const [bx, by, bw, bh, bfs] = L.bub; g += bubble(bx, by, bw, bh, bfs, '또 구우러 가자!', pad); }
  return g;
}
