// 글씨 공방: 숫자 0~9의 획 (100×140 상자, 쓰는 순서대로) — design/generators/writing.js와 같은 길.
// 4·5·7은 두 획, 나머지는 한 획 (2026-12-21 사용자 결정).
export const DIG: Record<number, string[]> = {
  0: ['M50 10 C22 10 14 44 14 70 C14 100 24 130 50 130 C76 130 86 100 86 70 C86 44 78 10 50 10'],
  1: ['M50 12 V130'],
  2: ['M18 40 C20 18 36 9 52 9 C72 9 84 22 84 40 C84 62 62 82 18 130 H86'],
  3: ['M20 26 C28 13 40 9 52 9 C70 9 82 20 82 36 C82 54 66 66 46 66 C68 66 86 78 86 98 C86 118 70 131 50 131 C34 131 22 124 16 112'],
  4: ['M60 10 L14 96 H90', 'M66 40 V132'],
  5: ['M26 12 L22 64 C34 56 44 54 52 54 C72 54 86 70 86 92 C86 116 70 131 48 131 C34 131 22 126 16 116', 'M26 12 H82'],
  6: ['M76 18 C68 11 60 9 52 9 C28 9 16 40 16 82 C16 112 30 131 52 131 C72 131 86 116 86 96 C86 76 72 62 52 62 C36 62 22 72 16 86'],
  7: ['M14 14 H86', 'M86 14 L42 132'],
  8: ['M74 28 C70 15 60 9 50 9 C34 9 22 19 22 35 C22 52 38 60 50 68 C64 76 82 86 82 104 C82 122 68 131 50 131 C32 131 18 122 18 104 C18 86 36 76 50 68 C62 60 78 52 78 35 C78 32 76 30 74 28'],
  9: ['M80 40 C80 22 68 9 50 9 C32 9 18 22 18 42 C18 62 32 74 50 74 C66 74 80 62 80 42 V132'],
};

export type Pt = [number, number];

/** 경로를 점으로 바꾼다 (M L H V C, 절댓값만) */
export function samplePath(d: string, step = 1.5): Pt[] {
  const t = d.match(/[MLHVC]|-?\d*\.?\d+/g) || [];
  let i = 0, cmd = '', x = 0, y = 0;
  const pts: Pt[] = [];
  const num = () => +t[i++];
  while (i < t.length) {
    if (/[MLHVC]/.test(t[i])) cmd = t[i++];
    if (cmd === 'M') { x = num(); y = num(); pts.push([x, y]); cmd = 'L'; }
    else if (cmd === 'L' || cmd === 'H' || cmd === 'V') {
      const nx = cmd === 'V' ? x : num(), ny = cmd === 'H' ? y : num();
      const n = Math.max(1, Math.ceil(Math.hypot(nx - x, ny - y) / step));
      for (let k = 1; k <= n; k++) pts.push([x + (nx - x) * k / n, y + (ny - y) * k / n]);
      x = nx; y = ny;
    } else if (cmd === 'C') {
      const a = [num(), num(), num(), num(), num(), num()];
      const p0: Pt = [x, y], p1: Pt = [a[0], a[1]], p2: Pt = [a[2], a[3]], p3: Pt = [a[4], a[5]];
      const est = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) + Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) + Math.hypot(p3[0] - p2[0], p3[1] - p2[1]);
      const n = Math.max(2, Math.ceil(est / step));
      for (let k = 1; k <= n; k++) {
        const u = k / n, v = 1 - u;
        pts.push([v * v * v * p0[0] + 3 * v * v * u * p1[0] + 3 * v * u * u * p2[0] + u * u * u * p3[0], v * v * v * p0[1] + 3 * v * v * u * p1[1] + 3 * v * u * u * p2[1] + u * u * u * p3[1]]);
      }
      x = p3[0]; y = p3[1];
    } else i++;
  }
  return pts;
}

const SAMPLES = new Map<string, Pt[]>();
export const samples = (d: string) => { let s = SAMPLES.get(d); if (!s) SAMPLES.set(d, (s = samplePath(d))); return s; };

/** 경로 위 비율 f 지점과 방향(도) */
export function at(d: string, f: number) {
  const p = samples(d); const L = [0];
  for (let k = 1; k < p.length; k++) L.push(L[k - 1] + Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]));
  const want = L[L.length - 1] * f; let k = 1; while (k < p.length - 1 && L[k] < want) k++;
  const a = p[k - 1], b = p[k];
  return { x: b[0], y: b[1], ang: Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI };
}
export const startOf = (d: string) => samples(d)[0];
export const endOf = (d: string) => { const p = samples(d); return p[p.length - 1]; };

const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const nearest = (p: Pt, pts: Pt[]) => { let m = Infinity; for (const q of pts) { const d = dist(p, q); if (d < m) m = d; } return m; };

// ------------------------------------------------------------------ 획 따라가기 (레벨 1·2)
// 지금 쓸 획의 점들 중 앞으로 조금(WIN)까지만 찾아서, 길 위(tol 안)면 도달한 곳(reach)을 늘린다.
// 길에서 많이 벗어나면(off) 그 획만 지운다. 끝까지 가면 그 획 완성.
export type Follow = { reach: number; started: boolean };
export const TOL = { trace: 16, arrow: 19 };
const WIN = 26; // 점 개수(1.5 단위마다 하나): 앞으로 ~39 단위까지
const END_SLACK = 6;

/** 펜을 댄 곳이 시작해도 되는 곳인지 (획 처음, 또는 멈췄던 곳) */
export function canStart(stroke: string, f: Follow, p: Pt, tol: number) {
  const s = samples(stroke);
  return dist(p, s[f.reach]) <= tol * 1.6;
}
/** 한 점 움직임 → 'ok' | 'off' | 'done' */
export function follow(stroke: string, f: Follow, p: Pt, tol: number): 'ok' | 'off' | 'done' {
  const s = samples(stroke);
  let best = -1, bd = Infinity;
  for (let j = Math.max(0, f.reach - 12); j <= Math.min(s.length - 1, f.reach + WIN); j++) {
    const d = dist(p, s[j]);
    if (d < bd) { bd = d; best = j; }
  }
  if (bd <= tol) { if (best > f.reach) f.reach = best; }
  else if (bd > tol * 2.2) return 'off'; // 지금 쓰는 곳 근처에서 많이 벗어남 (다른 부분으로 건너뛰어도 벗어남)
  return f.reach >= s.length - 1 - END_SLACK ? 'done' : 'ok';
}
export const strokeLen = (stroke: string) => samples(stroke).length;

// ------------------------------------------------------------------ 혼자 쓰기 (레벨 3·4·5): 모양 겹침으로 판정
// 아이 글씨를 숫자 틀 크기·자리에 맞춘 뒤 (크기·위치가 달라도 괜찮게)
// cover = 숫자 길 중 글씨가 지나간 비율, prec = 글씨 중 숫자 길 가까이 있는 비율
export type Judge = { cover: number; prec: number; n: number };
export function judgeFree(d: number, ink: Pt[][]): Judge {
  const pts = ink.flat();
  if (pts.length < 6) return { cover: 0, prec: 0, n: pts.length };
  const tpl = DIG[d].flatMap((s) => samples(s));
  const box = (q: Pt[]) => { let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; for (const [x, y] of q) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } return { x0, y0, x1, y1, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 }; };
  const T = box(tpl), I = box(pts);
  // 높이 기준으로 맞춤(1처럼 폭이 없는 숫자도 되게), 너무 크게·작게는 못 바꿈
  const k = Math.max(0.55, Math.min(1.8, T.h / Math.max(1, I.h)));
  const kx = T.w > 30 && I.w > 8 ? Math.max(k * 0.7, Math.min(k * 1.4, T.w / I.w)) : k;
  const map = (q: Pt): Pt => [T.cx + (q[0] - I.cx) * kx, T.cy + (q[1] - I.cy) * k];
  const m = pts.map(map);
  // 너무 촘촘한 점은 덜어 냄
  const thin: Pt[] = [];
  for (const q of m) if (!thin.length || dist(q, thin[thin.length - 1]) >= 1.5) thin.push(q);
  const cover = tpl.filter((q) => nearest(q, thin) <= 18).length / tpl.length;
  const prec = thin.filter((q) => nearest(q, tpl) <= 22).length / thin.length;
  return { cover, prec, n: thin.length };
}
export const freePass = (j: Judge) => j.cover >= 0.8 && j.prec >= 0.75;
/** 분명히 다른 모양(글씨가 많은데 숫자 길에서 많이 벗어남) */
export const freeWrong = (j: Judge) => j.n >= 30 && j.prec < 0.6;
