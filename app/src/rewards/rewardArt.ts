// 보상 화면 그리기: 레벨 통과(오븐에서 새 빵 친구), 빵 친구 진열장.
// Ported from design/generators/reward.body.js with the real friend, level and collection filled in.
import * as TO from '../problems/art/toast';
import { card, DARK, esc, glossify, helper, INK, r, S, spark, textW, type Dev } from '../problems/kit';
import { bakeryBg, pill, stripeAwning } from '../problems/opArt';
import { BREADS, BREAD_GRID, breadAt, breadShadow } from './breads';

export const GOLD = `<defs><radialGradient id="gold"><stop offset="0" stop-color="#FFF2A8"/><stop offset=".6" stop-color="#FFE066" stop-opacity=".6"/><stop offset="1" stop-color="#FFE066" stop-opacity="0"/></radialGradient></defs>`;
export const shinyHalo = (x: number, y: number, rr: number, pad: boolean) => `<circle cx="${r(x)}" cy="${r(y)}" r="${r(rr)}" fill="url(#gold)" class="halo"/>` + ([[-0.9, -0.7, 0], [0.85, -0.5, 0.4], [0.7, 0.55, 0.8], [-0.75, 0.4, 1.1]] as const).map(([a, b, dl]) => spark(x + rr * a, y + rr * b, rr * 0.22, dl, 'spk', pad ? 2 : 1.4)).join('');
/** the 셈 빵집 room (grey brick wall, wooden wainscot, checker floor) under the caramel + white striped awning, same as the problem screen */
export const awningBg = (W: number, H: number, _aw: number, pad: boolean) =>
  bakeryBg(W, H, pad, 'r' + W) + stripeAwning(W, pad, 'r' + W);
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
  return pad ? { W: 1180, H: 820, aw: 60, rib: [590, 84, 460, 72, 40], ov: [440, 430, 300, 290], fk: 1.9, pento: [96, 410, 128], bub: [70, 300, 250, 56, 24], next: [872, 300, 260, 250], b1: [64, 712, 330, 80, 32], b2: [786, 712, 330, 80, 32] }
    : { W: 844, H: 390, aw: 34, rib: [422, 42, 300, 44, 24], ov: [342, 236, 160, 148], fk: 0.98, pento: [56, 210, 66], bub: [24, 146, 150, 32, 14], next: [604, 96, 200, 150], b1: [24, 322, 260, 52, 20], b2: [560, 322, 260, 52, 20] };
}
export function drawBakeClear(dev: Dev, o: ClearInfo) { return glossify(drawBakeClear0(dev, o)); }
function drawBakeClear0(dev: Dev, o: ClearInfo) {
  // 단계(.ovn 위 ph-bake / ph-ding / ph-tap / ph-open 클래스, rewards/oven.css)에 따라 보이는 것이 바뀐다:
  // 굽는 중(타이머·김·노릇한 창) → 땡! → 오븐을 눌러 봐(통통·물결) → 문이 열리고 빵 친구가 짠!
  const pad = dev === 'pad', L = clearGeo(dev), W = L.W, H = L.H;
  let g = GOLD + awningBg(W, H, L.aw, pad);
  const [ox, oy, ow, oh] = L.ov, cx = ox + ow / 2, fy = oy, k = ow / 300, sw = pad ? 4 : 3;
  // 빵이 나온 뒤에 보이는 빛줄기
  { const rc = pad ? 330 : 165; let ray = ''; for (let i = 0; i < 12; i++) { const a = i * 30 * Math.PI / 180, b = a + 0.2; ray += `<path d="M${cx} ${fy - 95 * L.fk} L${r(cx + rc * Math.cos(a))} ${r(fy - 95 * L.fk + rc * Math.sin(a))} L${r(cx + rc * Math.cos(b))} ${r(fy - 95 * L.fk + rc * Math.sin(b))} Z" fill="#FFE7A0"/>`; } g += `<g class="ovrv"><g class="rays" opacity=".75">${ray}</g><circle cx="${cx}" cy="${fy - 95 * L.fk}" r="${pad ? 150 : 76}" fill="url(#gold)"/></g>`; }
  g += `<g class="ovrv">${confetti(W, H, pad)}</g>` + `<g class="ovtitle">${ribbon(L.rib, o.title)}</g>`;
  // 김: 굽는 동안 오븐 위로 모락모락
  g += `<g class="ovsteam">` + ([[0.28, 0, 13], [0.5, 0.45, 16], [0.72, 0.9, 12]] as const).map(([p, dl, rr]) => `<g class="ovpf" style="animation-delay: ${dl}s"><circle cx="${r(ox + ow * p)}" cy="${r(oy - 6 * k)}" r="${r(rr * k)}" fill="#FFFFFF" opacity=".92"/><circle cx="${r(ox + ow * p + rr * 0.8 * k)}" cy="${r(oy - 14 * k)}" r="${r(rr * 0.7 * k)}" fill="#FFFFFF" opacity=".85"/></g>`).join('') + `</g>`;
  // 오븐
  g += `<g class="ovbody">`;
  [0.2, 0.8].forEach((p) => { g += `<rect x="${r(ox + ow * p - 20 * k)}" y="${r(oy + oh - 14 * k)}" width="${r(40 * k)}" height="${r(26 * k)}" rx="${r(10 * k)}" fill="#F0849B" ${S(sw * 0.8)}/>`; });
  g += `<rect x="${ox + 4}" y="${oy + 7}" width="${ow}" height="${oh}" rx="${30 * k}" fill="${INK}" opacity=".18"/><rect x="${ox}" y="${oy}" width="${ow}" height="${oh}" rx="${30 * k}" fill="#FFD6DE" ${S(sw)}/>`;
  g += `<rect x="${ox}" y="${oy}" width="${ow}" height="${78 * k}" rx="${30 * k}" fill="#FF8FA3" ${S(sw)}/><rect x="${ox + 2}" y="${oy + 50 * k}" width="${ow - 4}" height="${26 * k}" fill="#FF8FA3"/><path d="M${ox} ${oy + 78 * k} H${ox + ow}" stroke="${INK}" stroke-width="${sw}"/>`;
  g += `<path d="M${r(ox + 24 * k)} ${r(oy + 12 * k)} Q${r(ox + 34 * k)} ${r(oy + 7 * k)} ${r(ox + 52 * k)} ${r(oy + 6 * k)}" stroke="#FFFFFF" stroke-opacity=".6" stroke-width="${r(6 * k)}" stroke-linecap="round" fill="none"/>`;
  { // 왼쪽 손잡이(장식), 오른쪽 타이머(똑딱 돌아감)
    const lx = ox + ow * 0.16, rx2 = ox + ow * 0.84, dy = oy + 39 * k, dr = 15 * k;
    g += `<circle cx="${r(lx)}" cy="${r(dy)}" r="${r(dr)}" fill="#FFFFFF" ${S(pad ? 3 : 2.2)}/><path d="M${r(lx)} ${r(dy)} V${r(dy - 11 * k)}" stroke="${INK}" stroke-width="${pad ? 3.4 : 2.4}" stroke-linecap="round"/>`;
    let ticks = ''; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; ticks += `<circle cx="${r(rx2 + Math.sin(a) * dr * 0.74)}" cy="${r(dy - Math.cos(a) * dr * 0.74)}" r="${r(1.5 * k + 0.4)}" fill="${i ? '#FFB3C1' : '#E8573A'}"/>`; }
    g += `<g class="ovdial"><circle cx="${r(rx2)}" cy="${r(dy)}" r="${r(dr)}" fill="#FFFFFF" ${S(pad ? 3 : 2.2)}/>${ticks}<path class="ovhand" style="transform-origin: ${r(rx2)}px ${r(dy)}px" d="M${r(rx2)} ${r(dy)} V${r(dy - 10 * k)}" stroke="#E8573A" stroke-width="${pad ? 3.4 : 2.4}" stroke-linecap="round"/><circle cx="${r(rx2)}" cy="${r(dy)}" r="${r(2.6 * k + 0.6)}" fill="#E8573A"/></g>`;
    const name = BREADS[o.newKey].name, nw = 150 * k, nh = 44 * k, nfs = Math.min(28 * k, (28 * k * (nw - 16 * k)) / textW(name, 28 * k));
    g += `<rect x="${cx - nw / 2}" y="${oy + 17 * k}" width="${nw}" height="${nh}" rx="${nh * 0.3}" fill="#FFFFFF" ${S(pad ? 3 : 2.2)}/>`
      + `<text class="h nmq" x="${cx}" y="${r(oy + 17 * k + nh / 2 + 28 * k * 0.36)}" text-anchor="middle" font-size="${r(28 * k)}" fill="#C9A27A">? ? ?</text>`
      + `<text class="h nmn" x="${cx}" y="${r(oy + 17 * k + nh / 2 + nfs * 0.36)}" text-anchor="middle" font-size="${r(nfs)}" fill="${DARK}">${esc(name)}</text>`; }
  // 오븐 속(문이 열리면 보임)
  const ix = ox + 34 * k, iy = oy + 100 * k, iw = ow - 68 * k, ih = 120 * k;
  g += `<rect x="${ix}" y="${iy}" width="${iw}" height="${ih}" rx="${14 * k}" fill="#7A3B2A" ${S(pad ? 3.5 : 2.5)}/><ellipse cx="${cx}" cy="${iy + ih * 0.7}" rx="${iw * 0.42}" ry="${ih * 0.4}" fill="#FFB14A" opacity=".85"/><path d="M${ix + 14 * k} ${iy + ih - 22 * k} H${ix + iw - 14 * k}" stroke="#D9D2C7" stroke-width="${6 * k}" stroke-linecap="round"/>`;
  { // 문: 유리창 안이 노릇하게 빛나고 반죽이 부풀어 오름. 열리면 아래로 젖혀짐
    const dx = ix - 12 * k, dy = iy - 12 * k, dw = iw + 24 * k, dh = oy + oh - 22 * k - dy;
    const gx = dx + 16 * k, gy = dy + 34 * k, gw = dw - 32 * k, gh = dh - 52 * k;
    g += `<g class="ovdoor"><rect x="${r(dx)}" y="${r(dy)}" width="${r(dw)}" height="${r(dh)}" rx="${r(18 * k)}" fill="#FFFFFF" ${S(pad ? 3.5 : 2.5)}/>`
      + `<g class="ovhandle"><rect x="${r(cx - 52 * k)}" y="${r(dy + 10 * k)}" width="${r(104 * k)}" height="${r(14 * k)}" rx="${r(7 * k)}" fill="#B9C3CE" ${S(pad ? 2.5 : 2)}/><rect class="ovhs" x="${r(cx - 44 * k)}" y="${r(dy + 12 * k)}" width="${r(30 * k)}" height="${r(5 * k)}" rx="${r(2.5 * k)}" fill="#FFFFFF"/></g>`
      + `<rect x="${r(gx)}" y="${r(gy)}" width="${r(gw)}" height="${r(gh)}" rx="${r(12 * k)}" fill="#8A4A2E" ${S(pad ? 3 : 2.2)}/>`
      + `<ellipse class="ovglow" cx="${r(cx)}" cy="${r(gy + gh * 0.62)}" rx="${r(gw * 0.42)}" ry="${r(gh * 0.34)}" fill="#FFB14A"/>`
      + `<path class="ovdough" d="M${r(cx - gw * 0.26)} ${r(gy + gh - 10 * k)} Q${r(cx - gw * 0.26)} ${r(gy + gh * 0.36)} ${r(cx)} ${r(gy + gh * 0.36)} Q${r(cx + gw * 0.26)} ${r(gy + gh * 0.36)} ${r(cx + gw * 0.26)} ${r(gy + gh - 10 * k)} Z" fill="#D9803A" opacity=".8"/>`
      + `<path d="M${r(gx + 8 * k)} ${r(gy + gh - 10 * k)} H${r(gx + gw - 8 * k)}" stroke="#D9D2C7" stroke-opacity=".7" stroke-width="${r(5 * k)}" stroke-linecap="round"/>`
      + `<path d="M${r(gx + gw * 0.14)} ${r(gy + gh * 0.3)} L${r(gx + gw * 0.28)} ${r(gy + 8 * k)} M${r(gx + gw * 0.12)} ${r(gy + gh * 0.52)} L${r(gx + gw * 0.36)} ${r(gy + 10 * k)}" stroke="#FFFFFF" stroke-opacity=".3" stroke-width="${r(6 * k)}" stroke-linecap="round"/></g>`;
    // 눌러 봐: 문 가운데 물결
    g += `<g class="ovhint">` + [0, 0.7].map((dl) => `<circle class="ovring" style="animation-delay: ${dl}s; transform-origin: ${r(cx)}px ${r(gy + gh * 0.5)}px" cx="${r(cx)}" cy="${r(gy + gh * 0.5)}" r="${r(40 * k)}" fill="none" stroke="#FFFFFF" stroke-width="${r(8 * k)}"/>`).join('')
      // 톡 누르는 손
      + `<g transform="translate(${r(cx + 26 * k)} ${r(gy + gh * 0.5 + 62 * k)}) rotate(-24)"><g class="ovhand2"><rect x="${r(-11 * k)}" y="${r(-60 * k)}" width="${r(22 * k)}" height="${r(58 * k)}" rx="${r(11 * k)}" fill="#FFFFFF" ${S(pad ? 3 : 2)}/><rect x="${r(-14 * k)}" y="${r(-14 * k)}" width="${r(56 * k)}" height="${r(48 * k)}" rx="${r(20 * k)}" fill="#FFFFFF" ${S(pad ? 3 : 2)}/><path d="M${r(-12 * k)} ${r(-2 * k)} Q${r(-26 * k)} ${r(6 * k)} ${r(-14 * k)} ${r(20 * k)}" fill="#FFFFFF" ${S(pad ? 3 : 2)}/><path d="M${r(10 * k)} ${r(-12 * k)} V${r(-2 * k)} M${r(26 * k)} ${r(-10 * k)} V${r(0 * k)}" stroke="#EADCC8" stroke-width="${r(3 * k)}" stroke-linecap="round"/><ellipse cx="0" cy="${r(-50 * k)}" rx="${r(6 * k)}" ry="${r(5 * k)}" fill="#FFD6DE"/></g></g>` + `</g>`;
    // 문이 열릴 때 터지는 김
    g += `<g class="ovburst">` + Array.from({ length: 7 }, (_, i) => { const a = Math.PI * (1.05 + i * 0.15), d = 80 * k; return `<circle class="ovbp" style="--bx: ${r(Math.cos(a) * d)}px; --by: ${r(Math.sin(a) * d)}px; animation-delay: ${(i % 3) * 0.05}s" cx="${r(cx)}" cy="${r(iy + ih * 0.3)}" r="${r((18 + (i % 3) * 5) * k)}" fill="#FFFFFF"/>`; }).join('') + `</g>`;
  }
  g += `</g>`;
  // 땡!
  { const tx = ox + ow * 0.84, ty = oy - (pad ? 30 : 16), fs = pad ? 64 : 32;
    g += `<g class="ovding"><path d="M${r(tx - 22 * k)} ${r(oy + 10 * k)} l${r(-14 * k)} ${r(-16 * k)} M${r(tx + 22 * k)} ${r(oy + 10 * k)} l${r(14 * k)} ${r(-16 * k)}" stroke="#FF8A3D" stroke-width="${pad ? 6 : 3.5}" stroke-linecap="round"/>`
      + `<text x="${r(tx + 30 * k)}" y="${r(ty)}" text-anchor="middle" font-size="${fs}" class="h" fill="#FF6B3D" stroke="#FFFFFF" stroke-width="${pad ? 7 : 4}" paint-order="stroke" transform="rotate(8 ${r(tx + 30 * k)} ${r(ty)})">땡!</text></g>`; }
  // 새 빵 친구: 오븐 속에서 튀어나와 오븐 위에 앉음
  g += `<g class="ovrv">${o.shiny ? shinyHalo(cx, fy - 46 * L.fk, 70 * L.fk, pad) : ''}</g>`;
  g += `<g class="ovbread" style="--rise: ${r(oh * 0.5)}px"><g class="ovhop">${breadAt(cx, fy - 2, L.fk, o.newKey)}</g></g>`;
  g += `<g class="ovrv">` + ([[-1.15, -1.1, 0], [1.2, -0.55, 0.3], [-1.3, -0.35, 0.6], [0.95, -1.5, 0.9]] as const).map(([a, b, dl]) => spark(cx + 80 * L.fk * a, fy + 70 * L.fk * b, pad ? 16 : 9, dl, 'spk', pad ? 2 : 1.4)).join('')
    + `<g class="ovzz"><text x="${cx + 96 * L.fk}" y="${fy - 98 * L.fk}" font-size="${pad ? 56 : 28}" class="h" fill="#FF8A3D" stroke="#FFFFFF" stroke-width="${pad ? 6 : 4}" paint-order="stroke">${o.shiny ? '반짝!' : '짠!'}</text></g></g>`;
  { const [px, py, pw] = L.pento; g += `<g class="ovchef">${chef(px, py, pw)}</g>`; const [bx, by, bw, bh, bfs] = L.bub;
    g += `<g class="bq bq1">${bubble(bx, by, bw, bh, bfs, '어떤 친구가 나올까?', pad, 'down')}</g><g class="bq bq2">${bubble(bx, by, bw, bh, bfs, '오븐을 눌러 봐!', pad, 'down')}</g><g class="bq bq3">${bubble(bx, by, bw, bh, bfs, o.say, pad, 'down')}</g>`; }
  // next friend preview
  { const [nx, ny, nw, nh] = L.next; g += `<g class="ovnext">` + card(nx, ny, nw, nh, pad ? 24 : 14, '#FFFFFF', pad ? 3.5 : 2.5, pad ? 5 : 3);
    const head = o.nextKey ? '다음엔 누가 나올까?' : '빵 친구를 다 모았어요!';
    g += `<text x="${nx + nw / 2}" y="${ny + (pad ? 40 : 22)}" text-anchor="middle" font-size="${pad ? 24 : 14}" class="h" fill="${DARK}">${head}</text>`;
    g += `<ellipse cx="${nx + nw / 2}" cy="${ny + nh * 0.72}" rx="${nw * 0.3}" ry="${pad ? 10 : 6}" fill="#F1E4D0"/>`;
    if (o.nextKey) g += breadShadow(nx + nw / 2, ny + nh * 0.72, pad ? 1.05 : 0.58, o.nextKey) + `<g class="qm"><text x="${nx + nw / 2}" y="${ny + nh * 0.6}" text-anchor="middle" font-size="${pad ? 54 : 30}" class="h" fill="#C9A27A">?</text></g>`;
    else g += shinyHalo(nx + nw / 2, ny + nh * 0.52, nh * 0.22, pad) + breadAt(nx + nw / 2, ny + nh * 0.72, pad ? 0.9 : 0.5, 'sik');
    const tfs = Math.min(pad ? 19 : 11, ((pad ? 19 : 11) * (nw - 20)) / textW(o.nextText, pad ? 19 : 11));
    g += `<text x="${nx + nw / 2}" y="${ny + nh - (pad ? 18 : 10)}" text-anchor="middle" font-size="${r(tfs)}" fill="#7A7F8C">${esc(o.nextText)}</text></g>`; }
  return g;
}

// ------------------------------------------------------------------ shelf
export const UNIT_LABEL = ['① 수 세기', '② 순서', '③ 더하기 빼기', '④ 모으기 가르기', '⑤ 10 만들기', '⑥ 10 넘는 셈'];
export type ShelfInfo = {
  owned: (u: number, l: number) => boolean;
  shiny: (u: number, l: number) => boolean;
  newKey: string | null;
  sel: string | null;
  count: number;
  gotText: (key: string) => string;  // "덧셈 레벨 2에서 구웠어요"
};
export function shelfGeo(dev: Dev) {
  const pad = dev === 'pad';
  return pad ? { W: 1180, H: 820, aw: 60, back: [28, 74, 60], sign: [104, 72, 290, 64, 30], chip: [896, 80, 250, 56], cab: [36, 156, 836, 632], card: [896, 156, 250, 458], pento: [904, 628, 74], bub: [994, 640, 152, 48, 19], go: [896, 712, 250, 76, 28] }
    : { W: 844, H: 390, aw: 34, back: [14, 40, 40], sign: [62, 36, 196, 44, 20], chip: [604, 42, 226, 40], cab: [14, 92, 552, 290], card: [578, 92, 252, 214], pento: null, bub: null, go: [578, 318, 252, 56, 20] };
}
/** one cabinet with all 30 friends.
 *  pad: 6 shelves, the unit tag in a column on the left.
 *  phone: two columns of 3 shelves (①②③ | ④⑤⑥), the unit tag above each shelf. */
export function shelfSlots(dev: Dev) {
  const pad = dev === 'pad', L = shelfGeo(dev), [cx0, cy0, cw, ch] = L.cab, fr = pad ? 18 : 10, ix = cx0 + fr, iy = cy0 + fr + (pad ? 10 : 4), iw = cw - fr * 2, ih = ch - fr * 2 - (pad ? 10 : 4);
  const cols = pad ? 1 : 2, per = 6 / cols, post = pad ? 0 : 10, colW = (iw - post * (cols - 1)) / cols, rh = ih / per, tagW = pad ? 128 : 0, sw = (colW - tagW) / 5;
  const rows: { u: number; x: number; y: number; w: number; h: number; sx0: number }[] = [];
  const out: { u: number; l: number; x: number; y: number; w: number; h: number }[] = [];
  for (let u = 0; u < 6; u++) {
    const c = Math.floor(u / per), ri = u % per, x = ix + c * (colW + post), y = iy + ri * rh, sx0 = x + tagW;
    rows.push({ u, x, y, w: colW, h: rh, sx0 });
    const top = pad ? 4 : 22;
    for (let l = 0; l < 5; l++) out.push({ u, l, x: sx0 + sw * l, y: y + top, w: sw, h: rh - top });
  }
  return { out, rows, ix, iy, iw, ih, rh, sw, colW, post, tagW };
}
export function drawShelf(dev: Dev, o: ShelfInfo) { return glossify(drawShelf0(dev, o)); }
function drawShelf0(dev: Dev, o: ShelfInfo) {
  const pad = dev === 'pad', L = shelfGeo(dev), W = L.W, H = L.H;
  let g = GOLD + awningBg(W, H, L.aw, pad);
  g += sign(L.sign[0], L.sign[1], L.sign[2], L.sign[3], L.sign[4], '빵 친구 진열장');
  { const [x, y, w, h] = L.chip; g += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="#FFFFFF" ${S(pad ? 3 : 2.4)}/><g transform="translate(${x + h * 0.55} ${y + h * 0.86}) scale(${h / 150})">${TO.slice(0, 0, 1)}</g><text x="${x + h * 1.2}" y="${y + h * 0.66}" font-size="${h * 0.42}" class="h" fill="${DARK}"><tspan fill="#E8573A">${o.count}</tspan> / 30 모았어요</text>`; }
  const [cx0, cy0, cw, ch] = L.cab;
  const { rows, ix, iy, iw, ih, rh, sw, colW, post } = shelfSlots(dev);
  g += `<rect x="${cx0 + 3}" y="${cy0 + 6}" width="${cw}" height="${ch}" rx="${pad ? 24 : 14}" fill="${INK}" opacity=".18"/><rect x="${cx0}" y="${cy0}" width="${cw}" height="${ch}" rx="${pad ? 24 : 14}" fill="#C98B5A" ${S(pad ? 4 : 3)}/><rect x="${ix}" y="${iy}" width="${iw}" height="${ih}" rx="${pad ? 12 : 8}" fill="#FFF7E8" ${S(pad ? 3 : 2.2)}/>`;
  const ks = pad ? 0.7 : 0.42, plank = pad ? 24 : 18, avail = rh - plank, nfs = pad ? 16 : 10;
  for (const row of rows) {
    const { u, x, y: ry, w: rw, sx0 } = row, by = ry + rh - plank;
    g += `<rect x="${x}" y="${by}" width="${rw}" height="${plank}" fill="#E2AA74" ${S(pad ? 3 : 2.2)}/>`;
    const lab = UNIT_LABEL[u];
    if (pad) {
      // unit tag standing on the shelf, left column: big number over the name
      const tw = 110, th = 60, tx = x + 9, ty = ry + (avail - th) / 2 + 2, name = lab.slice(2), fs = Math.min(17, (17 * (tw - 14)) / textW(name, 17));
      g += `<rect x="${tx}" y="${ty}" width="${tw}" height="${th}" rx="16" fill="#FF8FA3" ${S(2.5)}/><text x="${tx + tw / 2}" y="${ty + 25}" text-anchor="middle" font-size="22" class="h" fill="#FFFFFF" stroke="${INK}" stroke-width="1.6" paint-order="stroke">${lab[0]}</text><text x="${tx + tw / 2}" y="${ty + 49}" text-anchor="middle" font-size="${r(fs)}" class="h" fill="#FFFFFF" stroke="${INK}" stroke-width="${r(fs * 0.09)}" paint-order="stroke">${name}</text>`;
    } else {
      const lh = 16, lw = Math.max(64, r(textW(lab, lh * 0.62) + lh));
      g += `<rect x="${x + 6}" y="${ry + 4}" width="${lw}" height="${lh}" rx="${lh / 2}" fill="#FF8FA3" ${S(1.8)}/><text x="${x + 6 + lw / 2}" y="${ry + 4 + lh * 0.72}" text-anchor="middle" font-size="${lh * 0.62}" class="h" fill="#FFFFFF" stroke="${INK}" stroke-width="${lh * 0.06}" paint-order="stroke">${lab}</text>`;
    }
    const firstMissing = [0, 1, 2, 3, 4].find((l) => !o.owned(u, l));
    for (let l = 0; l < 5; l++) {
      const key = BREAD_GRID[u][l], sx = sx0 + sw * l + sw / 2, own = o.owned(u, l);
      const label = own ? BREADS[key].name + (o.shiny(u, l) ? ' ★' : '') : '???', lfs = r(Math.min(nfs, (nfs * (sw - (pad ? 10 : 4))) / textW(label, nfs)));
      if (own) {
        if (o.shiny(u, l)) g += shinyHalo(sx, by - 46 * ks, 64 * ks, pad);
        if (o.sel === key) g += `<ellipse cx="${sx}" cy="${by - 2}" rx="${sw * 0.42}" ry="${pad ? 9 : 6}" fill="#FFE14D"/>`;
        g += key === o.newKey ? `<g class="newh">${breadAt(sx, by - 1, ks, key)}</g>` : breadAt(sx, by - 1, ks, key);
        if (key === o.newKey) { const bx = sx + sw * 0.3, bc = ry + (pad ? 16 : 30), ro = pad ? 19 : 13, ri2 = pad ? 13 : 9; let d = ''; for (let j = 0; j < 16; j++) { const a = j * Math.PI / 8, rr = j % 2 ? ri2 : ro; d += (j ? 'L' : 'M') + r(bx + rr * Math.cos(a)) + ' ' + r(bc + rr * Math.sin(a)) + ' '; } g += `<g class="badge"><path d="${d}Z" fill="#FFE14D" ${S(pad ? 2.2 : 1.6)}/><text x="${bx}" y="${bc + (pad ? 4 : 3)}" text-anchor="middle" font-size="${pad ? 11 : 8}" class="h" fill="#E8573A">NEW</text></g>`; }
        g += `<text x="${sx}" y="${by + plank * 0.74}" text-anchor="middle" font-size="${lfs}" class="h" fill="${DARK}">${label}</text>`;
      } else {
        const next = l === firstMissing, bw = Math.min(sw * 0.62, pad ? 80 : 36);
        if (next) g += breadShadow(sx, by - 1, ks, key);
        else g += `<rect x="${r(sx - bw / 2)}" y="${r(by - avail * 0.84)}" width="${r(bw)}" height="${r(avail * 0.76)}" rx="${pad ? 12 : 7}" fill="none" stroke="#D9C2A2" stroke-width="${pad ? 2.6 : 1.8}" stroke-dasharray="${pad ? '7 5' : '5 4'}"/>`;
        g += `<text x="${sx}" y="${r(by - avail * 0.32)}" text-anchor="middle" font-size="${pad ? 30 : 20}" class="h" fill="#C9A27A">?</text><text x="${sx}" y="${by + plank * 0.74}" text-anchor="middle" font-size="${lfs}" class="h" fill="#B9A58C">???</text>`;
      }
    }
  }
  // phone: a wooden post between the two columns
  if (post) g += `<rect x="${ix + colW}" y="${iy}" width="${post}" height="${ih}" fill="#C98B5A" ${S(2.2)}/>`;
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
