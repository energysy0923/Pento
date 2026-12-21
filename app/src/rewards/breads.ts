// The 30 bread friends: one for each 셈 빵집 unit and level (6 x 5).
// Each is drawn with its bottom centre at 0,0 and is about 100 wide, 80 tall.
// Glossy style with Pento eyes (C안, 0.85x) that blink, look around and talk — drawings in ./breadArt.ts
// (ported from design/generators/breadgloss.js), motion in ./breads.css.
import { r } from '../problems/kit';
import { chosenBread, isCleared } from '../store';
import { RAW } from './breadArt';
import { gslice } from '../problems/art/toast';
import './breads.css';

type Bread = { name: string; g: () => string };
export const BREADS: Record<string, Bread> = RAW;

/** bread key for each 셈 빵집 unit (row) and level (column) */
export const BREAD_GRID: string[][] = [
  ['sik', 'danpat', 'melon', 'sora', 'donut'],
  ['morning', 'bagel', 'salt', 'roll', 'twist'],
  ['jjin', 'pizza', 'hotdog', 'pumpkin', 'cheese'],
  ['baguette', 'croissant', 'pretzel', 'waffle', 'madeleine'],
  ['cupcake', 'muffin', 'eggtart', 'cookie', 'macaron'],
  ['choux', 'pancake', 'bungeo', 'churros', 'cake'],
];

export const breadAt = (x: number, y: number, k: number, key: string) => `<g transform="translate(${r(x)} ${r(y)}) scale(${r(k * 1000) / 1000})">${BREADS[key].g()}</g>`;
export const breadShadow = (x: number, y: number, k: number, key: string) => `<g style="filter: brightness(0); opacity: .14">${breadAt(x, y, k, key)}</g>`;
/** white silhouette with a thin caramel edge: a bread not baked yet / already eaten (problem screen) */
export const breadOutline = (x: number, y: number, k: number, key: string) => {
  const e = r(Math.max(1.2, Math.min(2.4, 8 * k)) * 10) / 10;
  return `<g style="filter: brightness(0) invert(1) drop-shadow(${e}px 0 0 #C98A4E) drop-shadow(-${e}px 0 0 #C98A4E) drop-shadow(0 ${e}px 0 #C98A4E) drop-shadow(0 -${e}px 0 #C98A4E)" opacity=".95">${breadAt(x, y, k, key)}</g>`;
};

/** which unit and level gives this bread */
export const breadWhere = (key: string): [number, number] | null => {
  for (let u = 0; u < 6; u++) { const l = BREAD_GRID[u].indexOf(key); if (l >= 0) return [u, l]; }
  return null;
};
export const breadOwned = (key: string) => { const w = breadWhere(key); return !!w && isCleared('op', w[0], w[1]); };
/** the bread that shows up in 셈 빵집 problems: the one picked on the shelf (if baked), else 식빵 */
export const problemBread = () => { const k = chosenBread(); return k && BREADS[k] && breadOwned(k) ? k : 'sik'; };

/** true when the Korean word ends in a final consonant (받침) */
export const hasBatchim = (w: string) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return c >= 0 && c <= 11171 && c % 28 !== 0; };
/** "식빵은/이/을/과" → the picked bread's name with the right particle */
export function swapBreadName(s: string, name: string) {
  if (name === '식빵') return s;
  const b = hasBatchim(name), P: Record<string, string> = { 은: b ? '은' : '는', 이: b ? '이' : '가', 을: b ? '을' : '를', 과: b ? '과' : '와' };
  return s.replace(/식빵(은|이|을|과)?/g, (_m, p?: string) => name + (p ? P[p] : ''));
}

/** measured size of each drawing ([width, height] at scale 1, pretzel incl. its thick stroke), 2026-12-21 */
const SIZE: Record<string, [number, number]> = { sik: [90, 93], danpat: [98, 84], melon: [100, 83], sora: [103, 85], donut: [104, 94], morning: [92, 77], bagel: [102, 71], salt: [113, 77], roll: [117, 79], twist: [108, 76], jjin: [94, 86], pizza: [106, 67], hotdog: [116, 81], pumpkin: [102, 95], cheese: [104, 75], baguette: [135, 81], croissant: [138, 77], pretzel: [124, 100], waffle: [96, 99], madeleine: [100, 73], cupcake: [88, 115], muffin: [93, 85], eggtart: [104, 67], cookie: [84, 91], macaron: [100, 88], choux: [110, 88], pancake: [104, 85], bungeo: [114, 79], churros: [127, 84], cake: [104, 97] };
/** scale that makes a bread take about the same room as a 식빵 slice (≈90 wide, ≤110 tall), so rows and plates keep their spacing */
export const breadFit = (key: string) => { const [w, h] = SIZE[key] || [100, 85]; return Math.min(0.95, 90 / w, 108 / h); };

/** 셈 빵집 화면의 빵 그림 (그 화면의 식빵 자리 하나, 바닥 가운데 0,0 · 식빵 한 조각 크기): 도감에서 고른 빵, 아니면 식빵 (2026-12-21) */
// kept per bread so re-renders do not restart the face animations
const SB: Record<string, string> = {};
export const subjectBreadInner = () => { const k = problemBread(); return (SB[k] ??= k === 'sik' ? gslice(0, 0, 1) : breadAt(0, 0, breadFit(k), k)); };
