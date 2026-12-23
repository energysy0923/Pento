// 퍼즐 탑 보상: 레벨 하나를 깨면 큰 그림 퍼즐 조각이 한 칸 채워져요.
// 그림은 5칸 × 6줄 = 30조각. 줄 = 단원(패턴…시간 알기), 칸 = 레벨 1~5.
import { card, esc, helper, INK, r, S, spark, textW, type Dev , glossify } from '../problems/kit';
import { thinkBg } from '../problems/thinkArt';
import { bubble, confetti, GOLD, ribbon, shinyHalo } from './rewardArt';

export const COLS = 5, ROWS = 6;
const LILAC = '#8E7CF0';

// ------------------------------------------------------------------ jigsaw pieces
// knob direction of each inner edge, fixed so the picture always cuts the same way
const hKnob = (row: number, c: number) => ((row * 7 + c * 3) % 2 ? 1 : -1);      // edge above `row`: +1 sticks down
const vKnob = (row: number, c: number) => ((row * 5 + c * 11 + 1) % 2 ? 1 : -1);  // edge left of `c`: +1 sticks right
/** one edge, walked clockwise: 0 flat, 1 knob out, -1 knob in */
function edge(x1: number, y1: number, x2: number, y2: number, s: number, k: number) {
  if (!k) return `L${r(x2)} ${r(y2)} `;
  const at = (t: number) => `${r(x1 + (x2 - x1) * t)} ${r(y1 + (y2 - y1) * t)}`, rad = r(s * 0.17);
  return `L${at(0.35)} A${rad} ${rad} 0 1 ${k > 0 ? 1 : 0} ${at(0.65)} L${r(x2)} ${r(y2)} `;
}
/** outline of the piece in `row`, column `c`, on a board at ox,oy with piece size s */
export function piecePath(row: number, c: number, ox: number, oy: number, s: number) {
  const x = ox + c * s, y = oy + row * s;
  const top = row === 0 ? 0 : -hKnob(row, c);
  const right = c === COLS - 1 ? 0 : vKnob(row, c + 1);
  const bottom = row === ROWS - 1 ? 0 : hKnob(row + 1, c);
  const left = c === 0 ? 0 : -vKnob(row, c);
  return `M${r(x)} ${r(y)} ` + edge(x, y, x + s, y, s, top) + edge(x + s, y, x + s, y + s, s, right) + edge(x + s, y + s, x, y + s, s, bottom) + edge(x, y + s, x, y, s, left) + 'Z';
}

// ------------------------------------------------------------------ the picture
// drawn in a 500 × 600 box (100 per piece): 퍼즐 탑이 서 있는 무지개 언덕
const face = (x: number, y: number, k: number) => `<circle cx="${x - 7 * k}" cy="${y}" r="${3.2 * k}" fill="${INK}"/><circle cx="${x + 7 * k}" cy="${y}" r="${3.2 * k}" fill="${INK}"/><circle cx="${x - 6 * k}" cy="${y - 1.2 * k}" r="${1.1 * k}" fill="#fff"/><circle cx="${x + 8 * k}" cy="${y - 1.2 * k}" r="${1.1 * k}" fill="#fff"/><path d="M${x - 4 * k} ${y + 5 * k} Q${x} ${y + 9 * k} ${x + 4 * k} ${y + 5 * k}" fill="none" stroke="${INK}" stroke-width="${2.2 * k}" stroke-linecap="round"/><ellipse cx="${x - 13 * k}" cy="${y + 6 * k}" rx="${3.6 * k}" ry="${2.2 * k}" fill="#FF8FA3" opacity=".85"/><ellipse cx="${x + 13 * k}" cy="${y + 6 * k}" rx="${3.6 * k}" ry="${2.2 * k}" fill="#FF8FA3" opacity=".85"/>`;
const PZ = 'M0 0 H38 A12 12 0 1 1 62 0 H100 V38 A12 12 0 1 1 100 62 V100 H0 Z';
const cloud = (x: number, y: number, k: number) => `<path d="M${x - 40 * k} ${y} a${18 * k} ${18 * k} 0 0 1 ${22 * k} ${-20 * k} a${24 * k} ${24 * k} 0 0 1 ${42 * k} ${-6 * k} a${18 * k} ${18 * k} 0 0 1 ${20 * k} ${26 * k} Z" fill="#FFFFFF" ${S(3)}/>`;
const flower = (x: number, y: number, c: string) => `<path d="M${x} ${y} V${y - 22}" stroke="#4E9A2E" stroke-width="3"/>` + [0, 72, 144, 216, 288].map((a) => `<circle cx="${r(x + 7 * Math.cos(a * Math.PI / 180))}" cy="${r(y - 26 + 7 * Math.sin(a * Math.PI / 180))}" r="6" fill="${c}" ${S(2)}/>`).join('') + `<circle cx="${x}" cy="${y - 26}" r="4.5" fill="#FFE14D" ${S(2)}/>`;
const piece = (x: number, y: number, k: number, fill: string, rot = 0) => `<path transform="translate(${x} ${y}) rotate(${rot} ${50 * k} ${50 * k}) scale(${k})" d="${PZ}" fill="${fill}" ${S(3 / k)}/>`;

export function picture() {
  let g = `<defs><linearGradient id="pzsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9FD8FF"/><stop offset="1" stop-color="#E4F5FF"/></linearGradient></defs>`;
  g += `<rect width="500" height="600" fill="url(#pzsky)"/>`;
  // sun with a face
  { let ray = ''; for (let i = 0; i < 12; i++) { const a = i * 30 * Math.PI / 180; ray += `<path d="M${r(90 + 52 * Math.cos(a))} ${r(92 + 52 * Math.sin(a))} L${r(90 + 70 * Math.cos(a))} ${r(92 + 70 * Math.sin(a))}" stroke="#FFB800" stroke-width="7" stroke-linecap="round"/>`; }
    g += ray + `<circle cx="90" cy="92" r="44" fill="#FFD84A" ${S(3.5)}/>` + face(90, 92, 1.4); }
  g += cloud(380, 80, 1.3) + cloud(250, 170, 0.9) + cloud(450, 230, 0.8);
  // rainbow behind the tower
  ['#FF8A6B', '#FFC845', '#A6D84A', '#5BC0EB', '#B79CF0'].forEach((c, i) => { const rr = 210 - i * 20; g += `<path d="M${250 - rr} 420 A${rr} ${rr} 0 0 1 ${250 + rr} 420" fill="none" stroke="${c}" stroke-width="20"/>`; });
  g += `<path d="M30 420 A220 220 0 0 1 470 420 M130 420 A120 120 0 0 1 370 420" fill="none" stroke="${INK}" stroke-width="2.5"/>`;
  // far hills
  g += `<path d="M0 400 Q90 330 190 392 Q300 340 400 386 Q460 360 500 372 V600 H0 Z" fill="#B9E37A" ${S(3)}/>`;
  // the puzzle tower: 3-2-1 pieces
  { const k = 0.7, s = 70, bx = 145, by = 400;
    const cols = ['#B79CF0', '#FFC845', '#FF8FA3', '#5BC0EB', '#A6D84A', '#FF9A2E'];
    [[0, 0], [1, 0], [2, 0], [0.5, 1], [1.5, 1], [1, 2]].forEach(([cx, ry], i) => { g += piece(bx + cx * s, by - ry * s, k, cols[i]); });
    g += `<path d="M228 470 V440 A22 22 0 0 1 272 440 V470 Z" fill="#7A3B2A" ${S(3)}/><circle cx="264" cy="456" r="3" fill="#FFE14D"/>`;
    g += `<path d="M250 260 V214" stroke="${INK}" stroke-width="3.5"/><path d="M250 214 L286 226 L250 238 Z" fill="#E8573A" ${S(3)}/>`;
    g += face(250, 300, 1); }
  // front hill, path and flowers
  g += `<path d="M0 470 Q120 440 250 470 Q380 440 500 466 V600 H0 Z" fill="#7CC34A" ${S(3)}/>`;
  g += `<path d="M232 470 Q190 520 236 556 Q270 584 240 600 H290 Q318 580 284 552 Q246 520 268 470 Z" fill="#F4E3C3" ${S(3)}/>`;
  [[50, 540, '#FF8FA3'], [110, 580, '#FFFFFF'], [150, 520, '#B79CF0'], [360, 530, '#FFC845'], [420, 580, '#FF8FA3'], [460, 520, '#5BC0EB']].forEach(([x, y, c]) => { g += flower(x as number, y as number, c as string); });
  // a little puzzle-piece friend waving on the hill
  g += piece(372, 420, 0.42, '#FFC845', -12) + face(394, 444, 0.7);
  // butterflies
  [[160, 300, '#FF8FA3'], [420, 330, '#B79CF0']].forEach(([x, y, c]) => { g += `<path d="M${x} ${y} q-14 -14 -18 2 q4 12 18 -2 q14 -14 18 2 q-4 12 -18 -2" fill="${c}" ${S(2.4)}/>`; });
  return g;
}

// ------------------------------------------------------------------ level clear screen
export type PuzzleInfo = {
  title: string;          // "패턴 레벨 2 통과!"
  row: number; col: number;
  owned: (row: number, col: number) => boolean;
  shiny: (row: number, col: number) => boolean;
  newShiny: boolean;
  say: string;
  count: number;
  next: { row: number; col: number; text: string } | null;
};
export function puzzleGeo(dev: Dev) {
  const pad = dev === 'pad';
  return pad ? { W: 1180, H: 820, gar: 60, rib: [590, 84, 460, 72, 40], board: [390, 206, 80], pento: [84, 420, 128], bub: [60, 334, 270, 56, 24], chip: [872, 210, 260, 56], next: [872, 290, 260, 260], b1: [64, 722, 330, 76, 32], b0: [425, 722, 330, 76, 32], b2: [786, 722, 330, 76, 32] }
    : { W: 844, H: 390, gar: 34, rib: [422, 42, 300, 44, 24], board: [332, 98, 36], pento: [56, 210, 66], bub: [24, 160, 150, 32, 14], chip: [604, 96, 200, 34], next: [604, 140, 200, 150], b1: [24, 326, 252, 50, 20], b0: [296, 326, 252, 50, 20], b2: [568, 326, 252, 50, 20] };
}
const friend = (x: number, y: number, w: number) => helper(w > 80, x, y, w, '', -1e9, false, 0).replace(/<g class="bubw">[\s\S]*$/, '');

export function drawPuzzleClear(dev: Dev, o: PuzzleInfo) { return glossify(drawPuzzleClear0(dev, o)); }
function drawPuzzleClear0(dev: Dev, o: PuzzleInfo) {
  const pad = dev === 'pad', L = puzzleGeo(dev), W = L.W, H = L.H;
  const [ox, oy, s] = L.board, bw = s * COLS, bh = s * ROWS, fr = pad ? 16 : 8;
  let g = GOLD + thinkBg(dev, W, H, L.gar);
  // glow behind the board
  { const cx = ox + bw / 2, cy = oy + bh / 2, rc = pad ? 420 : 210; let ray = ''; for (let i = 0; i < 12; i++) { const a = i * 30 * Math.PI / 180, b = a + 0.2; ray += `<path d="M${cx} ${cy} L${r(cx + rc * Math.cos(a))} ${r(cy + rc * Math.sin(a))} L${r(cx + rc * Math.cos(b))} ${r(cy + rc * Math.sin(b))} Z" fill="#FFF3B0"/>`; } g += `<g class="rays" opacity=".7">${ray}</g>`; }
  g += confetti(W, H, pad) + ribbon(L.rib, o.title, LILAC, '#6A58D8');
  // board frame
  g += card(ox - fr, oy - fr, bw + fr * 2, bh + fr * 2, pad ? 22 : 12, '#FFFFFF', pad ? 4 : 3, pad ? 6 : 3);
  g += `<rect x="${ox}" y="${oy}" width="${bw}" height="${bh}" fill="#EEE8FF"/>`;
  // pieces already found
  const own: string[] = [];
  for (let row = 0; row < ROWS; row++) for (let c = 0; c < COLS; c++) if (o.owned(row, c) && !(row === o.row && c === o.col)) own.push(piecePath(row, c, ox, oy, s));
  const pic = `<g transform="translate(${ox} ${oy}) scale(${s / 100})">${picture()}</g>`;
  if (own.length) g += `<clipPath id="pzown${dev}">${own.map((d) => `<path d="${d}"/>`).join('')}</clipPath><g clip-path="url(#pzown${dev})">${pic}</g>`;
  // every piece outline: found = ink, still hidden = dashed lilac
  for (let row = 0; row < ROWS; row++) for (let c = 0; c < COLS; c++) {
    if (row === o.row && c === o.col) continue;
    const d = piecePath(row, c, ox, oy, s);
    if (o.owned(row, c)) g += `<path d="${d}" fill="none" stroke="#FFFFFF" stroke-width="${pad ? 3 : 2}" stroke-opacity=".9"/>`;
    else g += `<path d="${d}" fill="none" stroke="#C9BCF5" stroke-width="${pad ? 2 : 1.4}" stroke-dasharray="${pad ? '6 5' : '4 3'}"/>`;
  }
  // shiny stars on pieces found with every answer right the first time
  for (let row = 0; row < ROWS; row++) for (let c = 0; c < COLS; c++) if (o.owned(row, c) && o.shiny(row, c) && !(row === o.row && c === o.col))
    g += `<text x="${ox + c * s + s * 0.82}" y="${oy + row * s + s * 0.3}" text-anchor="middle" font-size="${s * 0.26}" fill="#FFC845" stroke="#FFFFFF" stroke-width="${pad ? 2.4 : 1.6}" paint-order="stroke">★</text>`;
  // the next piece to find
  if (o.next) { const { row, col } = o.next; g += `<g class="qm"><text x="${ox + col * s + s / 2}" y="${oy + row * s + s * 0.66}" text-anchor="middle" font-size="${s * 0.5}" class="h" fill="#B3A3F0">?</text></g>`; }
  // the new piece drops into its place
  { const d = piecePath(o.row, o.col, ox, oy, s), cx = ox + o.col * s + s / 2, cy = oy + o.row * s + s / 2;
    let np = '';
    if (o.newShiny) np += shinyHalo(cx, cy, s * 0.95, pad);
    np += `<clipPath id="pznew${dev}"><path d="${d}"/></clipPath><g clip-path="url(#pznew${dev})">${pic}</g><path d="${d}" fill="none" stroke="${o.shiny(o.row, o.col) ? '#FFB800' : '#FFFFFF'}" stroke-width="${pad ? 5 : 3.2}"/>`;
    if (o.shiny(o.row, o.col)) np += `<text x="${ox + o.col * s + s * 0.82}" y="${oy + o.row * s + s * 0.3}" text-anchor="middle" font-size="${s * 0.26}" fill="#FFC845" stroke="#FFFFFF" stroke-width="${pad ? 2.4 : 1.6}" paint-order="stroke">★</text>`;
    g += `<g class="newp">${np}</g>`;
    ([[-0.9, -0.8, 0.7], [0.95, -0.6, 0.9], [-0.8, 0.85, 1.1], [0.9, 0.9, 1.3]] as const).forEach(([a, b, dl]) => { g += spark(cx + s * a, cy + s * b, pad ? 14 : 8, dl, 'spk', pad ? 2 : 1.4); });
    g += `<g class="zzan"><text x="${cx + s * 0.7}" y="${cy - s * 0.75}" font-size="${pad ? 48 : 24}" class="h" fill="#9A63F2" stroke="#FFFFFF" stroke-width="${pad ? 6 : 4}" paint-order="stroke">${o.newShiny ? '반짝!' : '쏙!'}</text></g>`; }
  // the child's friend cheering
  { const [px, py, pw] = L.pento; g += `<g class="cheer2">${friend(px, py, pw)}</g>`; const [bx, by, bw2, bh2, bfs] = L.bub; g += bubble(bx, by, bw2, bh2, bfs, o.say, pad, 'down'); }
  // how many pieces so far
  { const [x, y, w, h] = L.chip; g += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="#FFFFFF" ${S(pad ? 3 : 2.4)}/><path transform="translate(${x + h * 0.3} ${y + h * 0.24}) scale(${h * 0.0052})" d="${PZ}" fill="#FFC845" ${S(3 / (h * 0.0052))}/><text x="${x + w / 2 + h * 0.4}" y="${y + h * 0.66}" text-anchor="middle" font-size="${h * 0.42}" class="h" fill="${INK}"><tspan fill="${LILAC}">${o.count}</tspan> / 30 조각</text>`; }
  // next piece preview
  { const [nx, ny, nw, nh] = L.next; g += card(nx, ny, nw, nh, pad ? 24 : 14, '#FFFFFF', pad ? 3.5 : 2.5, pad ? 5 : 3);
    const head = o.next ? '다음 조각은 어디일까?' : o.count >= 30 ? '그림을 다 맞췄어요!' : '열린 조각을 다 모았어요!';
    const hfs = Math.min(pad ? 24 : 14, ((pad ? 24 : 14) * (nw - 24)) / textW(head, pad ? 24 : 14));
    g += `<text x="${nx + nw / 2}" y="${ny + (pad ? 40 : 22)}" text-anchor="middle" font-size="${r(hfs)}" class="h" fill="${INK}">${head}</text>`;
    const ps = pad ? 96 : 56, px = nx + nw / 2 - ps / 2, py = ny + nh * 0.5 - ps / 2 + (pad ? 2 : 0);
    if (o.next) g += `<path transform="translate(${px} ${py}) scale(${ps / 100})" d="${PZ}" fill="#EEE8FF" stroke="#B3A3F0" stroke-width="${(pad ? 3 : 2.4) * 100 / ps}" stroke-dasharray="${pad ? '8 6' : '6 5'}"/><g class="qm"><text x="${nx + nw / 2}" y="${py + ps * 0.74}" text-anchor="middle" font-size="${ps * 0.55}" class="h" fill="#B3A3F0">?</text></g>`;
    else g += shinyHalo(nx + nw / 2, py + ps / 2, ps * 0.7, pad) + `<path transform="translate(${px} ${py}) scale(${ps / 100})" d="${PZ}" fill="#FFC845" ${S(3.5 * 100 / ps)}/>`;
    const txt = o.next ? o.next.text : o.count >= 30 ? '최고야! 정말 대단해!' : '새 단원이 열리면 또 만나요';
    const tfs = Math.min(pad ? 19 : 11, ((pad ? 19 : 11) * (nw - 20)) / textW(txt, pad ? 19 : 11));
    g += `<text x="${nx + nw / 2}" y="${ny + nh - (pad ? 20 : 11)}" text-anchor="middle" font-size="${r(tfs)}" fill="#7A7F8C">${esc(txt)}</text>`; }
  return g;
}

// ------------------------------------------------------------------ 퍼즐 도감 (2026-12-23): 모은 조각을 언제든 다시 보는 곳
export type PuzzleBookInfo = {
  owned: (row: number, col: number) => boolean;
  shiny: (row: number, col: number) => boolean;
  count: number;
  units: string[];                          // 줄 이름 (패턴 … 시간 알기)
  sel: { row: number; col: number } | null; // 오른쪽 카드에 크게 보여 줄 조각
};
export function puzzleBookGeo(dev: Dev) {
  const pad = dev === 'pad';
  // lv: 못 모은 조각 카드 안의 '이 레벨 하러 가기', go: 아래 '퍼즐 탑으로'
  return pad ? { W: 1180, H: 820, gar: 60, back: [28, 74, 60], sign: [104, 72, 250, 64, 32], chip: [886, 80, 260, 56], board: [218, 170, 100], tagW: 152, card: [770, 156, 376, 532], lv: [806, 590, 304, 68, 26], go: [770, 712, 376, 76, 30] }
    : { W: 844, H: 390, gar: 34, back: [14, 40, 40], sign: [62, 38, 150, 42, 20], chip: [630, 43, 200, 34], board: [176, 100, 45], tagW: 104, card: [478, 92, 352, 214], lv: [610, 236, 204, 46, 18], go: [478, 320, 352, 52, 20] };
}
export function drawPuzzleBook(dev: Dev, o: PuzzleBookInfo) { return glossify(drawPuzzleBook0(dev, o)); }
function drawPuzzleBook0(dev: Dev, o: PuzzleBookInfo) {
  const pad = dev === 'pad', L = puzzleBookGeo(dev), [ox, oy, s] = L.board, bw = s * COLS, bh = s * ROWS, fr = pad ? 16 : 8;
  let g = GOLD + thinkBg(dev, L.W, L.H, L.gar);
  // 제목, 모은 개수
  { const [x, y, w, h, fs] = L.sign; g += `<rect x="${x}" y="${y + h * 0.1}" width="${w}" height="${h}" rx="${h / 2}" fill="#6A57D6"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${LILAC}"/><rect x="${x + w * 0.08}" y="${y + h * 0.1}" width="${w * 0.84}" height="${h * 0.24}" rx="${h * 0.12}" fill="#FFFFFF" opacity=".28"/><path transform="translate(${x + h * 0.36} ${y + h * 0.29}) scale(${h * 0.005})" d="${PZ}" fill="#FFC845"/><text x="${x + h * 0.95 + (w - h * 1.25) / 2}" y="${y + h * 0.5 + fs * 0.36}" text-anchor="middle" font-size="${fs}" class="h" fill="#FFFFFF">퍼즐 도감</text>`; }
  { const [x, y, w, h] = L.chip; g += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="#FFFFFF" ${S(pad ? 3 : 2.4)}/><path transform="translate(${x + h * 0.36} ${y + h * 0.29}) scale(${h * 0.0046})" d="${PZ}" fill="#FFC845"/><text x="${x + h * 0.95 + (w - h * 1.25) / 2}" y="${y + h * 0.65}" text-anchor="middle" font-size="${h * 0.42}" class="h" fill="${INK}"><tspan fill="${LILAC}">${o.count}</tspan> / 30 조각</text>`; }
  // 줄 이름표: 이 줄은 어느 단원 조각인지
  o.units.forEach((name, row) => {
    const w = L.tagW, h = pad ? 52 : 28, x = ox - fr - (pad ? 12 : 8) - w, y = oy + row * s + (s - h) / 2, fs0 = pad ? 20 : 12.5, d = h * 0.72, room = w - d - h * 0.34, fs = Math.min(fs0, (fs0 * room) / textW(name, fs0));
    g += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="#FFFFFF"/><circle cx="${x + h / 2}" cy="${y + h / 2}" r="${d / 2}" fill="${LILAC}"/><text x="${x + h / 2}" y="${r(y + h / 2 + fs0 * 0.36)}" text-anchor="middle" font-size="${fs0}" class="h" fill="#FFFFFF">${row + 1}</text><text x="${r(x + h * 0.5 + d / 2 + (w - h * 0.5 - d / 2) / 2 - h * 0.06)}" y="${r(y + h / 2 + fs * 0.36)}" text-anchor="middle" font-size="${r(fs)}" class="h" fill="${INK}">${esc(name)}</text>`;
  });
  // 그림판: 모은 조각은 그림, 아직 못 모은 조각은 그림자 + ?
  g += card(ox - fr, oy - fr, bw + fr * 2, bh + fr * 2, pad ? 22 : 12, '#FFFFFF', pad ? 4 : 3, pad ? 6 : 3);
  const own: string[] = []; let hid = '', line = '', mark = '';
  for (let row = 0; row < ROWS; row++) for (let c = 0; c < COLS; c++) {
    const d = piecePath(row, c, ox, oy, s);
    if (o.owned(row, c)) { own.push(d); line += `<path data-piece="own" d="${d}" fill="none" stroke="#FFFFFF" stroke-width="${pad ? 3 : 2}" stroke-opacity=".9"/>`; if (o.shiny(row, c)) mark += star(ox + c * s + s * 0.8, oy + row * s + s * 0.32, s, pad); }
    else { hid += `<path data-piece="hid" d="${d}" fill="#D3C8F2" stroke="#F1ECFF" stroke-width="${pad ? 3 : 2}"/>`; mark += `<text x="${ox + c * s + s / 2}" y="${r(oy + row * s + s * 0.63)}" text-anchor="middle" font-size="${r(s * 0.38)}" class="h" fill="#A592E8">?</text>`; }
  }
  g += hid;
  if (own.length) g += `<clipPath id="pbown${dev}">${own.map((d) => `<path d="${d}"/>`).join('')}</clipPath><g clip-path="url(#pbown${dev})"><g transform="translate(${ox} ${oy}) scale(${s / 100})">${picture()}</g></g>`;
  g += line + mark;
  if (o.sel) g += `<path d="${piecePath(o.sel.row, o.sel.col, ox, oy, s)}" fill="none" stroke="#FFFFFF" stroke-width="${pad ? 10 : 6}" stroke-linejoin="round"/><path data-piece="sel" d="${piecePath(o.sel.row, o.sel.col, ox, oy, s)}" fill="none" stroke="#FFB020" stroke-width="${pad ? 6 : 3.6}" stroke-linejoin="round"/>`;
  // 오른쪽 카드: 고른 조각 크게 + 어디서 만나는지
  const [x, y, w, h] = L.card, tx = pad ? x + w / 2 : x + 236;
  g += card(x, y, w, h, pad ? 26 : 16, '#FFFFFF', pad ? 3.5 : 2.5, pad ? 6 : 4);
  const text = (yy: number, fs: number, t: string, fill: string, h2 = true) => { const max = pad ? w - 40 : 204, f = Math.min(fs, (fs * max) / textW(t, fs)); return `<text x="${tx}" y="${yy}" text-anchor="middle" font-size="${r(f)}" ${h2 ? 'class="h"' : ''} fill="${fill}">${esc(t)}</text>`; };
  const has = !!o.sel && o.owned(o.sel.row, o.sel.col), dy = pad && (has || !o.sel) ? 36 : 0; // 아래 버튼이 없으면 카드 가운데로
  const ps = pad ? 200 : 82, px = pad ? x + (w - ps) / 2 : x + 28, py = pad ? y + 64 + dy : y + 66;
  if (!o.sel) {
    g += `<path transform="translate(${px} ${py}) scale(${ps / 100})" d="${PZ}" fill="#D3C8F2"/><text x="${px + ps / 2}" y="${py + ps * 0.66}" text-anchor="middle" font-size="${ps * 0.44}" class="h" fill="#A592E8">?</text>`;
    g += pad ? text(y + 372, 30, '아직 모은 조각이 없어요', INK) + text(y + 414, 20, '조각을 누르면 어디 있는지 알려 줘요', '#6B7080', false)
      : text(y + 96, 19, '아직 모은 조각이 없어요', INK) + text(y + 124, 13, '조각을 누르면 어디 있는지 알려 줘요', '#6B7080', false);
    return g;
  }
  const { row, col } = o.sel, own1 = has, shiny = own1 && o.shiny(row, col), title = `${o.units[row]} 레벨 ${col + 1}`;
  const d1 = piecePath(row, col, px - col * ps, py - row * ps, ps);
  g += shiny ? shinyHalo(px + ps / 2, py + ps / 2, ps * 0.72, pad) : '';
  if (own1) g += `<clipPath id="pbsel${dev}"><path d="${d1}"/></clipPath><g clip-path="url(#pbsel${dev})"><g transform="translate(${px - col * ps} ${py - row * ps}) scale(${ps / 100})">${picture()}</g></g><path d="${d1}" fill="none" stroke="${shiny ? '#FFB800' : '#C9BCF5'}" stroke-width="${pad ? 5 : 3}" stroke-linejoin="round"/>` + (shiny ? star(px + ps * 0.8, py + ps * 0.3, ps, pad) : '');
  else g += `<path d="${d1}" fill="#D3C8F2"/><text x="${px + ps / 2}" y="${r(py + ps * 0.65)}" text-anchor="middle" font-size="${ps * 0.44}" class="h" fill="#A592E8">?</text>`;
  if (pad) g += text(y + 346 + dy, 36, title, INK) + text(y + 386 + dy, 21, own1 ? '여기서 만난 조각이에요' : '이 레벨을 깨면 만나요', '#6B7080', false) + (shiny ? text(y + 430 + dy, 21, '10문제 다 맞혀서 반짝반짝!', '#B87400') : '');
  else { const y0 = own1 ? y + 100 : y + 60; g += text(y0, 23, title, INK) + text(y0 + 28, 14, own1 ? '여기서 만난 조각이에요' : '이 레벨을 깨면 만나요', '#6B7080', false) + (shiny ? text(y0 + 56, 14, '10문제 다 맞혀서 반짝반짝!', '#B87400') : ''); }
  return g;
}
const star = (x: number, y: number, s: number, pad: boolean) => `<text data-star="1" x="${r(x)}" y="${r(y)}" text-anchor="middle" font-size="${r(s * 0.26)}" fill="#FFC845" stroke="#FFFFFF" stroke-width="${pad ? 2.4 : 1.6}" paint-order="stroke">★</text>`;
