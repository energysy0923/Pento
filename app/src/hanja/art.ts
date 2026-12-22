// @ts-nocheck
// 한자 마을 화면 그림 (시안 design/generators/hanja.js의 화면을 데이터에 맞게 그린다). 누르는 자리는 hit()으로 모음.
import {
  hit, inPX, E, INK, SUB, r, TEAL, TEAL_SH, RED, RED_SH, LEAF, LEAF_SH, POND, YEL, YEL_SH, GREEN, GREEN_SH, MEAN, SOUND, SEAL, UC,
  T, HJ, card, pill, closeBtn, pento, bubble, sparkle, hjCard, pad, lotus, dumpling, steamer, steam, seal, stampTool, sunArt, moonArt,
  tree, lantern, kite, cloud, check, speaker, note, bgPond, bgShop, panel, topBar, problem, helper, choices, bigBtn, playTri, hunEum, getF,
} from './base';
import { HANJA, UNITS, WEEK, WEEK_KO, NUM, hunEum as he, type Merge } from './data';
import { at as pathAt } from '../writing/digits';

export const WH = (P: boolean) => (P ? [1180, 820] : [844, 390]);

// ------------------------------------------------------------------ 변신 그림 (가운데 cx,cy, 대략 ±50·s)
const strokeG = (strokes, x0, y0, S, color, w, cls = '') =>
  `<g transform="translate(${r(x0)} ${r(y0)}) scale(${r(S / 100 * 1000) / 1000})">` + strokes.map((d) => `<path class="${cls}" d="${d}" stroke="${color}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join('') + '</g>';

function dots(cx, cy, s, n, c = '#5AAEF0') {
  let g = '';
  const rows = n > 5 ? 2 : 1, per = Math.ceil(n / rows);
  for (let k = 0; k < n; k++) {
    const row = Math.floor(k / per), col = k % per, cnt = row === rows - 1 ? n - per * (rows - 1) : per;
    const x = cx + (col - (cnt - 1) / 2) * 20 * s, y = cy + (row - (rows - 1) / 2) * 24 * s;
    g += `<circle cx="${r(x)}" cy="${r(y + 2 * s)}" r="${r(8 * s)}" fill="#3F8FD6"/><circle cx="${r(x)}" cy="${r(y)}" r="${r(8 * s)}" fill="${c}"/><circle cx="${r(x - 2.5 * s)}" cy="${r(y - 3 * s)}" r="${r(2.4 * s)}" fill="#FFFFFF" opacity=".6"/>`;
  }
  return g;
}
const eyes = (cx, cy, s) => `<ellipse cx="${r(cx - 7 * s)}" cy="${r(cy)}" rx="${r(4 * s)}" ry="${r(4.6 * s)}" fill="#FFFFFF"/><circle cx="${r(cx - 6.5 * s)}" cy="${r(cy + 0.6 * s)}" r="${r(2.7 * s)}" fill="${E}"/><ellipse cx="${r(cx + 7 * s)}" cy="${r(cy)}" rx="${r(4 * s)}" ry="${r(4.6 * s)}" fill="#FFFFFF"/><circle cx="${r(cx + 7.5 * s)}" cy="${r(cy + 0.6 * s)}" r="${r(2.7 * s)}" fill="${E}"/>`;

export function picArt(key, cx, cy, s = 1) {
  const n = /^n(\d+)$/.exec(key);
  if (n) return dots(cx, cy, s * 1.3, +n[1]);
  switch (key) {
    case 'sun': return sunArt(cx, cy, 34 * s);
    case 'moon': return moonArt(cx, cy, 38 * s);
    case 'mountain': return `<path d="M${r(cx - 50 * s)} ${r(cy + 34 * s)} L${r(cx - 26 * s)} ${r(cy - 6 * s)} L${r(cx - 12 * s)} ${r(cy + 10 * s)} L${r(cx)} ${r(cy - 38 * s)} L${r(cx + 14 * s)} ${r(cy + 10 * s)} L${r(cx + 28 * s)} ${r(cy - 8 * s)} L${r(cx + 50 * s)} ${r(cy + 34 * s)} Z" fill="#6FC27A"/><path d="M${r(cx)} ${r(cy - 38 * s)} L${r(cx - 9 * s)} ${r(cy - 22 * s)} L${r(cx)} ${r(cy - 26 * s)} L${r(cx + 9 * s)} ${r(cy - 22 * s)} Z" fill="#FFFFFF"/><path d="M${r(cx - 50 * s)} ${r(cy + 34 * s)} H${r(cx + 50 * s)}" stroke="#4FA85E" stroke-width="${r(5 * s)}" stroke-linecap="round"/>`;
    case 'river': return [-22, 0, 22].map((dx, i) => `<path d="M${r(cx + dx * s)} ${r(cy - 40 * s)} c${r(-10 * s)} ${r(14 * s)} ${r(10 * s)} ${r(26 * s)} 0 ${r(40 * s)} c${r(-10 * s)} ${r(14 * s)} ${r(10 * s)} ${r(26 * s)} 0 ${r(40 * s)}" stroke="${['#5BC0EB', '#7FD0F0', '#5BC0EB'][i]}" stroke-width="${r(9 * s)}" fill="none" stroke-linecap="round"/>`).join('');
    case 'water': return `<path d="M${r(cx)} ${r(cy - 42 * s)} C${r(cx - 6 * s)} ${r(cy - 24 * s)} ${r(cx - 30 * s)} ${r(cy - 2 * s)} ${r(cx - 30 * s)} ${r(cy + 14 * s)} C${r(cx - 30 * s)} ${r(cy + 32 * s)} ${r(cx - 16 * s)} ${r(cy + 42 * s)} ${r(cx)} ${r(cy + 42 * s)} C${r(cx + 16 * s)} ${r(cy + 42 * s)} ${r(cx + 30 * s)} ${r(cy + 32 * s)} ${r(cx + 30 * s)} ${r(cy + 14 * s)} C${r(cx + 30 * s)} ${r(cy - 2 * s)} ${r(cx + 6 * s)} ${r(cy - 24 * s)} ${r(cx)} ${r(cy - 42 * s)} Z" fill="#5BC0EB"/><ellipse cx="${r(cx - 12 * s)}" cy="${r(cy + 8 * s)}" rx="${r(6 * s)}" ry="${r(11 * s)}" fill="#FFFFFF" opacity=".55"/>` + eyes(cx + 4 * s, cy + 18 * s, s * 0.9);
    case 'fire': return `<path d="M${r(cx)} ${r(cy + 42 * s)} C${r(cx - 34 * s)} ${r(cy + 42 * s)} ${r(cx - 40 * s)} ${r(cy + 10 * s)} ${r(cx - 22 * s)} ${r(cy - 14 * s)} C${r(cx - 18 * s)} ${r(cy)} ${r(cx - 10 * s)} ${r(cy + 2 * s)} ${r(cx - 8 * s)} ${r(cy - 6 * s)} C${r(cx - 8 * s)} ${r(cy - 24 * s)} ${r(cx)} ${r(cy - 36 * s)} ${r(cx + 8 * s)} ${r(cy - 44 * s)} C${r(cx + 10 * s)} ${r(cy - 26 * s)} ${r(cx + 36 * s)} ${r(cy - 10 * s)} ${r(cx + 34 * s)} ${r(cy + 14 * s)} C${r(cx + 32 * s)} ${r(cy + 34 * s)} ${r(cx + 20 * s)} ${r(cy + 42 * s)} ${r(cx)} ${r(cy + 42 * s)} Z" fill="#FF7A2E"/><path d="M${r(cx)} ${r(cy + 40 * s)} C${r(cx - 16 * s)} ${r(cy + 40 * s)} ${r(cx - 18 * s)} ${r(cy + 20 * s)} ${r(cx - 6 * s)} ${r(cy + 6 * s)} C${r(cx - 2 * s)} ${r(cy + 14 * s)} ${r(cx + 4 * s)} ${r(cy + 6 * s)} ${r(cx + 6 * s)} ${r(cy)} C${r(cx + 18 * s)} ${r(cy + 14 * s)} ${r(cx + 16 * s)} ${r(cy + 40 * s)} ${r(cx)} ${r(cy + 40 * s)} Z" fill="#FFD84D"/>`;
    case 'tree': return tree(cx, cy + 44 * s, 1.5 * s);
    case 'soil': return `<path d="M${r(cx - 50 * s)} ${r(cy + 40 * s)} C${r(cx - 40 * s)} ${r(cy + 4 * s)} ${r(cx + 40 * s)} ${r(cy + 4 * s)} ${r(cx + 50 * s)} ${r(cy + 40 * s)} Z" fill="#B5743F"/><path d="M${r(cx - 30 * s)} ${r(cy + 24 * s)} h${r(8 * s)} M${r(cx + 14 * s)} ${r(cy + 30 * s)} h${r(8 * s)}" stroke="#8C5A2E" stroke-width="${r(4 * s)}" stroke-linecap="round"/><path d="M${r(cx)} ${r(cy + 12 * s)} V${r(cy - 24 * s)}" stroke="#4FA85E" stroke-width="${r(5 * s)}" stroke-linecap="round"/><path d="M${r(cx)} ${r(cy - 16 * s)} C${r(cx - 6 * s)} ${r(cy - 36 * s)} ${r(cx - 28 * s)} ${r(cy - 34 * s)} ${r(cx - 30 * s)} ${r(cy - 24 * s)} C${r(cx - 22 * s)} ${r(cy - 14 * s)} ${r(cx - 6 * s)} ${r(cy - 12 * s)} ${r(cx)} ${r(cy - 16 * s)} Z M${r(cx)} ${r(cy - 22 * s)} C${r(cx + 6 * s)} ${r(cy - 42 * s)} ${r(cx + 28 * s)} ${r(cy - 42 * s)} ${r(cx + 30 * s)} ${r(cy - 32 * s)} C${r(cx + 22 * s)} ${r(cy - 20 * s)} ${r(cx + 6 * s)} ${r(cy - 18 * s)} ${r(cx)} ${r(cy - 22 * s)} Z" fill="#6FC27A"/>`;
    case 'person': return `<circle cx="${r(cx)}" cy="${r(cy - 30 * s)}" r="${r(13 * s)}" fill="#FFD3B0"/>${eyes(cx, cy - 30 * s, s * 0.6)}<path d="M${r(cx)} ${r(cy - 14 * s)} L${r(cx - 4 * s)} ${r(cy + 8 * s)} L${r(cx - 26 * s)} ${r(cy + 42 * s)} M${r(cx - 4 * s)} ${r(cy + 8 * s)} L${r(cx + 22 * s)} ${r(cy + 42 * s)}" stroke="#5AAEF0" stroke-width="${r(10 * s)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    case 'mouth': return `<ellipse cx="${r(cx)}" cy="${r(cy)}" rx="${r(40 * s)}" ry="${r(30 * s)}" fill="#FFB3A6"/><ellipse cx="${r(cx)}" cy="${r(cy + 2 * s)}" rx="${r(28 * s)}" ry="${r(19 * s)}" fill="#8A2F3A"/><ellipse cx="${r(cx)}" cy="${r(cy + 12 * s)}" rx="${r(15 * s)}" ry="${r(7 * s)}" fill="#FF7E8E"/><rect x="${r(cx - 16 * s)}" y="${r(cy - 17 * s)}" width="${r(32 * s)}" height="${r(8 * s)}" rx="${r(3 * s)}" fill="#FFFFFF"/>`;
    case 'eye': return `<path d="M${r(cx - 48 * s)} ${r(cy)} Q${r(cx)} ${r(cy - 42 * s)} ${r(cx + 48 * s)} ${r(cy)} Q${r(cx)} ${r(cy + 42 * s)} ${r(cx - 48 * s)} ${r(cy)} Z" fill="#FFFFFF" stroke="#C9D3DE" stroke-width="${r(3 * s)}"/><circle cx="${r(cx)}" cy="${r(cy)}" r="${r(18 * s)}" fill="#6B4A2E"/><circle cx="${r(cx)}" cy="${r(cy)}" r="${r(9 * s)}" fill="${E}"/><circle cx="${r(cx + 6 * s)}" cy="${r(cy - 6 * s)}" r="${r(4 * s)}" fill="#FFFFFF"/>`;
    case 'ear': return `<path d="M${r(cx - 6 * s)} ${r(cy + 44 * s)} C${r(cx - 30 * s)} ${r(cy + 40 * s)} ${r(cx - 34 * s)} ${r(cy + 10 * s)} ${r(cx - 30 * s)} ${r(cy - 14 * s)} C${r(cx - 26 * s)} ${r(cy - 40 * s)} ${r(cx + 28 * s)} ${r(cy - 46 * s)} ${r(cx + 30 * s)} ${r(cy - 8 * s)} C${r(cx + 32 * s)} ${r(cy + 16 * s)} ${r(cx + 8 * s)} ${r(cy + 16 * s)} ${r(cx + 6 * s)} ${r(cy + 30 * s)} C${r(cx + 4 * s)} ${r(cy + 44 * s)} ${r(cx - 2 * s)} ${r(cy + 46 * s)} ${r(cx - 6 * s)} ${r(cy + 44 * s)} Z" fill="#FFC9A6"/><path d="M${r(cx - 12 * s)} ${r(cy + 10 * s)} C${r(cx - 16 * s)} ${r(cy - 16 * s)} ${r(cx + 14 * s)} ${r(cy - 24 * s)} ${r(cx + 14 * s)} ${r(cy - 4 * s)}" stroke="#E89A78" stroke-width="${r(6 * s)}" fill="none" stroke-linecap="round"/>`;
    case 'hand': {
      let g = `<ellipse cx="${r(cx)}" cy="${r(cy + 18 * s)}" rx="${r(26 * s)}" ry="${r(26 * s)}" fill="#FFD3B0"/>`;
      [[-28, -2, -40], [-14, -22, -14], [0, -26, 0], [14, -22, 14], [26, -8, 40]].forEach(([dx, dy, a], i) => { g += `<rect x="${r(cx + dx * s - 6 * s)}" y="${r(cy + dy * s - (i === 0 ? 4 : 18) * s)}" width="${r(12 * s)}" height="${r(34 * s)}" rx="${r(6 * s)}" fill="#FFD3B0" transform="rotate(${a} ${r(cx + dx * s)} ${r(cy + dy * s + 14 * s)})"/>`; });
      return g + eyes(cx, cy + 20 * s, s * 0.7);
    }
    case 'foot': return `<path d="M${r(cx - 18 * s)} ${r(cy - 40 * s)} C${r(cx - 26 * s)} ${r(cy - 10 * s)} ${r(cx - 24 * s)} ${r(cy + 20 * s)} ${r(cx - 14 * s)} ${r(cy + 34 * s)} C${r(cx - 4 * s)} ${r(cy + 46 * s)} ${r(cx + 38 * s)} ${r(cy + 46 * s)} ${r(cx + 40 * s)} ${r(cy + 32 * s)} C${r(cx + 42 * s)} ${r(cy + 20 * s)} ${r(cx + 10 * s)} ${r(cy + 16 * s)} ${r(cx + 6 * s)} ${r(cy - 6 * s)} L${r(cx + 8 * s)} ${r(cy - 40 * s)} Z" fill="#FFD3B0"/>` + [[-8, -46], [2, -48], [11, -46]].map(([dx, dy]) => `<circle cx="${r(cx + dx * s)}" cy="${r(cy + dy * s)}" r="${r(5 * s)}" fill="#FFC09A"/>`).join('');
    case 'big': return `<circle cx="${r(cx)}" cy="${r(cy - 26 * s)}" r="${r(13 * s)}" fill="#FFD3B0"/>${eyes(cx, cy - 26 * s, s * 0.6)}<path d="M${r(cx - 46 * s)} ${r(cy - 6 * s)} H${r(cx + 46 * s)} M${r(cx)} ${r(cy - 12 * s)} V${r(cy + 10 * s)} L${r(cx - 26 * s)} ${r(cy + 44 * s)} M${r(cx)} ${r(cy + 10 * s)} L${r(cx + 26 * s)} ${r(cy + 44 * s)}" stroke="#B79CF0" stroke-width="${r(10 * s)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    case 'middle': return `<circle cx="${r(cx)}" cy="${r(cy)}" r="${r(40 * s)}" fill="#FFFFFF" stroke="#FF8FA3" stroke-width="${r(8 * s)}"/><circle cx="${r(cx)}" cy="${r(cy)}" r="${r(22 * s)}" fill="none" stroke="#FF8FA3" stroke-width="${r(7 * s)}"/><circle cx="${r(cx)}" cy="${r(cy)}" r="${r(8 * s)}" fill="#E8573A"/><path d="M${r(cx + 44 * s)} ${r(cy - 44 * s)} L${r(cx + 4 * s)} ${r(cy - 4 * s)}" stroke="#8C6A4A" stroke-width="${r(5 * s)}" stroke-linecap="round"/>`;
    case 'small': return [[-24, 16, 9], [0, 20, 7], [22, 14, 10], [-8, -6, 6], [14, -4, 5]].map(([dx, dy, rr]) => `<circle cx="${r(cx + dx * s)}" cy="${r(cy + dy * s)}" r="${r(rr * s)}" fill="#F2A65A"/><circle cx="${r(cx + dx * s - rr * 0.3 * s)}" cy="${r(cy + dy * s - rr * 0.3 * s)}" r="${r(rr * 0.3 * s)}" fill="#FFFFFF" opacity=".6"/>`).join('');
    case 'up': return `<path d="M${r(cx - 50 * s)} ${r(cy + 30 * s)} H${r(cx + 50 * s)}" stroke="#8C6A4A" stroke-width="${r(8 * s)}" stroke-linecap="round"/><circle cx="${r(cx)}" cy="${r(cy - 10 * s)}" r="${r(20 * s)}" fill="#FF8FA3"/><circle cx="${r(cx - 6 * s)}" cy="${r(cy - 16 * s)}" r="${r(5 * s)}" fill="#FFFFFF" opacity=".6"/><path d="M${r(cx)} ${r(cy - 36 * s)} l${r(-8 * s)} ${r(8 * s)} M${r(cx)} ${r(cy - 36 * s)} l${r(8 * s)} ${r(8 * s)}" stroke="#E66F86" stroke-width="${r(4 * s)}" stroke-linecap="round"/>`;
    case 'down': return `<path d="M${r(cx - 50 * s)} ${r(cy - 30 * s)} H${r(cx + 50 * s)}" stroke="#8C6A4A" stroke-width="${r(8 * s)}" stroke-linecap="round"/><circle cx="${r(cx)}" cy="${r(cy + 10 * s)}" r="${r(20 * s)}" fill="#5AAEF0"/><circle cx="${r(cx - 6 * s)}" cy="${r(cy + 4 * s)}" r="${r(5 * s)}" fill="#FFFFFF" opacity=".6"/><path d="M${r(cx)} ${r(cy + 38 * s)} l${r(-8 * s)} ${r(-8 * s)} M${r(cx)} ${r(cy + 38 * s)} l${r(8 * s)} ${r(-8 * s)}" stroke="#3F8FD6" stroke-width="${r(4 * s)}" stroke-linecap="round"/>`;
    case 'gold': return `<path d="M${r(cx - 44 * s)} ${r(cy + 30 * s)} L${r(cx - 32 * s)} ${r(cy + 2 * s)} H${r(cx + 32 * s)} L${r(cx + 44 * s)} ${r(cy + 30 * s)} Z" fill="#E2A62A"/><path d="M${r(cx - 26 * s)} ${r(cy + 2 * s)} L${r(cx - 16 * s)} ${r(cy - 24 * s)} H${r(cx + 16 * s)} L${r(cx + 26 * s)} ${r(cy + 2 * s)} Z" fill="#FFC845"/><path d="M${r(cx - 12 * s)} ${r(cy - 18 * s)} H${r(cx + 4 * s)}" stroke="#FFFFFF" stroke-width="${r(4 * s)}" stroke-linecap="round" opacity=".7"/>` + sparkle(cx + 30 * s, cy - 30 * s, s);
  }
  return '';
}

const unitOf = (ch: string, unit?: number) => (unit != null ? unit : UNITS.findIndex((u) => u.list.includes(ch)));
const titleOf = (ch, u) => `${UNITS[u].name} · ${ch}`;
const chColor = (u) => UC[u][1];

// ------------------------------------------------------------------ 한자 연못 입구
export type PondState = { unit: number; learned: Record<string, unknown>; todayNew: number; limit: boolean; next: string | null; say: string[]; /** 고른 한자 (출발 버튼을 눌러야 시작) */ sel?: string | null };
export function pondEntry(P, st: PondState) {
  const W = P ? 1180 : 844, H = P ? 820 : 390;
  let g = bgPond(W, H, P);
  if (P) {
    g += closeBtn(58, 104, 30) + pill(104, 72, 236, 62, TEAL, TEAL_SH, HJ(146, 117, '日', 34, '#FFFFFF') + T(246, 115, '한자 연못', 31, '#FFFFFF'));
    g += pill(360, 72, 220, 62, YEL, YEL_SH, `<circle cx="398" cy="103" r="22" fill="#FFFFFF"/>` + HJ(398, 115, '字', 28, RED) + T(486, 114, '내 도장첩', 26, '#7A4E00'));
    hit('book', 360, 66, 220, 74);
  } else {
    g += closeBtn(34, 42, 20) + pill(62, 22, 160, 42, TEAL, TEAL_SH, HJ(90, 52, '日', 22, '#FFFFFF') + T(156, 51, '한자 연못', 20, '#FFFFFF'));
    g += pill(234, 22, 150, 42, YEL, YEL_SH, `<circle cx="258" cy="43" r="14" fill="#FFFFFF"/>` + HJ(258, 51, '字', 18, RED) + T(320, 50, '내 도장첩', 17, '#7A4E00'));
    hit('book', 234, 18, 150, 52);
  }
  const learned = (ch) => st.learned[ch] != null;
  const left = (w, h) => {
    let s = `<rect x="14" y="14" width="${r(w - 28)}" height="${h - 28}" rx="22" fill="#BFE9F7"/>`;
    for (let x = 50; x < w - 40; x += 120) s += `<path d="M${x} ${h - 60} q10 -7 20 0 t20 0" stroke="#FFFFFF" stroke-width="3" fill="none" opacity=".8" stroke-linecap="round"/>`;
    s += T(w / 2, 62, '어느 연잎으로 갈까?', 28, '#2F6F7E');
    const pos = [[w * 0.18, 200], [w * 0.5, 180], [w * 0.82, 200], [w * 0.32, 390], [w * 0.68, 390]];
    UNITS.forEach((u, i) => {
      const [cx, cy] = pos[i], on = i === st.unit, R = 88, [c, sh] = UC[i];
      const all = u.list.every(learned);
      if (on) s += `<ellipse class="hglow" cx="${r(cx)}" cy="${r(cy + 6)}" rx="${R + 14}" ry="${r((R + 14) * 0.46)}" fill="#FFE27A"/>`;
      s += pad(cx, cy + 10, R, on ? '#9FE09A' : LEAF, LEAF_SH);
      s += `<g class="${on ? 'hbob' : ''}">` + hjCard(cx, cy - R * 0.42, R * 0.82, u.icon, c, { sh }) + `</g>`;
      s += `<circle cx="${r(cx - R * 0.52)}" cy="${r(cy - R * 0.82)}" r="17" fill="${c}"/>` + T(cx - R * 0.52, cy - R * 0.82 + 7, String(u.n), 20, '#FFFFFF');
      s += `<rect x="${r(cx - 76 * F())}" y="${r(cy + R * 0.4)}" width="${r(152 * F())}" height="${r(40 * F())}" rx="${r(20 * F())}" fill="#FFFFFF"/>` + T(cx, cy + R * 0.4 + 28 * F(), u.name, 22, INK);
      if (all) s += check(cx + R * 0.56, cy - R * 0.82, 15);
      hit('u' + i, cx - R, cy - R * 1.25, R * 2, R * 1.25 + R * 0.4 + 40 * F());
    });
    s += `<rect x="${r(w - 24 - 236 * F())}" y="${r(h - 26 - 34 * F())}" width="${r(236 * F())}" height="${r(34 * F())}" rx="${r(17 * F())}" fill="#FFFFFF" opacity=".85"/>` + T(w - 24 - 118 * F(), h - 26 - 11 * F(), '한자 합체는 만두 가게에서!', 17, '#A86F3A');
    return s;
  };
  const right = (w, h) => {
    const wide = w > 600, u = UNITS[st.unit], [uc] = UC[st.unit];
    let s = pento(22, 18, 84, 'hbob') + bubble(130, 30, wide ? 380 : w - 152, 82, st.say, 24);
    s += `<rect x="22" y="140" width="${r(w - 44)}" height="${wide ? 220 : 270}" rx="22" fill="#F2FAF6"/>`;
    const lw = 60 + u.name.length * 24 * F();
    s += `<rect x="40" y="154" width="${r(lw)}" height="40" rx="20" fill="${uc}"/>` + T(40 + lw / 2, 182, `${u.n} ${u.name}`, 22, '#FFFFFF');
    s += T(w - 42, 182, `${u.list.length}자 중 ${u.list.filter(learned).length}자`, 20, SUB, 'end');
    const list = u.list, cols = wide ? Math.min(8, list.length) : list.length > 8 ? 5 : 4;
    const tw = wide ? (list.length > 8 ? 62 : 72) : list.length > 8 ? 70 : 82;
    const rows = Math.ceil(list.length / cols), rowGap = wide ? 24 : 30;
    const gap = cols > 1 ? (w - 60 - cols * tw) / (cols - 1) : 0;
    const y0 = wide && rows > 1 ? 232 : 248;
    list.forEach((ch, i) => {
      const col = i % cols, row = Math.floor(i / cols), cx = 30 + tw / 2 + col * (tw + gap), cy = y0 + row * (tw + rowGap + (wide && rows > 1 ? 0 : 2));
      const got = learned(ch), today = ch === st.next && !st.limit, picked = ch === st.sel;
      if (picked) s += `<rect class="hglow" x="${r(cx - tw / 2 - 6)}" y="${r(cy - tw / 2 - 6)}" width="${tw + 12}" height="${tw + 12}" rx="20" fill="#FFE27A"/>`;
      s += hjCard(cx, cy, tw, ch, got ? UC[st.unit][1] : today ? INK : '#CFC8BF', { bg: got || today ? '#FFFFFF' : '#F1EEEA', sh: got ? '#F2C7B0' : '#DCD6CE' });
      if (picked) s += `<rect x="${r(cx - tw / 2 - 3)}" y="${r(cy - tw / 2 - 3)}" width="${tw + 6}" height="${tw + 6}" rx="18" fill="none" stroke="#FF9F43" stroke-width="4"/>` + sparkle(cx + tw / 2 + 2, cy - tw / 2 - 2, 0.7, '#FFD84D');
      if (got) s += check(cx + tw * 0.4, cy - tw * 0.4, 12);
      if (today) s += `<rect x="${r(cx - 26)}" y="${r(cy + tw / 2 - 2)}" width="52" height="24" rx="12" fill="${RED}"/>` + T(cx, cy + tw / 2 + 16, '오늘', 16, '#FFFFFF');
      else if (got && !(wide && rows > 1)) s += T(cx, cy + tw / 2 + 20, he(ch), 15, SUB);
      if (got || today) hit('k' + i, cx - tw / 2, cy - tw / 2, tw, tw);
    });
    return s;
  };
  const btn = (w, x, y, bw) => {
    const on = !!st.sel, label = on ? '한자 배우기 출발' : st.limit ? '내일 또 만나요!' : '다 배웠어요!';
    const c = on ? GREEN : '#9DB4AC', sh = on ? GREEN_SH : '#7E978F';
    hit('go', x, y, bw, 74);
    return bigBtn(x, y, bw, 74, c, sh, label, on ? playTri(x + (w > 600 ? 46 : 40), y + 37, 1.1) : '');
  };
  if (P) g += panel(36, 166, 664, 556, 556, left, '#FFFFFF') + panel(724, 166, 422, 556, 556, (w, h) => right(w, h) + btn(w, 40, 456, w - 80));
  else g += panel(14, 78, 420, 302, 556, left) + panel(444, 78, 386, 302, 556, (w, h) => right(w, h) + btn(w, 40, 440, w - 80));
  return g;
}
// panel()이 정한 글자 배율 (휴대폰 패널 안에서 1.35)
const F = () => getF();

// ------------------------------------------------------------------ 만두 가게 입구
export type ShopState = { mode: number; learned: string[]; canWord: boolean; canMerge: boolean };
export function shopEntry(P, st: ShopState) {
  const W = P ? 1180 : 844, H = P ? 820 : 390;
  let g = bgShop(W, H, P);
  if (P) g += closeBtn(58, 104, 30) + pill(104, 72, 236, 62, RED, RED_SH, `<g transform="translate(146 108) scale(.5)">${dumpling(0, 20, 70)}</g>` + T(250, 115, '만두 가게', 31, '#FFFFFF'));
  else g += closeBtn(34, 42, 20) + pill(62, 22, 160, 42, RED, RED_SH, `<g transform="translate(92 46) scale(.34)">${dumpling(0, 20, 70)}</g>` + T(158, 51, '만두 가게', 20, '#FFFFFF'));
  const left = (w, h) => {
    let s = `<rect x="14" y="14" width="${r(w - 28)}" height="${h - 28}" rx="22" fill="#FFF7EA"/>` + T(w / 2, 64, '오늘은 어떤 만두를 빚을까?', 28, '#A86F3A');
    const menu = [
      { t: '낱말 만두', sub: '숨은 한자 낱말 찾기', c: '#FF8A5B', ok: st.canWord },
      { t: '합체 만두', sub: '한자 두 개를 합체!', c: '#FFB020', ok: st.canMerge },
    ];
    menu.forEach((m, i) => {
      const cw = (w - 90) / 2, cx = i ? w - 30 - cw / 2 : 30 + cw / 2, top = 100, ch = h - 150, on = i === st.mode;
      s += `<rect x="${r(cx - cw / 2)}" y="${top + 8}" width="${cw}" height="${ch}" rx="26" fill="${on ? '#F3C35A' : '#EAD7BC'}"/><rect x="${r(cx - cw / 2)}" y="${top}" width="${cw}" height="${ch}" rx="26" fill="${on ? '#FFF6D6' : '#FFFFFF'}"/>`;
      if (on) s += `<rect x="${r(cx - cw / 2)}" y="${top}" width="${cw}" height="${ch}" rx="26" fill="none" stroke="${YEL}" stroke-width="5"/>`;
      s += steamer(cx, top + 210, 190, 1, 'none', '') + dumpling(cx - 40, top + 178, 80, i ? '林' : '日', i ? '#2F8A50' : RED) + dumpling(cx + 44, top + 182, 70, '', INK, { face: true });
      s += steam(cx - 50, top + 110, 1, 0) + steam(cx + 40, top + 100, 1, 0.8);
      s += `<rect x="${r(cx - 90)}" y="${top + 232}" width="180" height="48" rx="24" fill="${m.c}"/>` + T(cx, top + 266, m.t, 28, '#FFFFFF');
      s += T(cx, top + 312, m.ok ? m.sub : '연못에서 더 배워 와!', 21, m.ok ? SUB : '#C0566C');
      s += `<rect x="${r(cx - 90)}" y="${top + 330}" width="180" height="44" rx="14" fill="#F6EEDF"/>`;
      s += i ? HJ(cx - 40, top + 364, '木+木', 26, '#2F8A50') + T(cx + 26, top + 362, '→', 24, SUB) + HJ(cx + 60, top + 364, '林', 28, '#2F8A50')
        : T(cx - 30, top + 362, '생일', 24, INK) + T(cx + 18, top + 362, '→', 22, SUB) + HJ(cx + 56, top + 364, '日', 28, RED);
      hit('m' + i, cx - cw / 2, top, cw, ch);
    });
    return s;
  };
  const right = (w, h) => {
    const wide = w > 600;
    const say = !st.learned.length ? ['한자 연못에서 먼저', '한자를 배워 와!'] : ['연못에서 배운 한자로', '맛있는 만두를 빚자!'];
    let s = pento(26, 20, 92, 'hbob') + bubble(140, 34, wide ? 400 : w - 160, 88, say, 24);
    s += `<rect x="22" y="146" width="${r(w - 44)}" height="${wide ? 200 : 250}" rx="22" fill="#FFF7EA"/>` + T(42, 186, '빚을 수 있는 한자', 22, '#A86F3A', 'start') + T(w - 42, 186, `배운 한자 ${st.learned.length}자`, 20, SUB, 'end');
    const n = wide ? 6 : 4, tw = wide ? 92 : 84;
    const got = st.learned.slice(-n);
    for (let i = 0; i < n; i++) { const cx = 42 + tw / 2 + i * ((w - 84 - tw) / (n - 1)), by = wide ? 300 : 290; s += i < got.length ? dumpling(cx, by, tw, got[i], chColor(Math.max(0, unitOf(got[i])))) : dumpling(cx, by, tw, '', '', { gray: true }); }
    if (!wide) s += T(w / 2, 360, '연못에서 한자를 더 배우면 늘어나요', 19, SUB);
    const ok = st.mode ? st.canMerge : st.canWord;
    const bx = wide ? w / 2 - 200 : 40, by = wide ? 372 : 412, bw = wide ? 400 : w - 80;
    s += bigBtn(bx, by, bw, 72, ok ? RED : '#C9B8A6', ok ? RED_SH : '#A8977F', st.mode ? '합체 만두 빚기' : '낱말 만두 빚기', ok ? playTri(bx + 70, by + 36, 1.1) : '');
    hit('go', bx, by, bw, 72);
    return s;
  };
  if (P) g += panel(36, 166, 664, 556, 556, left, '#FFFFFF', '#E8CFAE') + panel(724, 166, 422, 556, 556, right, '#FFFFFF', '#E8CFAE');
  else g += panel(14, 78, 420, 286, 556, left, '#FFFFFF', '#E8CFAE') + panel(444, 78, 386, 286, 556, right, '#FFFFFF', '#E8CFAE');
  return g;
}

// ------------------------------------------------------------------ 한자 하나 익히기 ①~④
/** ① 변신 */
export function morph(P, ch, u, nonce = 0) {
  const h = HANJA[ch], c = chColor(u);
  return problem(P, {
    title: titleOf(ch, u), kind: 'pond', step: 0, q: `그림이 한자로 |변신|해요! 잘 봐!`,
    left: (w) => {
      let s = `<rect x="14" y="14" width="${r(w - 28)}" height="447" rx="22" fill="#BFE9F7"/>` + cloud(w * 0.2, 70, 1.1) + cloud(w * 0.78, 54, 0.9);
      const xs = [w * 0.18, w * 0.5, w * 0.82], y = 270;
      xs.forEach((x) => { s += pad(x, y + 70, w > 650 ? 110 : 92); });
      s += `<g key="${nonce}"><g class="hm1">${hunTag(xs[0], y - (w > 650 ? 118 : 108), h.hun, c, w > 650 ? 1.3 : 1)}<g class="hbob">${picArt(h.pic, xs[0], y - 10, 1)}</g></g>`;
      s += `<g class="hm2"><g opacity=".68">${picArt(h.pic, xs[1], y - 10, 1)}</g>${strokeG(h.strokes, xs[1] - 50, y - 60, 100, c, 9, 'hmstroke')}</g>`;
      s += `<g class="hm3"><g class="hpop">` + hjCard(xs[2], y - 10, 122, ch, c, { sh: '#F2C7B0', ring: '#FFD84D' }) + `</g>` + sparkle(xs[2] + 70, y - 80, 1.4) + sparkle(xs[2] - 74, y - 60, 1, '#FFD84D', 0.7) + `</g>`;
      [0, 1].forEach((i) => { const x = (xs[i] + xs[i + 1]) / 2; s += `<g class="ha${i + 1}"><path d="M${r(x - 18)} ${y - 10} H${r(x + 10)} M${r(x + 2)} ${y - 22} L${r(x + 16)} ${y - 10} L${r(x + 2)} ${y + 2}" stroke="#FF8A5B" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`; });
      ['그림', '그림 글자', `한자 ${ch}`].forEach((t, i) => { s += `<g class="hm${i + 1}"><rect x="${r(xs[i] - 86)}" y="${y + 104}" width="172" height="42" rx="21" fill="#FFFFFF"/>` + T(xs[i], y + 133, t, 22, i === 2 ? c : INK) + `</g>`; });
      return s + '</g>';
    },
    right: (w) => {
      let s = T(w / 2, 70, '그림이 글자가 되었어요', 28, '#2F6F7E');
      s += `<rect x="30" y="96" width="${r(w - 60)}" height="170" rx="22" fill="#F2FAF6"/>`;
      s += picArt(h.pic, w / 2 - 110, 186, 0.7) + hunTag(w / 2 - 110, w > 600 ? 130 : 126, h.hun, c, w > 600 ? 0.8 : 0.62) + T(w / 2 - 30, 196, '→', 40, SUB) + HJ(w / 2 + 70, 220, ch, 110, c);
      s += helper(w, [h.chant, `${ch}${josa(ch)} 되었어!`], 286);
      const bw = (w - 84) / 2;
      s += pill(30, 398, bw, 58, TEAL, TEAL_SH, playTri(30 + bw / 2 - 56, 427, 0.9) + T(30 + bw / 2 + 14, 437, '다시 보기', 22, '#FFFFFF'));
      s += bigBtn(54 + bw, 398, bw, 58, GREEN, GREEN_SH, '다음', '');
      hit('again', 30, 392, bw, 70); hit('next', 54 + bw, 392, bw, 70);
      return s;
    },
  });
}
/** 그림 위 한글 뜻 이름표: 흰 둥근 말풍선 + 뜻 (예: 月 → 달, 中 → 가운데) */
function hunTag(cx, cy, hun, c, s = 1) {
  const fs = 40 * s, bw = (hun.length * 40 + 44) * s, bh = 62 * s, x = cx - bw / 2, y = cy - bh / 2;
  return `<rect x="${r(x)}" y="${r(y + 4 * s)}" width="${r(bw)}" height="${r(bh)}" rx="${r(bh / 2)}" fill="#8CCFE6"/>`
    + `<rect x="${r(x)}" y="${r(y)}" width="${r(bw)}" height="${r(bh)}" rx="${r(bh / 2)}" fill="#FFFFFF"/>`
    + `<path d="M${r(cx - 9 * s)} ${r(y + bh - 1)} L${r(cx)} ${r(y + bh + 11 * s)} L${r(cx + 9 * s)} ${r(y + bh - 1)} Z" fill="#FFFFFF"/>`
    + `<path d="M${r(x + bh * 0.32)} ${r(y + bh * 0.3)} q${r(6 * s)} ${r(-8 * s)} ${r(16 * s)} ${r(-9 * s)}" stroke="#FFFFFF" stroke-width="${r(4 * s)}" fill="none" stroke-linecap="round" opacity=".9"/>`
    + T(cx, cy + fs * 0.36, hun, r(fs), c);
}
// 한자 뒤 조사 (받침은 소리 기준: 일 → 이, 수 → 가)
export function josa(ch, a = '이', b = '가') { const e = HANJA[ch]?.eum || ''; const c = e.charCodeAt(e.length - 1) - 0xac00; return c >= 0 && c % 28 ? a : b; }
export function josaObj(ch) { return josa(ch, '을', '를'); }
export function josaTopic(ch) { return josa(ch, '은', '는'); }

/** ② 이름 */
export function nameScreen(P, ch, u, pop = '') {
  const h = HANJA[ch], c = chColor(u);
  return problem(P, {
    title: titleOf(ch, u), kind: 'pond', step: 1, q: `|${ch}|의 이름은 무엇일까요? 뜻과 소리를 알아봐!`,
    left: (w) => {
      let s = `<rect x="14" y="14" width="${r(w - 28)}" height="447" rx="22" fill="#F2FAF6"/>`;
      s += pad(w / 2, 250, 190, '#C9EDC6', '#AEDCAA');
      s += `<g class="hbob">` + hjCard(w / 2, 170, 210, ch, c, { sh: '#F2C7B0' }) + `</g>` + sparkle(w / 2 + 128, 86, 1.3) + sparkle(w / 2 - 130, 120, 1, '#FFD84D', 0.6);
      const k = Math.max(h.hun.length, h.eum.length) > 2 ? 1.0 : 1.2;
      s += `<g class="${pop ? 'hpop' : ''}">` + hunEum(w / 2, 318, h.hun, h.eum, k) + '</g>';
      s += T(w / 2, 446, he(ch), 34, INK);
      return s;
    },
    right: (w) => {
      let s = `<rect x="24" y="24" width="${r(w - 48)}" height="230" rx="24" fill="#FFF6D6"/>` + note(56, 82, 1, '#FF8A5B') + note(w - 60, 70, 0.9, '#5AAEF0');
      s += T(w / 2, 72, `${ch} 노래`, 26, '#A86F3A');
      s += T(w / 2, 128, h.chant, 28, INK);
      s += `<text x="${r(w / 2)}" y="190" text-anchor="middle" font-size="${h.hun.length > 2 ? 34 : 40}" class="h"><tspan fill="${MEAN}">${h.hun}</tspan><tspan fill="${SOUND}"> ${h.eum}</tspan><tspan fill="${INK}">!  </tspan><tspan fill="${MEAN}">${h.hun}</tspan><tspan fill="${SOUND}"> ${h.eum}</tspan><tspan fill="${INK}">!</tspan></text>`;
      s += T(w / 2, 232, '♪ 따라 불러 봐요', 20, SUB);
      const bw = (w - 84) / 2;
      s += pill(30, 278, bw, 62, MEAN, '#1F8A50', speaker(70, 306, 1.1) + T(30 + bw / 2 + 20, 318, `뜻: ${h.hun}`, 24, '#FFFFFF'));
      s += pill(54 + bw, 278, bw, 62, SOUND, '#D95E16', speaker(94 + bw, 306, 1.1) + T(54 + bw * 1.5 + 20, 318, `소리: ${h.eum}`, 24, '#FFFFFF'));
      hit('mean', 30, 272, bw, 74); hit('sound', 54 + bw, 272, bw, 74);
      s += pento(30, 360, 64) + bubble(118, 380, w - 330, 60, '같이 불러 볼까?', 22);
      s += bigBtn(w - 190, 382, 160, 58, GREEN, GREEN_SH, '다음', '');
      hit('next', w - 190, 376, 160, 70);
      return s;
    },
  });
}

/** ③ 찾기: 그림 속 숨은 한자 (6자리 중 정답 자리 targets) */
export type FindState = { spots: string[]; found: number[]; wrong: number; tip: string };
export function findScreen(P, ch, u, st: FindState) {
  const c = chColor(u), total = st.spots.filter((x) => x === ch).length;
  return problem(P, {
    title: titleOf(ch, u), kind: 'pond', step: 3, q: `그림 속에 숨은 |${ch}|${josaObj(ch)} 모두 찾아 봐!`,
    left: (w) => {
      let s = `<defs><clipPath id="fsc${w | 0}"><rect x="14" y="14" width="${r(w - 28)}" height="447" rx="22"/></clipPath></defs><g clip-path="url(#fsc${w | 0})">`;
      s += `<rect x="14" y="14" width="${r(w - 28)}" height="447" fill="#D8F1FA"/><rect x="14" y="300" width="${r(w - 28)}" height="170" fill="${POND}"/>`;
      s += cloud(w * 0.14, 64, 1) + cloud(w * 0.62, 50, 1.2);
      s += `<path d="M14 110 Q${w / 2} 150 ${w - 14} 110" stroke="#8C6A4A" stroke-width="2.4" fill="none"/>`;
      const P6 = spotPos(w);
      st.spots.forEach((x, i) => {
        const [sx, sy, kind] = P6[i], shake = i === st.wrong ? 'hshake' : '';
        s += `<g class="${shake}">`;
        if (kind === 'lantern') s += lantern(sx, sy, 1.25, x);
        else if (kind === 'kite') s += kite(sx, sy, 1.05, x);
        else s += pad(sx, sy, 66) + HJ(sx, sy + 12, x, 40, '#2F8A50');
        s += '</g>';
        hit('s' + i, sx - 50, sy - 52, 100, 100);
      });
      s += `</g>`;
      st.found.forEach((i) => { const [sx, sy] = P6[i]; s += `<g class="hring"><circle cx="${r(sx)}" cy="${r(sy)}" r="44" fill="none" stroke="${GREEN}" stroke-width="6"/><circle cx="${r(sx)}" cy="${r(sy)}" r="50" fill="none" stroke="#FFFFFF" stroke-width="3" opacity=".8"/></g>`; });
      if (st.wrong >= 0) { const [sx, sy] = P6[st.wrong]; s += `<circle cx="${r(sx)}" cy="${r(sy)}" r="44" fill="none" stroke="#FF8A6B" stroke-width="4" stroke-dasharray="8 6"/>`; }
      return s;
    },
    right: (w) => {
      let s = T(w / 2, 66, `찾은 ${ch}`, 28, '#2F6F7E');
      const n = total, tw = 92, gap = (w - n * tw) / (n + 1);
      for (let i = 0; i < n; i++) { const cx = gap + tw / 2 + i * (tw + gap); s += i < st.found.length ? `<g class="hin">${hjCard(cx, 150, tw, ch, c, { sh: '#F2C7B0' })}</g>` + check(cx + tw * 0.4, 150 - tw * 0.4, 14) : `<rect x="${r(cx - tw / 2)}" y="${150 - tw / 2}" width="${tw}" height="${tw}" rx="18" fill="#F4F8F6" stroke="#D6E6DE" stroke-width="3" stroke-dasharray="8 6"/>` + T(cx, 162, '?', 34, '#C2D6CC'); }
      s += T(w / 2, 248, st.found.length >= n ? '다 찾았어요!' : `${st.found.length}개 찾았어요 · ${n - st.found.length}개 더!`, 24, SUB);
      if (st.tip) s += `<rect x="30" y="270" width="${r(w - 60)}" height="64" rx="18" fill="#FFF0EC"/>` + T(w / 2, 312, st.tip, 21, '#C0566C');
      s += helper(w, st.found.length >= n ? ['와, 다 찾았다!', '잘했어!'] : [HANJA[ch].tip.length > 14 ? '모양을 잘 보고' : HANJA[ch].tip, HANJA[ch].tip.length > 14 ? '하나씩 찾아 봐' : '잘 찾아 봐'], 362);
      return s;
    },
  });
}
function spotPos(w) {
  return [[w * 0.2, 170, 'lantern'], [w * 0.45, 184, 'lantern'], [w * 0.8, 160, 'kite'], [w * 0.18, 380, 'pad'], [w * 0.5, 404, 'pad'], [w * 0.82, 376, 'pad']];
}

/** ③ (2단원) 개수만큼 연꽃 */
export type ChoiceState = { opts: any[]; wrong: number; right: number; tip: string };
export function countScreen(P, ch, u, st: ChoiceState) {
  const c = chColor(u), h = HANJA[ch];
  return problem(P, {
    title: titleOf(ch, u), kind: 'pond', step: 3, color: UC[1][0], colorSh: UC[1][1], q: `|${ch}|(${he(ch)})만큼 연꽃이 핀 연잎을 골라 봐!`, hl: UC[1][1],
    left: (w) => {
      let s = `<rect x="14" y="14" width="${r(w - 28)}" height="447" rx="22" fill="#EAF4FF"/>`;
      s += `<g class="hbob">` + hjCard(w / 2, 170, 200, ch, c, { sh: '#BFDDF7' }) + `</g>`;
      s += hunEum(w / 2, 320, h.hun, h.eum, h.hun.length > 2 ? 1 : 1.1);
      s += T(w / 2, 446, '연꽃을 하나씩 세어 봐요', 22, SUB);
      return s;
    },
    right: (w) => {
      // 보기 4개를 2×2로 크게 (연꽃을 세기 쉽게, 한 줄에 5송이까지)
      const cw = (w - 90) / 2, chh = 112; let s = '';
      st.opts.forEach((n, i) => {
        const x = 30 + (i % 2) * (cw + 30), y = 22 + Math.floor(i / 2) * (chh + 22), sel = i === st.right, bad = i === st.wrong, cx = x + cw / 2;
        s += `<g class="${bad ? 'hshake' : ''}"><rect x="${r(x)}" y="${y + 6}" width="${r(cw)}" height="${chh}" rx="22" fill="${sel ? '#7FD69A' : bad ? '#F5B7A6' : '#CFE3DA'}"/><rect x="${r(x)}" y="${y}" width="${r(cw)}" height="${chh}" rx="22" fill="${sel ? '#E9FBEF' : bad ? '#FFF0EC' : '#FFFFFF'}" stroke="${sel ? GREEN : '#E2EEE9'}" stroke-width="${sel ? 5 : 3}"/>`;
        const rows = n > 5 ? 2 : 1, per = Math.ceil(n / rows), sp = Math.min(40, (cw - 30) / per), lh = rows > 1 ? 30 : 34;
        s += `<ellipse cx="${r(cx)}" cy="${y + chh - 22}" rx="${r(Math.min(cw / 2 - 14, per * sp / 2 + 18))}" ry="13" fill="${LEAF}"/>`;
        for (let k = 0; k < n; k++) { const row = Math.floor(k / per), col = k % per, cnt = row === rows - 1 ? n - per * (rows - 1) : per; s += lotus(cx + (col - (cnt - 1) / 2) * sp, y + chh - (rows > 1 ? (row ? 18 : 58) : 20), lh); }
        if (sel) s += check(x + cw - 14, y + 14, 15);
        s += '</g>';
        hit('c' + i, x, y, cw, chh);
      });
      if (st.tip) s += `<rect x="30" y="290" width="${r(w - 60)}" height="50" rx="18" fill="#FFF0EC"/>` + T(w / 2, 323, st.tip, 21, '#C0566C');
      s += helper(w, st.right >= 0 ? ['맞았어!', `${ch}${josaTopic(ch)} ${numKo(NUM[ch])}!`] : [`${ch}${josaTopic(ch)} 몇 개일까?`, '하나씩 세어 봐!'], 360);
      return s;
    },
  });
}
const NUMKO = ['', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉', '열'];
export const numKo = (n) => NUMKO[n] || String(n);

/** ③ (5단원) 달력에서 요일 한자 */
export function weekScreen(P, ch, u, st: ChoiceState, dates: number[]) {
  const di = WEEK.indexOf(ch), day = WEEK_KO[di];
  return problem(P, {
    title: titleOf(ch, u), kind: 'pond', step: 3, color: UC[4][0], colorSh: UC[4][1], q: `|${day}|요일의 "${day}"는 어떤 한자일까요?`, hl: '#E5604F',
    left: (w) => {
      let s = `<rect x="14" y="14" width="${r(w - 28)}" height="447" rx="22" fill="#EFFAF5"/>`;
      const cx0 = 40, cw = w - 80, top = 60;
      s += `<rect x="${cx0}" y="${top + 8}" width="${cw}" height="330" rx="22" fill="#BFE6D6"/><rect x="${cx0}" y="${top}" width="${cw}" height="330" rx="22" fill="#FFFFFF"/><rect x="${cx0}" y="${top}" width="${cw}" height="64" rx="22" fill="${UC[4][0]}"/><rect x="${cx0}" y="${top + 40}" width="${cw}" height="24" fill="${UC[4][0]}"/>`;
      s += T(cx0 + cw / 2, top + 44, '이번 주 달력', 26, '#FFFFFF');
      [0, 1].forEach((k) => { s += `<circle cx="${cx0 + 70 + k * (cw - 140)}" cy="${top}" r="10" fill="#8C6A4A"/>`; });
      const colW = cw / 7;
      WEEK_KO.forEach((d, i) => {
        const x = cx0 + colW * (i + 0.5), on = i === di, col = i === 6 ? RED : i === 5 ? '#3F8FD6' : INK;
        if (on) s += `<rect class="hglow" x="${r(x - colW / 2 + 4)}" y="${top + 74}" width="${r(colW - 8)}" height="244" rx="16" fill="#FFF2C2"/>`;
        s += T(x, top + 116, d, 28, col);
        s += on ? (st.right >= 0 ? `<g class="hring">${HJ(x, top + 150 + colW * 0.6, WEEK[i], colW * 0.62, col)}</g>` : `<rect x="${r(x - colW * 0.38)}" y="${top + 150}" width="${r(colW * 0.76)}" height="${r(colW * 0.76)}" rx="14" fill="#FFFFFF" stroke="#FFB020" stroke-width="4" stroke-dasharray="8 6"/>` + T(x, top + 150 + colW * 0.52, '?', colW * 0.5, '#FFB020'))
          : HJ(x, top + 150 + colW * 0.6, WEEK[i], colW * 0.62, col);
        s += T(x, top + 290, String(dates[i]), 20, '#A9B6C9');
      });
      return s;
    },
    right: (w) => {
      const sz = w > 600 ? 150 : 112;
      let s = choices(w, 4, 50, sz, (cx, cy, z, i) => HJ(cx, cy + z * 0.24, st.opts[i], z * 0.66, INK) + (i === st.right ? check(cx + z * 0.4, cy - z * 0.4, 16) : ''), st.right, st.wrong);
      if (st.tip) s += `<rect x="30" y="${50 + sz + 34}" width="${r(w - 60)}" height="70" rx="20" fill="#FFF0EC"/>` + T(w / 2, 50 + sz + 78, st.tip, 21, '#C0566C');
      s += helper(w, st.right >= 0 ? ['맞았어!', `${day}요일은 ${ch}(${he(ch)})`] : ['달력의 요일 순서를', '떠올려 봐!'], 330);
      return s;
    },
  });
}

/** ④ 쓰기: 쓰는 종이(획 안내)는 왼쪽 패널, 쓴 글씨는 화면이 따로 그림 (hit 'paper' = 종이 자리) */
export function writeScreen(P, ch, u, done, cur, ph = 'write', round = 0) {
  const h = HANJA[ch], c = chColor(u), n = h.strokes.length, fin = ph === 'done' || ph === 'again';
  return problem(P, {
    title: titleOf(ch, u), kind: 'pond', step: 4,
    q: ph === 'done' ? `|${ch}|${josaObj(ch)} 두 번 다 썼어요! 딩동댕~` : ph === 'again' ? `잘 썼어요! |한 번 더| 써 볼까?`
      : round ? `한 번 더! |${ch}|${josaObj(ch)} 순서대로 써 봐요 (${Math.min(cur, n - 1) + 1}번째 획)` : `|${ch}|${josaObj(ch)} 순서대로 써 봐요! (${Math.min(cur, n - 1) + 1}번째 획)`,
    left: (w) => {
      let s = `<rect x="14" y="14" width="${r(w - 28)}" height="447" rx="22" fill="#F2FAF6"/>`;
      s += writePaper(w / 2, 240, 330, h.strokes, done, fin ? -1 : cur, c);
      hit('paper', w / 2 - 165, 240 - 165, 330, 330);
      // 몇 번째 쓰기인지: 점 두 개 (다 쓴 번은 초록 체크)
      [0, 1].forEach((i) => {
        const x = w - 64 + i * 30, y = 44, got = i < round || (i === round && fin), now = i === round && !fin;
        s += `<circle cx="${r(x)}" cy="${y + 2}" r="12" fill="${got ? GREEN_SH : now ? YEL_SH : '#D5DDD9'}"/><circle cx="${r(x)}" cy="${y}" r="12" fill="${got ? GREEN : now ? YEL : '#E6ECE9'}"/>`
          + (got ? `<path d="M${r(x - 5)} ${y} l4 4 l7 -8" stroke="#FFFFFF" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` : T(x, y + 6, String(i + 1), 15, now ? '#7A4E00' : '#9AA8A2'));
      });
      s += T(w - 94, 50, '쓰기', 18, SUB, 'end');
      if (ph === 'again') s += `<g class="hin"><rect x="${r(w / 2 - 150)}" y="206" width="300" height="68" rx="34" fill="#FFFFFF" opacity=".96"/><rect x="${r(w / 2 - 150)}" y="206" width="300" height="68" rx="34" fill="none" stroke="${YEL}" stroke-width="4"/>` + T(w / 2, 251, '한 번 더 써 볼까?', 30, '#E0613A') + sparkle(w / 2 + 156, 204, 1, '#FFD84D') + '</g>';
      return s;
    },
    right: (w) => {
      let s = hjCard(76, 86, 92, ch, c, { sh: '#F2C7B0' }) + T(140, 82, he(ch), 30, INK, 'start') + T(140, 116, `모두 ${n}획`, 22, SUB, 'start');
      s += T(w / 2, 176, '쓰는 순서', 24, '#2F6F7E');
      const tw = Math.min(86, (w - 40) / n - 10), gap = (w - n * tw) / (n + 1);
      for (let i = 0; i < n; i++) { const cx = gap + tw / 2 + i * (tw + gap), hl = i === cur && !fin; s += miniHan(cx, 236, tw, h.strokes, i, hl) + T(cx, 236 + tw / 2 + 24, `${i + 1}`, 20, hl ? '#FF7A59' : SUB); }
      const say = ph === 'done' ? ['와, 두 번 다 썼다!', '도장 받으러 가자!'] : ph === 'again' ? ['와, 잘 썼다!', '한 번 더 써 볼까?'] : round && cur === 0 ? ['한 번 더!', '초록 점에서 출발!'] : ph === 'oops' ? ['길에서 벗어났어!', '여기서 다시 출발!'] : cur === 0 ? ['초록 점에서 출발!', '반짝이는 길을 따라가 봐'] : ['좋아!', `이제 ${cur + 1}번 획이야`];
      s += helper(w, say, 330);
      return s;
    },
  });
}
function writePaper(cx, cy, S, strokes, done, cur, c) {
  const k = S / 100, x0 = cx - S / 2, y0 = cy - S / 2;
  let g = `<rect x="${r(x0 - 14)}" y="${r(y0 - 8)}" width="${r(S + 28)}" height="${r(S + 28)}" rx="26" fill="${LEAF_SH}"/><rect x="${r(x0 - 14)}" y="${r(y0 - 14)}" width="${r(S + 28)}" height="${r(S + 28)}" rx="26" fill="${LEAF}"/>`
    + `<rect x="${r(x0)}" y="${r(y0)}" width="${S}" height="${S}" rx="14" fill="#FFFDF5"/>`
    + `<path d="M${r(cx)} ${r(y0 + 10)} V${r(y0 + S - 10)} M${r(x0 + 10)} ${r(cy)} H${r(x0 + S - 10)} M${r(x0 + 14)} ${r(y0 + 14)} L${r(x0 + S - 14)} ${r(y0 + S - 14)} M${r(x0 + S - 14)} ${r(y0 + 14)} L${r(x0 + 14)} ${r(y0 + S - 14)}" stroke="#F0D9D2" stroke-width="2" stroke-dasharray="6 6"/>`;
  g += `<g transform="translate(${r(x0)} ${r(y0)}) scale(${r(k * 1000) / 1000})">` + strokes.map((d) => `<path d="${d}" stroke="#E6E9EE" stroke-width="13" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
  for (let i = 0; i < done; i++) g += `<path d="${strokes[i]}" stroke="${c}" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${strokes[i]}" stroke="#FFFFFF" stroke-opacity=".35" stroke-width="3" fill="none" stroke-linecap="round" transform="translate(-1.5 -1.5)"/>`;
  if (cur >= 0 && cur < strokes.length) {
    const d = strokes[cur];
    g += `<path class="hglow" d="${d}" stroke="#FFE27A" stroke-width="16" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/><path d="${d}" stroke="#FF7A59" stroke-width="3.2" stroke-dasharray="6 5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    const e = pathAt(d, 1), b = (e.ang * Math.PI) / 180;
    const ax = e.x, ay = e.y, L = 7;
    g += `<path d="M${r(ax - Math.cos(b - 0.6) * L)} ${r(ay - Math.sin(b - 0.6) * L)} L${r(ax)} ${r(ay)} L${r(ax - Math.cos(b + 0.6) * L)} ${r(ay - Math.sin(b + 0.6) * L)}" stroke="#FF7A59" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  g += `</g>`;
  // 획 번호: 지금 획은 출발점에 초록 동그라미, 나머지는 작게
  strokes.forEach((d, i) => {
    const m = /M(-?[\d.]+) (-?[\d.]+)/.exec(d), px = x0 + +m[1] * k, py = y0 + +m[2] * k;
    if (i === cur) g += `<circle cx="${r(px)}" cy="${r(py)}" r="15" fill="${GREEN}"/><circle cx="${r(px)}" cy="${r(py)}" r="15" fill="none" stroke="#FFFFFF" stroke-width="3"/>` + T(px, py + 7, String(i + 1), 19, '#FFFFFF');
  });
  return g;
}
function miniHan(cx, cy, S, strokes, upto, hl) {
  const k = S / 100, x0 = cx - S / 2, y0 = cy - S / 2;
  let g = `<rect x="${r(x0)}" y="${r(y0)}" width="${r(S)}" height="${r(S)}" rx="${r(S * 0.16)}" fill="${hl ? '#FFF6D6' : '#F4F8F6'}"/>` + (hl ? `<rect x="${r(x0)}" y="${r(y0)}" width="${r(S)}" height="${r(S)}" rx="${r(S * 0.16)}" fill="none" stroke="${YEL}" stroke-width="3"/>` : '');
  g += `<g transform="translate(${r(x0 + S * 0.08)} ${r(y0 + S * 0.08)}) scale(${r(k * 0.84 * 1000) / 1000})">`;
  strokes.forEach((d, i) => { if (i <= upto) g += `<path d="${d}" stroke="${i === upto ? '#FF7A59' : INK}" stroke-width="11" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`; });
  return g + '</g>';
}

// ------------------------------------------------------------------ 보상: 도장 쾅 / 도장첩
export function stampClear(P, ch, fresh: boolean, count: number) {
  const W = P ? 1180 : 844, H = P ? 820 : 390, u = Math.max(0, unitOf(ch));
  let g = bgPond(W, H, P);
  const s = P ? 1 : 0.46;
  g += `<g transform="translate(${W / 2} 0) scale(${s}) translate(-590 0)">`;
  g += T(590, 130, fresh ? '한자를 익혔어요!' : '한 번 더 익혔어요!', 54, '#2F6F7E');
  g += `<rect x="330" y="186" width="520" height="460" rx="24" fill="#E8DCC8"/><rect x="330" y="176" width="520" height="460" rx="24" fill="#FFF9EE"/>`;
  g += `<path d="M370 600 H810" stroke="#EADBC2" stroke-width="3" stroke-dasharray="10 8"/>`;
  let rays = '';
  for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5 + 0.3, r1 = 150, r2 = 196; rays += `<path d="M${r(590 + Math.cos(a) * r1)} ${r(440 + Math.sin(a) * r1 * 0.8)} L${r(590 + Math.cos(a) * r2)} ${r(440 + Math.sin(a) * r2 * 0.8)}" stroke="#FFB020" stroke-width="9" stroke-linecap="round"/>`; }
  g += `<g class="hrays">${rays}</g>`;
  g += `<g class="hseal">${seal(590, 440, 210, ch, { rot: -5 })}</g>`;
  g += `<g class="hstool">${stampTool(590, 330, 150)}</g>`;
  g += `<g class="hkwang"><text x="380" y="300" font-size="66" class="h" fill="${RED}" transform="rotate(-12 380 300)">쾅!</text></g>`;
  g += sparkle(380, 380, 1.6) + sparkle(820, 470, 1.4, '#FF8FA3', 0.5);
  g += T(590, 700, `${ch} 도장 · ${he(ch)}`, 36, INK);
  g += T(590, 750, `모은 도장 ${count}개`, 26, SUB);
  g += `</g>`;
  if (P) {
    g += pento(70, 560, 120, 'hbob') + bubble(30, 460, 250, 70, fresh ? '도장 하나 더 모았다!' : '또 찍었다!', 22, 'down');
    g += bigBtn(760, 726, 210, 66, YEL, YEL_SH, '도장첩 보기', '') + bigBtn(990, 726, 160, 66, GREEN, GREEN_SH, '계속하기', '');
    hit('book', 760, 720, 210, 76); hit('go', 990, 720, 160, 76);
  } else {
    g += pento(24, 250, 64) + bigBtn(596, 318, 116, 44, YEL, YEL_SH, '도장첩', '') + bigBtn(722, 318, 100, 44, GREEN, GREEN_SH, '계속', '');
    hit('book', 596, 312, 116, 56); hit('go', 722, 312, 100, 56);
  }
  return g;
}

export function stampBook(P, tab, learned: Record<string, unknown>) {
  const W = P ? 1180 : 844, H = P ? 820 : 390;
  const total = new Set(UNITS.flatMap((u) => u.list)).size, have = Object.keys(learned).length;
  let g = bgPond(W, H, P) + topBar(P, '내 한자 도장첩', `도장 ${have} / ${total}`);
  const book = (w, h) => {
    let s = '';
    UNITS.forEach((u, i) => {
      const k = P ? 1 : 1.9, tw = P ? 150 : (w - 80) / 5 - 10, x = 40 + i * (tw + (P ? 8 : 10)), th = 44 * k;
      s += `<rect x="${r(x)}" y="${r(52 - th)}" width="${r(tw)}" height="${r(th)}" rx="${14 * k}" fill="${i === tab ? UC[i][0] : '#E5F1EC'}"/>` + T(x + tw / 2, 52 - th / 2 + 8 * k, u.name, 21 * k, i === tab ? '#FFFFFF' : '#5E8A7B');
      hit('t' + i, x, 52 - th - 6, tw, th + 12);
    });
    const bx = 30, bw = w - 60, by = 66, bh = h - 86;
    s += `<rect x="${bx}" y="${by + 10}" width="${bw}" height="${bh}" rx="26" fill="#B5473A"/><rect x="${bx + 10}" y="${by}" width="${bw / 2 - 12}" height="${bh}" rx="20" fill="#FFF9EE"/><rect x="${bx + bw / 2 + 2}" y="${by}" width="${bw / 2 - 12}" height="${bh}" rx="20" fill="#FFF9EE"/><path d="M${bx + bw / 2 - 5} ${by + 8} V${by + bh - 8}" stroke="#E2CDB0" stroke-width="3"/>`;
    const list = UNITS[tab].list, per = 6;
    list.forEach((ch, i) => {
      const page = i < per ? 0 : 1, k = i % per, col = k % 3, row = Math.floor(k / 3);
      const pw = bw / 2 - 12, px = page ? bx + bw / 2 + 2 : bx + 10, cx = px + pw * (0.19 + col * 0.31), cy = by + 110 + row * (bh / 2 - 10), sz = Math.min(118, pw * 0.25);
      const got = learned[ch] != null;
      s += got ? seal(cx, cy, sz, ch, { rot: (i % 3) * 3 - 4 }) + T(cx, cy + sz / 2 + (P ? 34 : 50), he(ch), P ? 22 : 36, '#7A5A3A') : seal(cx, cy, sz, '', { empty: true }) + T(cx, cy + 12, '?', 40, '#E2CDB0');
    });
    s += `<g transform="translate(${bx + bw - 40} ${by + bh - 60})">${stampTool(0, 0, 70)}</g>`;
    return s;
  };
  if (P) g += inPX(40, 150, 1, () => `<g transform="translate(40 150)">${book(1100, 640)}</g>`);
  else g += inPX(14, 112, 0.47, () => `<g transform="translate(14 112) scale(.47)">${book(1740, 570)}</g>`);
  return g;
}

// ------------------------------------------------------------------ 만두 가게: 낱말 / 합체 / 다 빚음
export type WordProb = { ch: string; opts: [string, string | null][]; ans: number };
export function wordScreen(P, p: WordProb, idx, n, st: { wrong: number; right: number }) {
  const ch = p.ch, h = HANJA[ch], u = Math.max(0, unitOf(ch));
  return problem(P, {
    bg: 'shop', title: '낱말 만두', kind: 'shop', step: idx, total: n, color: RED, colorSh: RED_SH, leftSh: '#E8CFAE', rightSh: '#E8CFAE',
    q: `|${ch}|(${he(ch)})${josa(ch)} 숨어 있는 낱말을 골라 봐!`,
    left: (w) => {
      let s = `<rect x="14" y="14" width="${r(w - 28)}" height="447" rx="22" fill="#FFF7EA"/>`;
      s += steamer(w / 2, 330, 300, 2, 'none', '') + `<g class="hbob">` + dumpling(w / 2, 214, 200, ch, chColor(u)) + `</g>`;
      s += steam(w / 2 - 70, 120, 1.2) + steam(w / 2 + 60, 112, 1.2, 0.9);
      s += hunEum(w / 2, 372, h.hun, h.eum, 0.95);
      return s;
    },
    right: (w) => {
      const sz = w > 600 ? 150 : 112;
      let s = choices(w, 4, 50, sz, (cx, cy, z, i) => {
        const [word, hj] = p.opts[i], fs = Math.min(z * 0.26, (z * 0.86) / Math.max(2, word.length));
        let t = `<circle cx="${r(cx)}" cy="${r(cy - z * 0.12)}" r="${r(z * 0.2)}" fill="${['#FFE3D6', '#E3F1FF', '#E6F7E9', '#F3E8FF'][i]}"/>` + dumpling(cx, cy - z * 0.02, z * 0.34, '', INK, { face: true });
        t += T(cx, cy + z * 0.33, word, fs, INK);
        if (i === st.right && hj) t += `<rect x="${r(cx - z * 0.42)}" y="${r(cy - z * 0.5 - 30)}" width="${r(z * 0.84)}" height="34" rx="17" fill="${RED}"/>` + HJ(cx, cy - z * 0.5 - 4, hj, 22, '#FFFFFF') + check(cx + z * 0.42, cy - z * 0.42, 16);
        return t;
      }, st.right, st.wrong);
      s += `<rect x="30" y="${w > 600 ? 236 : 196}" width="${r(w - 60)}" height="70" rx="20" fill="#FFF6D6"/>` + T(w / 2, w > 600 ? 280 : 240, st.right >= 0 ? `${p.opts[p.ans][0]}(${p.opts[p.ans][1]})에 ${ch}${josa(ch)} 숨어 있어요!` : `"${h.eum}" 소리가 들어 있는 낱말!`, 21, '#A86F3A');
      s += helper(w, st.right >= 0 ? ['맞았어!', '만두 하나 완성!'] : st.wrong >= 0 ? ['다시 골라 볼까?', `"${h.eum}" 소리를 찾아 봐`] : ['소리 내어 읽어 보면', '찾을 수 있어!'], w > 600 ? 330 : 320);
      return s;
    },
  });
}
export type MergeProb = { m: Merge; opts: string[]; ans: number };
export function mergeScreen(P, p: MergeProb, idx, n, st: { wrong: number; right: number }) {
  const m = p.m, done = st.right >= 0;
  return problem(P, {
    bg: 'shop', title: '합체 만두', kind: 'shop', step: idx, total: n, color: '#FFB020', colorSh: '#DE9206', leftSh: '#E8CFAE', rightSh: '#E8CFAE',
    q: `|${m.a}|${josa(m.a, '과', '와')} |${m.b}|${josa(m.b)} 합체하면 어떤 한자가 될까?`, hl: '#2F8A50',
    left: (w) => {
      let s = `<rect x="14" y="14" width="${r(w - 28)}" height="447" rx="22" fill="#FFF7EA"/>`;
      const y = 200;
      s += dumpling(w * 0.2, y, 130, m.a, '#2F8A50', {}) + T(w * 0.35, y - 30, '+', 64, '#A86F3A');
      s += dumpling(w * 0.5, y, 130, m.b, '#2F8A50', {}) + T(w * 0.65, y - 30, '=', 64, '#A86F3A');
      s += `<rect class="${done ? '' : 'hglow'}" x="${r(w * 0.8 - 76)}" y="${y - 120}" width="152" height="140" rx="28" fill="#FFE27A"/><rect x="${r(w * 0.8 - 66)}" y="${y - 110}" width="132" height="120" rx="24" fill="#FFFFFF" stroke="#FFB020" stroke-width="4" ${done ? '' : 'stroke-dasharray="10 7"'}/>`;
      s += done ? `<g class="hring">${HJ(w * 0.8, y - 14, m.r, 88, '#2F8A50')}</g>` : T(w * 0.8, y - 26, '?', 64, '#FFB020');
      s += `<rect x="40" y="340" width="${r(w - 80)}" height="90" rx="22" fill="#FFFFFF"/>` + T(w / 2, 396, done ? `${m.r} · ${m.hun} ${m.eum}` : `${he(m.a)} + ${he(m.b)}`, 26, INK);
      return s;
    },
    right: (w) => {
      const sz = w > 600 ? 150 : 112;
      let s = choices(w, 4, 60, sz, (cx, cy, z, i) => HJ(cx, cy + z * 0.24, p.opts[i], z * 0.66, '#2F8A50') + (i === st.right ? check(cx + z * 0.4, cy - z * 0.4, 16) : ''), st.right, st.wrong);
      s += T(w / 2, 60 + sz + 60, done ? m.say : '골라서 찜기에 쏙!', 22, SUB);
      s += helper(w, done ? ['합체 성공!', `${m.r}${josa(m.r, '은', '는')} ${m.hun} ${m.eum}`] : st.wrong >= 0 ? ['다시 골라 볼까?', '두 한자가 다 들어 있나 봐!'] : ['두 한자가 함께', '들어 있는 걸 찾아 봐!'], 330);
      return s;
    },
  });
}
export function shopDone(P, kind: 'word' | 'merge', made: string[]) {
  const W = P ? 1180 : 844, H = P ? 820 : 390;
  let g = bgShop(W, H, P);
  const s = P ? 1 : 0.46;
  g += `<g transform="translate(${W / 2} 0) scale(${s}) translate(-590 0)">`;
  g += T(590, 150, kind === 'word' ? '낱말 만두를 다 빚었어요!' : '합체 만두를 다 빚었어요!', 54, '#A86F3A');
  let inside = '';
  made.slice(0, 5).forEach((c, i) => { inside += dumpling(590 + (i - (Math.min(5, made.length) - 1) / 2) * 96, 470, 90, c, '#2F8A50'); });
  g += steamer(590, 560, 560, 2, 'up', inside) + steam(500, 360, 2) + steam(680, 350, 2, 0.8) + sparkle(330, 330, 1.6) + sparkle(860, 300, 1.4, '#FF8FA3', 0.5);
  g += `</g>`;
  if (P) {
    g += pento(70, 560, 120, 'hbob') + bubble(30, 460, 250, 70, '냠냠, 맛있겠다!', 22, 'down');
    g += bigBtn(760, 726, 210, 66, YEL, YEL_SH, '한 번 더', '') + bigBtn(990, 726, 160, 66, RED, RED_SH, '가게로', '');
    hit('again', 760, 720, 210, 76); hit('go', 990, 720, 160, 76);
  } else {
    g += pento(24, 250, 64) + bigBtn(596, 318, 116, 44, YEL, YEL_SH, '한 번 더', '') + bigBtn(722, 318, 100, 44, RED, RED_SH, '가게로', '');
    hit('again', 596, 312, 116, 56); hit('go', 722, 312, 100, 56);
  }
  return g;
}

// ------------------------------------------------------------------ 다음 날 복습
export type ReviewProb = { ch: string; opts: string[]; ans: number };
export function reviewScreen(P, p: ReviewProb, i, n, st: { wrong: number; right: number }, dayLabel: string) {
  const u = Math.max(0, unitOf(p.ch));
  return problem(P, {
    title: '어제 친구 복습', kind: `복습 ${i + 1} / ${n}`, q: '어제 만난 친구, |기억나|? 이름을 골라 봐!', hl: TEAL_SH,
    left: (w) => {
      let s = `<rect x="14" y="14" width="${r(w - 28)}" height="447" rx="22" fill="#BFE9F7"/>` + cloud(w * 0.18, 70, 1) + cloud(w * 0.82, 60, 0.8);
      s += pad(w / 2, 360, 180) + lotus(w / 2 + 150, 350, 60) + lotus(w / 2 - 160, 356, 46, '#FFC2CF', '#FF9DB0');
      s += `<g class="hbob">` + hjCard(w / 2, 220, 220, p.ch, chColor(u), { sh: '#F2C7B0', ring: '#FFD84D' }) + `</g>` + sparkle(w / 2 + 130, 110, 1.3) + sparkle(w / 2 - 136, 140, 1, '#FFD84D', 0.6);
      s += `<rect x="${r(w / 2 - 120)}" y="400" width="240" height="44" rx="22" fill="#FFFFFF"/>` + T(w / 2, 430, dayLabel, 22, '#2F6F7E');
      return s;
    },
    right: (w) => {
      const bw = (w - 90) / 2, bh = 92; let s = '';
      p.opts.forEach((t, k) => {
        const x = 30 + (k % 2) * (bw + 30), y = 40 + Math.floor(k / 2) * (bh + 28), sel = k === st.right, bad = k === st.wrong;
        s += `<g class="${bad ? 'hshake' : ''}"><rect x="${r(x)}" y="${y + 6}" width="${r(bw)}" height="${bh}" rx="24" fill="${sel ? '#7FD69A' : bad ? '#F5B7A6' : '#CFE3DA'}"/><rect x="${r(x)}" y="${y}" width="${r(bw)}" height="${bh}" rx="24" fill="${sel ? '#E9FBEF' : bad ? '#FFF0EC' : '#FFFFFF'}" stroke="${sel ? GREEN : '#E2EEE9'}" stroke-width="${sel ? 5 : 3}"/>` + T(x + bw / 2, y + bh / 2 + 12, t, 34, INK) + (sel ? check(x + bw - 14, y + 14, 15) : '') + '</g>';
        hit('c' + k, x, y, bw, bh);
      });
      s += T(w / 2, 300, st.right >= 0 ? '맞았어! 잘 기억했네' : '생각이 안 나면 그림을 떠올려 봐요', 21, SUB);
      s += helper(w, st.right >= 0 ? ['기억했구나!', '최고야!'] : [`${HANJA[p.ch].chant.split(' ').slice(0, 2).join(' ')}…`, '노래 기억나?'], 330);
      return s;
    },
  });
}
