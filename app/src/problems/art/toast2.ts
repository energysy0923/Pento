// @ts-nocheck
// Ported from design/generators/toast2.js (bread drawings).
// 식빵 — drawn to match the user's reference loaf illustration (heavy outline, cream crumb, three-hump crown)
const OL = '#2A1F1A';
const C = { crumb: '#FCEFD3', pore: '#F0CE96', rim: '#E7A957', side: '#EBA548', sideD: '#D98B34', crown1: '#DA8836', crown2: '#BF6A24', seam: '#9C5419', hi: '#F2B566', sl: '#C9792F', slD: '#B5671F' };
const SL = [[-40, 0], 'V', -50, [[-56, -54], [-58, -84], [-36, -90]], [[-22, -102], [22, -102], [36, -90]], [[58, -84], [56, -54], [40, -50]], 'V', 0];
const f = (n) => Math.round(n * 100) / 100;
// affine map for a slice face: x -> u, y -> v, plus origin o
const mk = (u, v, o) => (x, y) => [f(o[0] + u[0] * x + v[0] * y), f(o[1] + u[1] * x + v[1] * y)];
const slicePath = (T, inset = 0) => {
  const k = 1 - inset; const P = (x, y) => T(x * k, (y + 50) * k - 50 + (inset ? -inset * 10 : 0));
  const p = (q) => P(q[0], q[1]).join(' ');
  return `M${p([-40, 0])} L${p([-40, -50])} C${p([-56, -54])} ${p([-58, -84])} ${p([-36, -90])} C${p([-22, -102])} ${p([22, -102])} ${p([36, -90])} C${p([58, -84])} ${p([56, -54])} ${p([40, -50])} L${p([40, 0])} Z`;
};
const domePath = (T) => { const p = (q) => T(q[0], q[1]).join(' '); return `M${p([-36, -90])} C${p([-22, -102])} ${p([22, -102])} ${p([36, -90])} C${p([58, -84])} ${p([56, -54])} ${p([40, -50])}`; };
const domeRev = (T) => { const p = (q) => T(q[0], q[1]).join(' '); return `L${p([40, -50])} C${p([56, -54])} ${p([58, -84])} ${p([36, -90])} C${p([22, -102])} ${p([-22, -102])} ${p([-36, -90])}`; };
const pores = (T, pts, r = 1) => pts.map(([x, y, s]) => { const [px, py] = T(x, y); return `<ellipse cx="${px}" cy="${py}" rx="${f(s * r * 1.25)}" ry="${f(s * r)}" fill="${C.pore}"/>`; }).join('');
const PP = [[-24, -70, 2.4], [-6, -80, 1.6], [14, -72, 2.2], [26, -58, 1.6], [-20, -44, 1.8], [2, -52, 2.6], [20, -36, 2], [-26, -22, 1.6], [-4, -26, 2], [16, -14, 1.6], [-12, -8, 1.4], [28, -82, 1.4]];
const SW = 4.2;

// ---- whole loaf (cut face front-left, side running back-right) ----
function loaf(x = 0, y = 0, s = 1, n = 3, mug = '') {
  const seps = Array.from({ length: n - 1 }, (_, i) => (i + 1) / n), his = Array.from({ length: n }, (_, i) => (i + 0.5) / n);
  const F = mk([1, 0.14], [0, 1.12], [0, 0]);          // cut face
  const L = n === 2 ? [60, -30] : [80, -40];                                       // length of the loaf
  const B = (px, py) => { const q = F(px, py); return [f(q[0] + L[0]), f(q[1] + L[1])]; };
  const Bt = (t) => (px, py) => { const q = F(px, py); return [f(q[0] + L[0] * t), f(q[1] + L[1] * t)]; };
  const j = (q) => q.join(' ');
  let g = '<defs><linearGradient id="lcr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + C.crown1 + '"/><stop offset="1" stop-color="' + C.crown2 + '"/></linearGradient><linearGradient id="lsd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + C.side + '"/><stop offset="1" stop-color="' + C.sideD + '"/></linearGradient></defs>';
  // outer silhouette first (heavy outline), drawn as the union of side + crown + face
  const side = `M${j(F(40, 0))} L${j(B(40, 0))} L${j(B(40, -50))} L${j(F(40, -50))} Z`;
  const crown = domePath(F) + ' ' + domeRev(B).replace(/^L/, 'L') + ' Z';
  const face = slicePath(F);
  g += `<g stroke="${OL}" stroke-width="${SW * 2}" stroke-linejoin="round" fill="${OL}"><path d="${side}"/><path d="${crown}"/><path d="${face}"/></g>`;
  g += `<path d="${side}" fill="url(#lsd)"/>`;
  g += pores((px, py) => B(px * 0 + 40, py), []);
  [[0.3, -30], [0.55, -14], [0.75, -38], [0.4, -44], [0.85, -20]].forEach(([t, yy]) => { const q = Bt(t)(40, yy); g += `<ellipse cx="${q[0]}" cy="${q[1]}" rx="2" ry="1.4" fill="#D9913E"/>`; });
  g += `<path d="${crown}" fill="url(#lcr)"/>`;
  seps.forEach((t) => { g += `<path d="${domePath(Bt(t))}" fill="none" stroke="${C.seam}" stroke-width="2.6" stroke-linecap="round"/>`; });
  his.forEach((t) => { const T = Bt(t); g += `<path d="M${j(T(-20, -98))} C${j(T(-6, -103))} ${j(T(12, -102))} ${j(T(28, -94))}" fill="none" stroke="${C.hi}" stroke-width="4.5" stroke-linecap="round" opacity=".75"/>`; });
  // separation line between crown and side
  g += `<path d="M${j(F(40, -50))} L${j(B(40, -50))}" stroke="${C.seam}" stroke-width="2.2" opacity=".7"/>`;
  // cut face: thin crust rim + crumb + pores
  g += `<path d="${face}" fill="${C.rim}"/><path d="${slicePath(F, 0.07)}" fill="${C.crumb}"/>` + (mug ? `<g transform="matrix(1 0.14 0 1.12 0 0)">${mug}</g>` : pores(F, PP, 0.9));
  // overall bounding: put bottom-centre at the origin
  return `<g transform="translate(${x} ${y}) scale(${s}) translate(0 0)">${g}</g>`;
}

// ---- slice lying flat (dome to the back-left) ----
function lying(x = 0, y = 0, s = 1, thick = 13) {
  const F = mk([-0.1, 0.64], [1.3, 0.22], [0, 0]);
  const top = slicePath(F), down = (d) => d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (m, a, b) => a + ' ' + f(+b + thick));
  const bot = down(top);
  let g = `<g stroke="${OL}" stroke-width="${SW * 2}" stroke-linejoin="round" fill="${OL}"><path d="${bot}"/><path d="${top}"/></g>`;
  // side walls: fill between top and bottom by drawing intermediate copies
  for (let i = thick; i >= 0; i -= 1.5) g += `<path d="${down(top).replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (m, a, b) => a + ' ' + f(+b - thick + i))}" fill="${i > thick * 0.5 ? C.slD : C.sl}"/>`;
  g += `<path d="${top}" fill="${C.rim}"/><path d="${slicePath(F, 0.08)}" fill="${C.crumb}"/>${pores(F, PP.slice(0, 9), 0.8)}`;
  return `<g transform="translate(${x} ${y}) scale(${s}) translate(62 -2)">${g}</g>`;
}

// ---- standing slice, same palette ----
function slice(x = 0, y = 0, s = 1, inner = '', o = {}) {
  const F = mk([1, 0], [0, 1], [0, 0]), Bk = mk([1, 0], [0, 1], [10, -8]);
  const face = slicePath(F), back = slicePath(Bk);
  let g = `<g stroke="${OL}" stroke-width="${SW * 2}" stroke-linejoin="round" fill="${OL}"><path d="${back}"/><path d="M40 0 L50 -8 V-58 L40 -50 Z"/><path d="${face}"/></g>`;
  g += `<path d="${back}" fill="${C.sl}"/><path d="M40 0 L50 -8 V-58 L40 -50 Z" fill="${C.slD}"/>`;
  g += `<path d="${face}" fill="${C.rim}"/><path d="${slicePath(F, 0.08)}" fill="${C.crumb}"/>${o.pores === false ? '' : pores(F, PP, 1)}${inner}`;
  return `<g transform="translate(${x} ${y}) scale(${s})">${g}</g>`;
}
export { loaf, lying, slice, C, OL };
