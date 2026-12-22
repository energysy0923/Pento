// ================= 한글·영어·한자 마을 배경 =================
const VCSS = `
.vcloud{animation:vcloud 9s ease-in-out infinite}@keyframes vcloud{50%{transform:translate(30px,0)}}
.vbob{animation:vbob 1.8s ease-in-out infinite}@keyframes vbob{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}
.vsw{animation:vsw 2.6s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 0%}@keyframes vsw{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(6deg)}}
.vsmoke{animation:vsmoke 2.4s ease-out infinite;transform-box:fill-box;transform-origin:50% 100%}@keyframes vsmoke{0%{transform:translate(0,10px) scale(.6);opacity:0}30%{opacity:1}100%{transform:translate(6px,-22px) scale(1.2);opacity:0}}
.vfloat{animation:vfloat 3.4s ease-in-out infinite}@keyframes vfloat{0%,100%{transform:translate(0,0) rotate(-6deg)}50%{transform:translate(8px,-14px) rotate(6deg)}}
.vjump{animation:vjump 2.8s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}@keyframes vjump{0%,55%,100%{transform:translateY(0) rotate(0);opacity:0}62%{opacity:1}75%{transform:translateY(-38px) rotate(-25deg);opacity:1}90%{transform:translateY(0) rotate(-50deg);opacity:0}}
.vspin{animation:spin 14s linear infinite;transform-box:fill-box;transform-origin:50% 50%}@keyframes spin{to{transform:rotate(360deg)}}
.vplane{animation:vplane 7s ease-in-out infinite}@keyframes vplane{0%,100%{transform:translate(0,0)}50%{transform:translate(-40px,10px)}}
@media (prefers-reduced-motion: reduce){.vcloud,.vbob,.vsw,.vsmoke,.vfloat,.vjump,.vspin,.vplane{animation:none}}
`;
function scene(W, H) {
  const sy = H / 820, s = sy, X = (f) => r(f * W), Y = (v) => r(v * sy);
  const G = (x, y, k, inner, cls = '', st = '') => `<g${cls ? ` class="${cls}"` : ''}${st ? ` style="${st}"` : ''}><g transform="translate(${r(x)} ${r(y)}) scale(${r(k * 1000) / 1000})">${inner}</g></g>`;
  const sky = (id, c1, c2) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient><radialGradient id="vh"><stop offset="0" stop-color="#FFF6B0"/><stop offset=".6" stop-color="#FFE45C" stop-opacity=".5"/><stop offset="1" stop-color="#FFE45C" stop-opacity="0"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#${id})"/>`;
  const cloud = (fx, py, k, d = 0) => G(X(fx), Y(py), s * k, `<path d="M-50 10 C-64 10 -64 -14 -44 -12 C-42 -34 -10 -36 -4 -18 C6 -38 38 -32 36 -10 C56 -12 58 10 40 10 Z" fill="#FFFFFF" ${S(3)}/>`, 'vcloud', `animation-delay: -${d}s`);
  const sun = (fx, py, k) => { let rays = ''; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; rays += `<path d="M${r(Math.cos(a) * 64)} ${r(Math.sin(a) * 64)} L${r(Math.cos(a) * 80)} ${r(Math.sin(a) * 80)}" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`; } return G(X(fx), Y(py), s * k, `<g class="vspin">${rays}</g><circle r="50" fill="#FFD84D" ${S(3.5)}/>` + fc(0, -4, 1)); };
  const hill = (pts, c) => { const [a, b, c2, d] = pts; return `<path d="M0 ${Y(a)} C${X(0.25)} ${Y(b)} ${X(0.5)} ${Y(c2)} ${X(0.72)} ${Y(d)} S${X(0.95)} ${Y(b)} ${W} ${Y(a)} V${H} H0 Z" fill="${c}" ${S(3)}/>`; };
  const pathFork = (lx, rx, top, color = '#F6E2B8') => { const d = `M${X(0.5)} ${H} V${Y(660)} C${X(0.5)} ${Y(600)} ${X(lx + 0.06)} ${Y(560)} ${X(lx)} ${Y(top)} M${X(0.5)} ${Y(660)} C${X(0.5)} ${Y(600)} ${X(rx - 0.06)} ${Y(560)} ${X(rx)} ${Y(top)}`; return `<path d="${d}" stroke="${INK}" stroke-width="${r(34 * s)}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${color}" stroke-width="${r(27 * s)}" fill="none" stroke-linecap="round"/>`; };
  const halo = (fx, py, rr) => `<circle class="halo" cx="${X(fx)}" cy="${Y(py)}" r="${r(rr * s)}" fill="url(#vh)"/>`;
  const pill = (fx, py, txt, c, icon, cls = '') => { const w = txt.length * 25 + 66, h = 46; return G(X(fx), Y(py), s, `<rect x="${-w / 2 + 2}" y="${-h / 2 + 4}" width="${w}" height="${h}" rx="${h / 2}" fill="${INK}"/><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${h / 2}" fill="${c}" ${S(3)}/><circle cx="${-w / 2 + 25}" cy="0" r="16" fill="#FFFFFF" ${S(2.5)}/><text x="${-w / 2 + 25}" y="7" text-anchor="middle" font-size="19" class="h" fill="${INK}">${icon}</text><text x="${-w / 2 + 50}" y="8" font-size="24" class="h" fill="#FFFFFF" stroke="${INK}" stroke-width="2.6" paint-order="stroke">${txt}</text>`, cls); };
  const vsign = (fx, py, txt) => G(X(fx), Y(py), s, `<path d="M-46 0 V70 M46 0 V70" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><path d="M-46 0 V70 M46 0 V70" stroke="#B57847" stroke-width="7" stroke-linecap="round"/><rect x="-68" y="-34" width="136" height="62" rx="12" fill="#FFF8EC" ${S(3.5)}/><text y="8" text-anchor="middle" font-size="28" class="h" fill="${INK}">${txt}</text>`);
  const glyph = (fx, py, ch, c, k = 1, d = 0) => G(X(fx), Y(py), s * k, `<text y="0" text-anchor="middle" font-size="84" class="h" fill="${c}" stroke="${INK}" stroke-width="6" paint-order="stroke">${ch}</text>` + mf(0, -26, 1.3), 'ph', `animation-delay: ${d}s`);
  const flowers = (fx, py, n) => { let g = ''; const FC = ['#FF8FA3', '#FFC845', '#B79CF0', '#FF8A6B']; for (let i = 0; i < n; i++) { const x = i * 26 - n * 13, y = (i % 2) * 8; g += `<path d="M${x} ${y} V${y + 20}" stroke="#3F9B5A" stroke-width="3"/>` + [0, 72, 144, 216, 288].map((a) => `<circle cx="${r(x + Math.cos(a * Math.PI / 180) * 6)}" cy="${r(y + Math.sin(a * Math.PI / 180) * 6)}" r="5" fill="${FC[i % 4]}" stroke="${INK}" stroke-width="1.6"/>`).join('') + `<circle cx="${x}" cy="${y}" r="3.4" fill="#FFE14D" stroke="${INK}" stroke-width="1.4"/>`; } return G(X(fx), Y(py), s, g); };
  const pento = (fx, py, txt) => { const w = 70 * s, h = w * 170 / 120, x = X(fx) - w / 2, y = Y(py) - h; return `<g class="chefw" style="--sw: ${r(4 * s)}px"><g class="chef"><foreignObject x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${r(h)}" style="overflow: visible"><div xmlns="http://www.w3.org/1999/xhtml">${pentoSvg(r(w))}</div></foreignObject></g></g>` + G(x + w + 8 * s, y + 6 * s, s, `<g class="bubw"><rect x="0" y="0" width="160" height="44" rx="22" fill="#FFFFFF" ${S(3)}/><path d="M2 28 L-12 36 L6 16" fill="#FFFFFF" ${S(3)}/><rect x="3" y="16" width="8" height="13" fill="#FFFFFF"/><text x="80" y="29" text-anchor="middle" font-size="21" class="h" fill="${INK}">${txt}</text></g>`); };
  // hanok roof: base y 0, eaves upturned
  const roof = (w, h, c) => `<path d="M${-w / 2 - 26} 6 Q${-w / 2 - 6} 0 ${-w / 2 + 8} ${-h} H${w / 2 - 8} Q${w / 2 + 6} 0 ${w / 2 + 26} 6 Q0 -6 ${-w / 2 - 26} 6 Z" fill="${c}" ${S(3.5)}/>` + Array.from({ length: Math.floor(w / 22) }, (_, i) => { const x = -w / 2 + 14 + i * 22; return `<path d="M${x} ${-h + 6} Q${x * 1.08} ${-h / 2} ${x * 1.16} -2" stroke="${INK}" stroke-opacity=".35" stroke-width="2.5" fill="none"/>`; }).join('') + `<rect x="${-w / 2 + 2}" y="${-h - 10}" width="${w - 4}" height="12" rx="6" fill="${c}" ${S(3)}/>`;
  return { sy, s, X, Y, G, sky, cloud, sun, hill, pathFork, halo, pill, vsign, glyph, flowers, pento, roof };
}

// ---------- 도착 연출: 탈것이 들어와 멈추고, 장소를 고르면 떠남 ----------
const ACSS = `
.veh{transform:translate(var(--fx),var(--fy))}
.arr .veh{animation:vin 4.6s cubic-bezier(.25,.6,.3,1) .7s both}@keyframes vin{0%{transform:translate(var(--fx),var(--fy))}100%{transform:translate(0,0)}}
.rid{animation:ridb .5s ease-in-out infinite}.veh .twh{animation:spin .5s linear .7s 9}@keyframes ridb{50%{transform:translateY(-4px)}}
.ab1,.ab2,.ab3a,.ab3b,.ptr,.hia,.hib{opacity:0}
.arr .ab1{animation:bin .5s cubic-bezier(.3,1.6,.5,1) 5.3s both,bout .3s ease 7.3s forwards}
.arr .ab2{animation:bin .5s cubic-bezier(.3,1.6,.5,1) 7.6s both}
.arr .ptr{animation:vptr .9s ease-in-out 7.9s infinite alternate}.arr .pr2{animation-name:vptr2}@keyframes vptr{0%{opacity:1;transform:translateX(0)}100%{opacity:1;transform:translateX(-14px)}}@keyframes vptr2{0%{opacity:1;transform:translateX(0)}100%{opacity:1;transform:translateX(14px)}}
@keyframes bin{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}@keyframes bout{to{opacity:0}}
.pb{transform-box:fill-box;transform-origin:50% 100%;filter:drop-shadow(0 0 5px #FFF27A) drop-shadow(0 0 14px #FFD21F) drop-shadow(0 0 26px rgba(255,200,0,.55))}.arr .pb{animation:pbop 2.4s ease-in-out 7.9s infinite}.arr .pb2{animation-delay:9.1s}@keyframes pbop{0%,30%,100%{transform:translateY(0)}8%{transform:translateY(-12px) scale(1.03)}}
svg.arr.go{animation:none}.go .ab2,.go .ptr{animation:none;opacity:0}.go .pb{animation:none}
.go-a .ab3a,.go-b .ab3b,.go-a .hia,.go-b .hib{animation:bin .4s cubic-bezier(.3,1.6,.5,1) both}
.go .veh{animation:vleave 2.6s cubic-bezier(.5,0,.8,.6) 1.9s both}@keyframes vleave{0%{transform:translate(0,0)}100%{transform:translate(var(--lx),var(--ly))}}
.go-a .pb:not(.pb2),.go-b .pb2{animation:pbop .9s ease-in-out infinite}.vrays{animation:spin 14s linear infinite;transform-box:fill-box;transform-origin:50% 50%}.sunb{animation:vbob 3s ease-in-out infinite}.jsw{transform-box:fill-box;transform-origin:50% 100%;animation:jsw 1.6s ease-in-out infinite alternate}@keyframes jsw{from{transform:rotate(-5deg)}to{transform:rotate(5deg) translateY(-4px)}}.go .vhand{display:none}
.vpick{cursor:pointer;outline:none}
@media (prefers-reduced-motion: reduce){.arr .veh,.go .veh,.rid,.arr .ptr,.arr .pb,.vrays,.sunb{animation:none;transform:none}}
`;
const riderPento = (x, y, w) => `<g class="rid"><foreignObject x="${x - w / 2}" y="${y}" width="${w}" height="${r(w * 170 / 120)}" style="overflow: visible"><div xmlns="http://www.w3.org/1999/xhtml">${pentoSvg(w)}</div></foreignObject></g>`;
const riderGlyph = (x, y, ch, c, fs) => `<g class="rid" style="animation-delay: -.25s"><text x="${x}" y="${y}" text-anchor="middle" font-size="${fs}" class="h" fill="${c}" stroke="${INK}" stroke-width="${fs * 0.09}" paint-order="stroke">${ch}</text>${mf(x, y - fs * 0.34, fs / 50)}</g>`;
const wheel = (x, y, rr) => `<circle cx="${x}" cy="${y}" r="${rr}" fill="${INK}"/><circle cx="${x}" cy="${y}" r="${rr * 0.42}" fill="#D9D2C7"/>`;
const HV = JSON.parse(fs.readFileSync(path.join(__dirname, "homeveh.json"), "utf8"));
// the same vehicle + riders as the home departure scene (420x200 box, riders in final seats), anchored at bottom centre
const homeVeh = (key) => { const v = HV[key]; let g = "";
  v.riders.forEach((rd, i) => { if (rd.pento) { const w = r(rd.w * rd.sc), hh = r(rd.h * rd.sc); g += `<g class="rid"><foreignObject x="${rd.x}" y="${rd.y}" width="${w}" height="${hh}" style="overflow: visible"><div xmlns="http://www.w3.org/1999/xhtml">${pentoSvg(w)}</div></foreignObject></g>`; }
    else g += `<g class="rid" style="animation-delay: -${(i * 0.17).toFixed(2)}s"><g transform="translate(${rd.x} ${rd.y}) scale(${rd.sc})">${rd.svg.replace(/class="jamo[^"]*"/, "").replace(/style="--jd:[^"]*"/, "")}</g></g>`; });
  const veh = v.veh.replace(/ style="transform: scaleX\(-1\)"/, "");
  g += `<g transform="translate(420 0) scale(-1 1)">${veh}</g>`;
  return `<g transform="translate(-210 -192)">${g}</g>`; };
// ---- walk-in: riders hop out of the home vehicle and walk the path into the chosen place, then white fade
const bz = (P, t) => { const u = 1 - t; return [0, 1].map((k) => u * u * u * P[0][k] + 3 * u * u * t * P[1][k] + 3 * u * t * t * P[2][k] + t * t * t * P[3][k]); };
const bzPts = (P, t0 = 0, t1 = 1, n = 14) => Array.from({ length: n + 1 }, (_, i) => bz(P, t0 + (t1 - t0) * i / n));
function walkIn(key, tag, v, routes, s, dur = 6.4) {
  // v: {x, y, k} of the vehicle; routes: {a: {pts, endK}, b: {...}}
  const hv = HV[key]; let svg = '', css = '';
  hv.riders.forEach((rd, i) => {
    const w = rd.w * rd.sc, h = rd.h * rd.sc, cx = rd.x + w / 2, by = rd.y + h;
    const sx = v.x + v.k * (cx - 210), sy = v.y + v.k * (by - 192);
    const body = rd.pento ? `<foreignObject x="${rd.x}" y="${rd.y}" width="${r(w)}" height="${r(h)}" style="overflow: visible"><div xmlns="http://www.w3.org/1999/xhtml">${pentoSvg(r(w))}</div></foreignObject>` : `<g transform="translate(${rd.x} ${rd.y}) scale(${rd.sc})">${rd.svg.replace(/class="jamo[^"]*"/, "").replace(/style="--jd:[^"]*"/, "")}</g>`;
    ['a', 'b'].forEach((pk) => {
      const { pts, endK } = routes[pk], gx = sx - (30 + i * 8) * s, gy = pts[0][1] + 6 * s;
      const kf = [[0, sx, sy, 1, 1], [3, sx - 12 * s, sy - 34 * s, 1, 1], [7, gx, gy, 1, 1]];
      const all = [[gx, gy], ...pts]; let L = 0; const acc = [0]; for (let j = 1; j < all.length; j++) { L += Math.hypot(all[j][0] - all[j - 1][0], all[j][1] - all[j - 1][1]); acc.push(L); }
      for (let j = 1; j < all.length; j++) { const f = acc[j] / L, p = 7 + f * 81, sc = 1 + (endK - 1) * f; kf.push([p, all[j][0], all[j][1] - (j % 2 ? 4 * s : 0), sc, 1]); }
      kf.push([94, all[all.length - 1][0], all[all.length - 1][1], endK * 0.9, 0], [100, all[all.length - 1][0], all[all.length - 1][1], endK * 0.9, 0]);
      const nm = `wk${tag}${pk}${i}`;
      css += `@keyframes ${nm}{${kf.map(([p, x, y, sc, o]) => `${p.toFixed(2)}%{transform:translate(${r(x)}px,${r(y)}px) scale(${(sc * v.k).toFixed(3)});opacity:${o}}`).join('')}}.go-${pk} .${nm}{animation:${nm} ${dur}s linear ${(0.2 + i * 0.4).toFixed(2)}s both}`;
      svg += `<g class="wkr ${nm}"><g transform="translate(${r(-cx)} ${r(-by)})">${body}</g></g>`;
    });
  });
  css += `.wkr{opacity:0;pointer-events:none}.go .veh .rid{visibility:hidden}.vfadeW{opacity:0;pointer-events:none}.go .vfadeW{animation:vfadego ${(dur + 2).toFixed(1)}s ease both}@keyframes vfadego{0%,82%{opacity:0}94%,100%{opacity:1}}`;
  return svg + `<style>${css}</style>`;
}
const VEH = { car: () => homeVeh("ko"), plane: () => homeVeh("en"), boat: () => homeVeh("ha") };
function arrival(W, H, s, o) {
  // o: { kind, ch, c, x, y, k, from:[dx,dy], leave:[dx,dy], says:[a,b] }
  const bub = (cls, txt, col, w) => `<g class="${cls}"><g transform="translate(${o.bubX ?? -40} -${o.bubY || 250}) scale(${r(1 / o.k * s * 1000) / 1000})"><rect x="${-w / 2}" y="-28" width="${w}" height="52" rx="26" fill="#FFFFFF" ${S(4)}/><path d="M-12 22 L0 38 L12 22" fill="#FFFFFF" ${S(4)}/><rect x="-14" y="18" width="28" height="7" fill="#FFFFFF"/><text x="0" y="9" text-anchor="middle" font-size="28" fill="${col}" class="h">${txt}</text></g></g>`;
  const inner = VEH[o.kind](o.ch, o.c) + bub('ab1', '도착했어!', '#E8573A', 190) + bub('ab2', '어디로 갈까?', INK, 200) + bub('ab3a', o.says[0], INK, o.says[0].length * 24 + 40) + bub('ab3b', o.says[1], INK, o.says[1].length * 24 + 40);
  return `<g class="veh" style="--fx: ${r(o.from[0])}px; --fy: ${r(o.from[1])}px; --lx: ${r(o.leave[0])}px; --ly: ${r(o.leave[1])}px"><g transform="translate(${r(o.x)} ${r(o.y)}) scale(${r(o.k * 1000) / 1000})">${inner}</g></g>`;
}
// pointer arrow + "어서 와!" bubble above a place's pill, and its tap area
function placeFx(X, Y, s, key, o) {
  // o: { px, pillPy, hx, top, base, ax, ay, dir }  dir 'l' = arrow points left (sits right of the place)
  const x = X(o.px), y = Y(o.pillPy) - 30 * s, k = r(s * 1000) / 1000;
  const arrow = o.dir === 'l' ? 'M0 0 L22 -16 V-7 H46 V7 H22 V16 Z' : 'M0 0 L-22 -16 V-7 H-46 V7 H-22 V16 Z';
  const svg = `<g transform="translate(${r(X(o.ax))} ${r(Y(o.ay))}) scale(${k})"><g class="ptr${o.dir === 'l' ? '' : ' pr2'}"><path d="${arrow}" fill="#FFC845" ${S(3.5)}/></g></g>` + `<g class="hi${key}"><g transform="translate(${r(x)} ${r(y)}) scale(${k})"><rect x="-74" y="-50" width="148" height="50" rx="25" fill="#FFFFFF" ${S(3.5)}/><text x="0" y="-16" text-anchor="middle" font-size="26" class="h" fill="#E8573A">어서 와!</text></g></g>`;
  const hx = X(o.hx) - 170 * s, hy = Y(o.top), hw = 340 * s, hh = Y(o.base) - Y(o.top) + 20 * s;
  const html = `<div role="button" tabindex="0" aria-label="${key === 'a' ? '첫째' : '둘째'} 장소로 가기" class="vpick" onClick="{{pick_${key}}}" style="position: absolute; left: ${r(hx)}px; top: ${r(hy)}px; width: ${r(hw)}px; height: ${r(hh)}px"></div>`;
  return [svg, html, o.tap || [X(o.hx), Y((o.top + o.base) / 2)]];
}
function tFriend(x, y, ch, c, k, mode, d = 0, dur = 1.6) {
  const anim = mode === 'jump' ? `<animateTransform attributeName="transform" type="translate" values="0 0;0 -22;0 0;0 0" keyTimes="0;.18;.36;1" calcMode="spline" keySplines=".3 0 .6 1;.4 0 .7 1;0 0 1 1" dur="${dur}s" begin="${d}s" repeatCount="indefinite" additive="sum"/>`
    : mode === 'hop' ? `<animateTransform attributeName="transform" type="translate" values="0 0;0 -40;0 0" keyTimes="0;.5;1" calcMode="spline" keySplines=".2 .7 .4 1;.6 0 .8 .3" dur="${dur}s" begin="${d}s" repeatCount="indefinite" additive="sum"/>`
    : `<animateTransform attributeName="transform" type="rotate" values="-9 0 0;9 0 0;-9 0 0" dur="${dur}s" begin="${d}s" repeatCount="indefinite" additive="sum"/>`;
  return `<ellipse cx="${r(x)}" cy="${r(y + 2 * k)}" rx="${r(22 * k)}" ry="${r(4 * k)}" fill="${INK}" opacity=".12"/><g transform="translate(${r(x)} ${r(y)}) scale(${r(k * 1000) / 1000})"><g>${anim}<text y="0" text-anchor="middle" font-size="64" class="h" fill="${c}" stroke="${INK}" stroke-width="5" paint-order="stroke">${ch}</text>${mf(0, -20, 1.1)}</g></g>`;
}
function handTap(A, B, s) {
  const p = (x, y) => `${Math.round(x)} ${Math.round(y)}`, d = 8 * s, [ax, ay] = A, [bx, by] = B;
  const vals = [p(ax, ay), p(ax, ay), p(ax - d, ay - d), p(ax, ay), p(ax - d, ay - d), p(ax, ay), p(bx, by), p(bx - d, by - d), p(bx, by), p(bx - d, by - d), p(bx, by), p(bx, by)].join(';');
  return `<g class="vhand" opacity="0"><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.08;.9;1" dur="5s" begin="9s" repeatCount="indefinite"/><g><animateTransform attributeName="transform" type="translate" values="${vals}" keyTimes="0;.08;.14;.2;.26;.34;.58;.66;.72;.78;.9;1" dur="5s" begin="9s" repeatCount="indefinite"/><g transform="scale(${Math.round(s * 1000) / 1000}) translate(0 30)"><circle cx="0" cy="-30" r="16" fill="#FFFFFF" opacity=".55"/><path d="M-6 -2 V-30 a6 6 0 0 1 12 0 V-8 l14 2 a7 7 0 0 1 6 8 l-3 18 a10 10 0 0 1 -10 8 H-2 a10 10 0 0 1 -8 -4 L-20 2 a5 5 0 0 1 7 -7 Z" fill="#FFFFFF" stroke="#1F2A44" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round" opacity=".92"/></g></g></g>`;
}
const arriveLogic = `class Component extends DCLogic {
  renderVals() {
    const go = (this.state && this.state.go) || '';
    return {
      rootCls: 'arr' + (go ? ' go go-' + go : ''),
      pick_a: () => { if (!go) this.setState({ go: 'a' }); },
      pick_b: () => { if (!go) this.setState({ go: 'b' }); },
    };
  }
}`;

// ---------- 한글 마을 v2 · 노을 한옥 마을 (계단 논밭·돌담길·감나무·연) ----------
function hangulVillage(dev) {
  const pad = dev === 'pad', W = pad ? 1180 : 844, H = pad ? 820 : 390, V = scene(W, H), { s, X, Y, G } = V;
  let g = V.sky('skyH2', '#FFCFB0', '#FFF4DA');
  // big soft sun low on the hills
  // 노을 꽃해: scalloped petal ring (slowly turning) instead of straight rays
  g += G(X(0.62), Y(140), s * 0.8, `<g class="sunb"><g class="vrays">${Array.from({ length: 10 }, (_, k) => { const a = k * Math.PI / 5; return `<ellipse cx="${r(Math.cos(a) * 70)}" cy="${r(Math.sin(a) * 70)}" rx="24" ry="17" transform="rotate(${k * 36} ${r(Math.cos(a) * 70)} ${r(Math.sin(a) * 70)})" fill="${k % 2 ? '#FFD27A' : '#FFB38A'}" ${S(3)}/>`; }).join('')}</g><circle r="64" fill="#FF9F5A" ${S(3.5)}/><circle r="48" fill="#FFB36B"/>${fc(0, -4, 1.2)}</g>`);
  // layered far mountains
  g += `<path d="M0 ${Y(330)} C${X(0.12)} ${Y(250)} ${X(0.22)} ${Y(260)} ${X(0.32)} ${Y(310)} C${X(0.42)} ${Y(240)} ${X(0.55)} ${Y(250)} ${X(0.66)} ${Y(320)} C${X(0.78)} ${Y(230)} ${X(0.9)} ${Y(240)} ${W} ${Y(300)} V${H} H0 Z" fill="#D7C4EE" ${S(3)}/>`;
  g += `<path d="M0 ${Y(390)} C${X(0.18)} ${Y(330)} ${X(0.34)} ${Y(350)} ${X(0.48)} ${Y(390)} C${X(0.62)} ${Y(340)} ${X(0.8)} ${Y(330)} ${W} ${Y(370)} V${H} H0 Z" fill="#B8D4EE" ${S(3)}/>`;
  // terraced fields: golden / green bands with rice rows
  const terr = (top, bot, c, rows) => { let p = `<path d="M0 ${Y(top)} C${X(0.3)} ${Y(top - 30)} ${X(0.6)} ${Y(top + 24)} ${W} ${Y(top - 10)} V${H} H0 Z" fill="${c}" ${S(3)}/>`; for (let i = 1; i <= rows; i++) { const t = top + (bot - top) * i / (rows + 1); p += `<path d="M${X(0.02)} ${Y(t)} C${X(0.3)} ${Y(t - 26)} ${X(0.6)} ${Y(t + 20)} ${X(0.98)} ${Y(t - 8)}" stroke="${INK}" stroke-opacity=".12" stroke-width="${r(3 * s)}" fill="none" stroke-dasharray="${r(10 * s)} ${r(12 * s)}"/>`; } return p; };
  g += terr(420, 500, '#F6D36E', 2) + terr(500, 590, '#B9DE7E', 2) + terr(590, 700, '#F4C35A', 2) + terr(690, 820, '#9ED27A', 3);
  // letter kites in the sky
  [[0.16, 120, '라', '#FF8A6B', 0], [0.36, 80, '마', '#5BC0EB', 0.8], [0.88, 84, '바', '#B79CF0', 1.6]].forEach(([fx, py, t, c, d]) => { g += G(X(fx), Y(py), s, `<g class="vfloat" style="animation-delay: -${d}s"><path d="M0 34 C-6 60 14 76 4 104 C-4 124 14 138 8 160" stroke="${INK}" stroke-width="2" fill="none"/>${[70, 104, 140].map((y, i) => `<path d="M${(i % 2 ? 10 : -2)} ${y} l-9 -6 l0 12 Z" fill="${['#FFC845', '#FF9EC4', '#A6D84A'][i]}" stroke="${INK}" stroke-width="1.6"/>`).join('')}<rect x="-32" y="-38" width="64" height="72" rx="6" fill="#FFFFFF" ${S(3)}/><path d="M-32 -38 L32 34 M32 -38 L-32 34" stroke="${INK}" stroke-opacity=".25" stroke-width="2"/><rect x="-32" y="-38" width="64" height="14" fill="${c}" ${S(2.4)}/><text x="0" y="19" text-anchor="middle" font-size="40" class="h" fill="${c}" stroke="${INK}" stroke-width="4" paint-order="stroke">${t}</text></g>`); });
  // stone-wall path: from bottom-left road up to the post office (upper right), branch to the garden (left)
  const ph = W / H > 1.8, bk = ph ? 1.55 : 1.18, A0 = ph ? -22 : -8, B0 = ph ? 108 : 92, dA = A0 * s, dB = B0 * s, ox = (bf, dx) => bf + dx * s / W;
  const pathD = `M${X(0.1)} ${H} C${X(0.2)} ${Y(740)} ${X(0.42)} ${Y(720)} ${X(0.46)} ${Y(640)} C${X(0.5)} ${Y(560)} ${r(X(0.76) + dB - 11 * s * bk)} ${r(Y(470) + 70 * s)} ${r(X(0.76) + dB - 11 * s * bk)} ${r(Y(470) + 6 * s)} M${X(0.46)} ${Y(640)} C${X(0.4)} ${Y(600)} ${X(0.32)} ${Y(600)} ${X(0.26) + dA} ${Y(590)}`;
  g += `<path d="${pathD}" stroke="${INK}" stroke-width="${r(40 * s)}" fill="none" stroke-linecap="round"/><path d="${pathD}" stroke="#EADCC4" stroke-width="${r(33 * s)}" fill="none" stroke-linecap="round"/><path d="${pathD}" stroke="#D3C2A6" stroke-width="${r(4 * s)}" fill="none" stroke-dasharray="${r(14 * s)} ${r(18 * s)}"/>`;
  // low stone wall (돌담) along the upper path
  { let st = ''; for (let i = 0; i < 9; i++) { const x = i * 30, y = -i * 9.5 + (i % 2) * 2; st += `<ellipse cx="${x}" cy="${y}" rx="17" ry="12" fill="${i % 3 ? '#C9C2B8' : '#B5AEA4'}" ${S(2.4)}/><ellipse cx="${x + 14}" cy="${y - 16}" rx="14" ry="10" fill="#D9D2C7" ${S(2.4)}/>`; } g += G(X(0.5), Y(610), s, st); }
  // ① 글자 텃밭 (left, front)
  g += V.halo(ox(0.25, A0), 500, 200);
  g += G(X(0.25) + dA, Y(600), s * bk, `<rect x="-150" y="-118" width="120" height="118" fill="#FFF8EC" ${S(3.5)}/><path d="M-150 -118 V0 M-30 -118 V0" stroke="#8A5A33" stroke-width="10"/><rect x="-112" y="-78" width="44" height="78" fill="#C98B5A" ${S(3)}/><path d="M-90 -78 V0 M-112 -50 H-68 M-112 -24 H-68" stroke="#8A5A33" stroke-width="2.5"/><g transform="translate(-90 -118)">${V.roof(140, 44, '#5B6B8C')}</g>` +
    `<g transform="translate(0 -52)"><path d="M-20 0 Q60 -16 150 0 V14 H-20 Z" fill="#9A6A44" ${S(3)}/>` + [['ㅇ', 0, '#FF8A6B'], ['ㅈ', 58, '#FFC845'], ['ㅊ', 116, '#5BC0EB']].map(([t, x, c], i) => `<g class="vbob" style="animation-delay: -${i * 0.5}s"><path d="M${x} -2 C${x} -24 ${x} -34 ${x} -48" stroke="#3F9B5A" stroke-width="5" stroke-linecap="round"/><path d="M${x} -30 C${x - 20} -30 ${x - 24} -44 ${x - 20} -50 C${x - 10} -48 ${x - 2} -40 ${x} -32 Z" fill="#7BCF6A" ${S(2.4)}/><path d="M${x} -36 C${x + 20} -36 ${x + 24} -50 ${x + 20} -56 C${x + 10} -54 ${x + 2} -46 ${x} -38 Z" fill="#7BCF6A" ${S(2.4)}/><circle cx="${x}" cy="-72" r="22" fill="#FFFFFF" ${S(3)}/><text x="${x}" y="-62" text-anchor="middle" font-size="28" class="h" fill="${c}" stroke="${INK}" stroke-width="2" paint-order="stroke">${t}</text></g>`).join('') + '</g>' +
    `<g transform="translate(-178 -6)"><path d="M0 0 V-56 M-20 -40 H20" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><circle cx="0" cy="-70" r="16" fill="#F6D36E" ${S(2.6)}/>${mf(0, -70, 1.2)}<path d="M-18 -82 L0 -100 L18 -82 Z" fill="#E2AA74" ${S(2.4)}/></g>`, 'pb');
  g += V.pill(ox(0.25, A0 + 74 * bk), 600 - 186 * bk, '글자', '#5CC08A', '가', 'pb');
  // ② 낱말 우체국 (up the hill, right)
  g += V.halo(ox(0.76, B0), 390, 180);
  const nw = ph ? 1 : 0.84, PL = r(-10 - 86 * nw), PR = r(-10 + 86 * nw);
  g += G(X(0.76) + dB, Y(470), s * 0.92 * bk, `<rect x="${PL}" y="-140" width="${PR - PL}" height="140" fill="#FFEFD6" ${S(3.5)}/><path d="M${PL} -140 V0 M${PR} -140 V0" stroke="#8A5A33" stroke-width="10"/><g transform="translate(-10 -140)">${V.roof(r(190 * nw), 48, '#E86A4A')}</g>` +
    `<rect x="-62" y="-126" width="104" height="34" rx="8" fill="#FFFFFF" ${S(3)}/><rect x="-54" y="-118" width="26" height="18" rx="3" fill="#FFE14D" ${S(2)}/><path d="M-54 -118 L-41 -107 L-28 -118" fill="none" stroke="${INK}" stroke-width="2"/><text x="10" y="-101" text-anchor="middle" font-size="21" class="h" fill="${INK}">우체국</text>` +
    `<rect x="-36" y="-74" width="48" height="74" rx="22" fill="#C98B5A" ${S(3)}/><rect x="${PL + 12}" y="-74" width="${r(36 * nw)}" height="32" rx="5" fill="#FFF3C4" ${S(2.6)}/><rect x="${PR - 12 - r(40 * nw)}" y="-74" width="${r(40 * nw)}" height="32" rx="5" fill="#FFF3C4" ${S(2.6)}/>` +
    `<g transform="translate(${PR + 36} 0)"><path d="M0 0 V-24" stroke="${INK}" stroke-width="9"/><rect x="-26" y="-100" width="52" height="78" rx="22" fill="#E8573A" ${S(3.5)}/><rect x="-16" y="-82" width="32" height="7" rx="3.5" fill="${INK}"/>${fc(0, -56, 0.8)}</g>`, 'pb pb2');
  g += V.pill(ox(0.76, B0 - 172 * bk), 470 - 105 * bk, '단어', '#FF8A6B', '✉', 'pb pb2');
  // persimmon tree with swing (front right)
  { let t = `<path d="M0 0 C-6 -40 8 -80 0 -120" stroke="${INK}" stroke-width="26" fill="none" stroke-linecap="round"/><path d="M0 0 C-6 -40 8 -80 0 -120" stroke="#8A5A33" stroke-width="19" fill="none" stroke-linecap="round"/><path d="M2 -96 C34 -112 74 -114 106 -104" stroke="${INK}" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M2 -96 C34 -112 74 -114 106 -104" stroke="#8A5A33" stroke-width="7" fill="none" stroke-linecap="round"/>`;
    t += `<path d="M-110 -150 C-130 -210 -60 -250 -10 -230 C30 -270 110 -250 110 -190 C140 -170 120 -120 80 -124 C60 -104 -40 -104 -60 -120 C-110 -110 -130 -130 -110 -150 Z" fill="#7CCB68" ${S(3.5)}/>`;
    t += [[-70, -170, 'ㄱ'], [-20, -210, 'ㄴ'], [40, -200, 'ㄷ'], [80, -150, 'ㄹ'], [-40, -136, 'ㅁ'], [20, -150, '']].map(([x, y, ch], i) => `<circle cx="${x}" cy="${y}" r="15" fill="#FF8A3C" ${S(2.6)}/><path d="M${x - 6} ${y - 14} l6 4 l6 -4" fill="#5CC08A" stroke="${INK}" stroke-width="1.8"/>` + (ch ? `<text x="${x}" y="${y + 7}" text-anchor="middle" font-size="17" class="h" fill="#FFFFFF" stroke="${INK}" stroke-width="1.4" paint-order="stroke">${ch}</text>` : mf(x, y, 1))).join('');
    t += `<g class="vsw" style="animation-duration: 2.2s"><path d="M62 -106 V-30 M92 -106 V-30" stroke="${INK}" stroke-width="2.4"/><rect x="54" y="-32" width="46" height="9" rx="3" fill="#C98B5A" ${S(2.2)}/><text x="77" y="-38" text-anchor="middle" font-size="40" class="h" fill="#FF9EC4" stroke="${INK}" stroke-width="3.4" paint-order="stroke">ㅎ</text>${mf(77, -52, 0.9)}</g>`;
    g += G(X(0.84) + 40 * s, Y(760), s, t); }
  // letter friends on the terraces
  { const VW = { 'ㅏ': ['M15 6 V42 M15 24 H30', 15], 'ㅑ': ['M14 6 V42 M14 17 H30 M14 31 H30', 14], 'ㅓ': ['M25 6 V42 M25 24 H10', 25], 'ㅕ': ['M26 6 V42 M26 17 H10 M26 31 H10', 26] };
    const jamo = (ch, c) => { const [d, ex] = VW[ch]; return `<path d="${d}" stroke="${INK}" stroke-width="17" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${c}" stroke-width="11.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${ex - 3.2}" cy="12" r="2.2" fill="${INK}"/><circle cx="${ex - 2.4}" cy="11.2" r=".75" fill="#fff"/><circle cx="${ex + 3.2}" cy="12" r="2.2" fill="${INK}"/><circle cx="${ex + 4}" cy="11.2" r=".75" fill="#fff"/><path d="M${ex - 2.2} 15 Q${ex} 17.6 ${ex + 2.2} 15" stroke="${INK}" stroke-width="1.5" fill="none" stroke-linecap="round"/>`; };
    const kk = s * 1.15;
    const friend = (fx, py, ch, c, mode, d) => { const x = X(fx), y = Y(py), anim = mode === 'jump' ? `<animateTransform attributeName="transform" type="translate" values="0 0;0 -16;0 0;0 0" keyTimes="0;.18;.36;1" calcMode="spline" keySplines=".3 0 .6 1;.4 0 .7 1;0 0 1 1" dur="1.6s" begin="${d}s" repeatCount="indefinite" additive="sum"/>` : `<animateTransform attributeName="transform" type="rotate" values="-10 20 46;10 20 46;-10 20 46" dur="1.4s" begin="${d}s" repeatCount="indefinite" additive="sum"/>`; return `<ellipse cx="${r(x)}" cy="${r(y)}" rx="${r(14 * kk)}" ry="${r(3.5 * kk)}" fill="${INK}" opacity=".12"/><g transform="translate(${r(x - 20 * kk)} ${r(y - 46 * kk)}) scale(${r(kk * 1000) / 1000})"><g>${anim}${jamo(ch, c)}</g></g>`; };
    const ball = (x1, x2, py, c) => { const a = X(x1), b = X(x2), y = Y(py) - 24 * s, m = (a + b) / 2, top = y - 40 * s; return `<circle r="${r(7 * s * 1.15)}" fill="${c}" stroke="${INK}" stroke-width="${r(3 * s)}"><animateMotion dur="2.4s" repeatCount="indefinite" path="M${r(a)} ${r(y)} Q${r(m)} ${r(top)} ${r(b)} ${r(y)} Q${r(m)} ${r(top)} ${r(a)} ${r(y)}"/></circle>`; };
    // ㅏ blows soap bubbles, ㅑ hops to catch them
    { const x0 = X(0.5), y0 = Y(556), wx = x0 + 22 * kk, wy = y0 - 34 * kk;
      g += friend(0.5, 556, 'ㅏ', '#5BC0EB', 'sway', 0) + friend(0.55, 548, 'ㅑ', '#FF9EC4', 'jump', 0.3);
      g += `<path d="M${r(x0 + 10 * kk)} ${r(y0 - 20 * kk)} L${r(wx)} ${r(wy)}" stroke="${INK}" stroke-width="${r(3 * s * 10) / 10}" stroke-linecap="round"/><circle cx="${r(wx + 5 * kk)}" cy="${r(wy - 5 * kk)}" r="${r(6 * kk)}" fill="none" stroke="#FFC845" stroke-width="${r(3 * s * 10) / 10}"/>`;
      [[0, 7, 30, 0], [0.7, 5, 48, 1], [1.4, 8, 22, 0], [2.1, 6, 40, 1]].forEach(([d, rr, dx, w]) => { const bx = wx + 8 * kk, by = wy - 8 * kk; g += `<circle cx="${r(bx)}" cy="${r(by)}" r="${r(rr * kk)}" fill="#DFF6FF" fill-opacity=".55" stroke="#7FC9F0" stroke-width="${r(2 * s * 10) / 10}" opacity="0"><animate attributeName="cx" values="${r(bx)};${r(bx + dx * kk * 0.5 + (w ? 6 : -6) * kk)};${r(bx + dx * kk)}" dur="2.8s" begin="${d}s" repeatCount="indefinite"/><animate attributeName="cy" values="${r(by)};${r(by - 46 * kk)}" dur="2.8s" begin="${d}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.1;.8;1" dur="2.8s" begin="${d}s" repeatCount="indefinite"/></circle>`; }); }
    // ㅓ and ㅕ on a seesaw
    { const cx = X(0.6) + (W / H > 1.8 ? 0 : 28 * s), cy = Y(506), L = 46; const seat = (dx, ch, c) => `<g transform="translate(${dx - 20} -72)">${jamo(ch, c)}</g>`;
      g += `<ellipse cx="${r(cx)}" cy="${r(cy)}" rx="${r(54 * kk)}" ry="${r(4 * kk)}" fill="${INK}" opacity=".12"/><g transform="translate(${r(cx)} ${r(cy)}) scale(${r(kk * 1000) / 1000})"><g><animateTransform attributeName="transform" type="rotate" values="-12 0 -22;12 0 -22;-12 0 -22" keyTimes="0;.5;1" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1" dur="2.4s" repeatCount="indefinite"/>${seat(-L + 4, 'ㅓ', '#A6D84A')}${seat(L - 4, 'ㅕ', '#B79CF0')}<rect x="${-L - 8}" y="-28" width="${2 * L + 16}" height="9" rx="4.5" fill="#E8573A" ${S(2.6)}/></g><path d="M-14 0 L0 -22 L14 0 Z" fill="#C98B5A" ${S(2.6)}/></g>`; } }
  // 장승 pair as the village sign
  g += G(X(0.075), Y(770), s, [[-34, '#E8573A', '한글'], [34, '#5B6B8C', '마을']].map(([x, c, t], i) => `<g transform="translate(${x} 0)"><g class="jsw" style="animation-delay: -${i * 0.9}s"><rect x="-22" y="-150" width="44" height="160" rx="20" fill="#E2B98A" ${S(3.5)}/><path d="M-26 -150 Q0 -176 26 -150 Z" fill="${c}" ${S(3)}/><circle cx="-9" cy="-120" r="6" fill="#FFFFFF" ${S(2.2)}/><circle cx="9" cy="-120" r="6" fill="#FFFFFF" ${S(2.2)}/><circle cx="-9" cy="-119" r="2.6" fill="${INK}"/><circle cx="9" cy="-119" r="2.6" fill="${INK}"/><path d="M-10 -100 Q0 -92 10 -100" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="-14" cy="-104" rx="4" ry="2.6" fill="#FF8FA3"/><ellipse cx="14" cy="-104" rx="4" ry="2.6" fill="#FF8FA3"/><rect x="-16" y="-84" width="32" height="76" rx="6" fill="#FFF8EC" ${S(2.4)}/><text x="0" y="-52" text-anchor="middle" font-size="22" class="h" fill="${INK}">${t[0]}</text><text x="0" y="-24" text-anchor="middle" font-size="22" class="h" fill="${INK}">${t[1]}</text></g></g>`).join(''));
  // country road at the bottom-left with the car
  g += `<path d="M0 ${Y(772)} C${X(0.3)} ${Y(762)} ${X(0.7)} ${Y(782)} ${W} ${Y(770)} V${H} H0 Z" fill="#D9C2A2" ${S(3)}/><path d="M0 ${Y(798)} H${W}" stroke="#C4AA86" stroke-width="${r(4 * s)}" stroke-dasharray="${r(20 * s)} ${r(22 * s)}"/>`;

  const PA = placeFx(X, Y, s, 'a', { px: ox(0.25, A0 + 74 * bk), pillPy: 600 - 186 * bk, hx: ox(0.25, A0), top: 600 - 200 * bk, base: 600, tap: [X(0.25) + dA - 90 * s * bk, Y(600) - 36 * s * bk], ax: ox(0.25, A0 + 178 * bk), ay: 600 - 112 * bk, dir: 'l' }), PB = placeFx(X, Y, s, 'b', { px: ox(0.76, B0 - 172 * bk), pillPy: 470 - 105 * bk, hx: ox(0.76, B0), top: 470 - 200 * bk, base: 470, tap: [X(0.76) + dB - 11 * s * bk, Y(470) - 30 * s * bk], ax: ox(0.76, B0 - 98 * bk), ay: 470 - 50 * bk, dir: 'r' });
  g += PA[0] + PB[0] + handTap(PA[2], PB[2], s) + arrival(W, H, s, { kind: 'car', bubX: 50, bubY: 205, ch: 'ㄱ', c: '#FF8A6B', x: X(0.69) - 80 * s, y: Y(818), k: s * 0.95, from: [W, 0], leave: [-W, 0], says: ['텃밭에 글자 심으러 가자!', '우체국에서 단어 만들자!'] });
  { const S1 = [[X(0.1), H], [X(0.2), Y(740)], [X(0.42), Y(720)], [X(0.46), Y(640)]];
    const SA = [[X(0.46), Y(640)], [X(0.4), Y(600)], [X(0.32), Y(600)], [X(0.26) + dA, Y(590)]];
    const SB = [[X(0.46), Y(640)], [X(0.5), Y(560)], [X(0.76) + dB - 11 * s * bk, Y(470) + 70 * s], [X(0.76) + dB - 11 * s * bk, Y(470) - 2 * s]];
    const doorA = [X(0.25) + dA - 90 * s * bk, Y(600) - 4 * s];
    const trunk = bzPts(S1, 0.42, 1, 8);
    g += walkIn('ko', 'H', { x: X(0.69) - 80 * s, y: Y(818), k: s * 0.95 }, { a: { pts: [...trunk, ...bzPts(SA, 0.08, 1, 8), doorA], endK: 0.62 }, b: { pts: [...trunk, ...bzPts(SB, 0.08, 1, 12)], endK: 0.48 } }, s);
    g += `<rect class="vfadeW" x="0" y="0" width="${W}" height="${H}" fill="#FFFFFF"/>`; }
  return [g, PA[1] + PB[1]];
}

// ---------- 영어 마을 · ABC 바닷가 놀이공원 ----------
function englishVillage(dev) {
  // 영어 마을 v2 · 구름 위 하늘 마을 (열기구 정거장 · 풍선 가게)
  const pad = dev === 'pad', W = pad ? 1180 : 844, H = pad ? 820 : 390, V = scene(W, H), { s, X, Y, G } = V;
  const bk = W / H > 1.8 ? 1.3 : 1, ox = (bf, dx) => bf + dx * s / W;
  let g = `<defs><linearGradient id="skyC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A9D8FF"/><stop offset=".7" stop-color="#FFE1F0"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#skyC)"/>`;
  g += G(X(pad ? 0.89 : 0.95), Y(pad ? 108 : 70), s * 0.85, `<g class="sunb"><g class="vrays">${Array.from({ length: 9 }, (_, i) => `<path transform="rotate(${i * 40})" d="M-12 -58 Q0 -92 12 -58 Z" fill="${i % 2 ? '#FFB347' : '#FFE14D'}" ${S(3)} stroke-linejoin="round"/>`).join('')}</g><circle r="52" fill="#FFD84D" ${S(3.5)}/><path d="M-36 -14 H36" stroke="${INK}" stroke-width="3.5"/><rect x="-34" y="-16" width="28" height="20" rx="9" fill="#5B6B8C" ${S(3)}/><rect x="6" y="-16" width="28" height="20" rx="9" fill="#5B6B8C" ${S(3)}/><path d="M-28 -11 l8 0 M12 -11 l8 0" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/><path d="M-12 16 Q0 28 12 16" stroke="${INK}" stroke-width="3.5" fill="#FF8FA3" stroke-linecap="round"/><ellipse cx="-30" cy="14" rx="7" ry="4" fill="#FF8FA3" opacity=".8"/><ellipse cx="30" cy="14" rx="7" ry="4" fill="#FF8FA3" opacity=".8"/></g>`);
  g += V.cloud(0.08, 90, 0.9) + V.cloud(0.42, 150, 0.6, 4) + V.cloud(0.66, 60, 0.5, 2);
  // big soft rainbow behind
  { let rb = ''; ['#FF9EC4', '#FFC56B', '#FFE97A', '#9EE09A', '#8CCBFF', '#B79CF0'].forEach((c, i) => { const R = 330 - i * 16; rb += `<path d="M${-R} 0 A${R} ${R} 0 0 1 ${R} 0" stroke="${c}" stroke-width="16" fill="none"/>`; }); g += G(X(0.5), Y(520), s, `<g opacity=".75">${rb}</g>`); }
  // far-away balloon drifting
  g += G(X(0.36), Y(250), s * 0.5, `<g class="vfloat"><path d="M0 -40 C30 -40 38 -8 20 14 L8 30 H-8 L-20 14 C-38 -8 -30 -40 0 -40 Z" fill="#FF8FA3" ${S(4)}/><rect x="-8" y="36" width="16" height="12" rx="3" fill="#C98B5A" ${S(3)}/><path d="M-8 30 V36 M8 30 V36" stroke="${INK}" stroke-width="3"/></g>`);
  // cloud ground (bumpy top edge)
  { const bump = (top, fill, n) => { let d = `M0 ${Y(top + 30)}`; for (let i = 0; i < n; i++) { const x1 = W * i / n, x2 = W * (i + 1) / n; d += ` Q${r((x1 + x2) / 2)} ${Y(top - 34 + (i % 2) * 18)} ${r(x2)} ${Y(top + 30 - (i % 3) * 8)}`; } return `<path d="${d} V${H} H0 Z" fill="${fill}" ${S(3)}/>`; };
    g += bump(470, '#F4F8FF', 7) + bump(600, '#FFFFFF', 6); }
  // rainbow road: trunk + two branches
  const TR = [[X(0.5), H + 10], [X(0.5), Y(760)], [X(0.5), Y(700)], [X(0.5), Y(640)]];
  const BA = [[X(0.5), Y(640)], [X(0.42), Y(560)], [X(0.3), Y(545)], [X(0.22), Y(478)]];
  const doorB = [X(0.78) - 40 * s * bk, Y(478)];
  const BB = [[X(0.5), Y(640)], [X(0.58), Y(560)], [X(0.7), Y(545)], doorB];
  { const d = (P) => `M${r(P[0][0])} ${r(P[0][1])} C${P.slice(1).map((p) => `${r(p[0])} ${r(p[1])}`).join(' ')}`; const D = d(TR) + ' ' + d(BA) + ' ' + d(BB);
    [[INK, 46], ['#FF9EC4', 38], ['#FFE07A', 26], ['#8CCBFF', 14]].forEach(([c, w]) => { g += `<path d="${D}" stroke="${c}" stroke-width="${r(w * s)}" fill="none" stroke-linecap="round"/>`; }); }
  // ① 알파벳 · 열기구 정거장
  g += V.halo(0.22, 360, 210);
  { let p = '';
    const bal = [[-96, -232, 'A', '#FF8FA3', 0], [0, -282, 'B', '#FFC845', 0.8], [96, -226, 'C', '#7FD6A8', 1.6]];
    bal.forEach(([x, y]) => { p += `<path d="M${x} ${y + 74} L${x * 0.45} -112" stroke="${INK}" stroke-width="2.4"/>`; });
    bal.forEach(([x, y, t, c, d]) => { p += `<g class="vfloat" style="animation-delay: -${d}s"><path d="M${x} ${y - 46} C${x + 46} ${y - 46} ${x + 52} ${y + 2} ${x + 26} ${y + 36} L${x + 12} ${y + 54} H${x - 12} L${x - 26} ${y + 36} C${x - 52} ${y + 2} ${x - 46} ${y - 46} ${x} ${y - 46} Z" fill="${c}" ${S(3)}/><path d="M${x} ${y - 46} C${x + 16} ${y - 30} ${x + 16} ${y + 30} ${x + 8} ${y + 54} M${x} ${y - 46} C${x - 16} ${y - 30} ${x - 16} ${y + 30} ${x - 8} ${y + 54}" stroke="${INK}" stroke-width="2" fill="none" opacity=".35"/><path d="M${x - 12} ${y + 54} V${y + 60} M${x + 12} ${y + 54} V${y + 60}" stroke="${INK}" stroke-width="2.4"/><rect x="${x - 14}" y="${y + 60}" width="28" height="16" rx="4" fill="#C98B5A" ${S(2.6)}/><text x="${x}" y="${y + 12}" text-anchor="middle" font-size="44" class="h" fill="#FFFFFF" stroke="${INK}" stroke-width="4" paint-order="stroke">${t}</text></g>`; });
    p += `<rect x="-66" y="-96" width="132" height="96" fill="#FFF4DC" ${S(3.5)}/><path d="M-80 -94 Q0 -176 80 -94 Z" fill="#6FB6F0" ${S(3.5)}/><path d="M-40 -116 Q0 -150 40 -116" stroke="#FFFFFF" stroke-width="6" fill="none" stroke-linecap="round" opacity=".7"/><rect x="-20" y="-62" width="40" height="62" rx="20" fill="#C98B5A" ${S(3)}/><circle cx="-44" cy="-56" r="12" fill="#FFF3C4" ${S(2.4)}/><circle cx="44" cy="-56" r="12" fill="#FFF3C4" ${S(2.4)}/>`;
    g += G(X(0.22), Y(480), s * bk, p, 'pb'); }
  // ② 단어 · 글자 풍선 가게
  g += V.halo(0.78, 360, 200);
  { let k = '';
    const bb = [[-74, -240, 'C', '#FF8A6B', 0.3], [0, -284, 'A', '#FFC845', 1.1], [74, -236, 'T', '#B79CF0', 1.9]];
    bb.forEach(([x, y]) => { k += `<path d="M${x} ${y + 34} Q${x * 0.5} ${(y - 140) / 2} 0 -140" stroke="${INK}" stroke-width="2.2" fill="none"/>`; });
    bb.forEach(([x, y, t, c, d]) => { k += `<g class="vfloat" style="animation-delay: -${d}s"><ellipse cx="${x}" cy="${y}" rx="30" ry="34" fill="${c}" ${S(3)}/><path d="M${x - 6} ${y + 40} L${x} ${y + 33} L${x + 6} ${y + 40} Z" fill="${c}" ${S(2)}/><ellipse cx="${x - 11}" cy="${y - 14}" rx="6" ry="9" fill="#FFFFFF" opacity=".55"/><text x="${x}" y="${y + 11}" text-anchor="middle" font-size="32" class="h" fill="#FFFFFF" stroke="${INK}" stroke-width="3.4" paint-order="stroke">${t}</text></g>`; });
    k += `<rect x="-96" y="-120" width="192" height="120" fill="#FFE0EE" ${S(3.5)}/>` + Array.from({ length: 6 }, (_, i) => `<path d="M${-104 + i * 34.7} -128 a17.3 16 0 0 0 34.7 0" fill="${i % 2 ? '#FFFFFF' : '#B79CF0'}" ${S(2.8)}/>`).join('') + `<rect x="-106" y="-140" width="212" height="14" rx="5" fill="#B79CF0" ${S(3)}/>`;
    k += `<rect x="-64" y="-78" width="48" height="78" rx="22" fill="#C98B5A" ${S(3)}/><circle cx="-28" cy="-38" r="3" fill="${INK}"/><rect x="2" y="-88" width="80" height="54" rx="10" fill="#FFFFFF" ${S(3)}/>` + [['#FF8A6B', 20], ['#FFC845', 42], ['#7FD6A8', 64]].map(([c, x]) => `<path d="M${x} -50 V-40" stroke="${INK}" stroke-width="1.6"/><ellipse cx="${x}" cy="-62" rx="9" ry="11" fill="${c}" ${S(2)}/>`).join('');
    g += G(X(0.78), Y(480), s * bk, k, 'pb pb2'); }
  g += V.pill(ox(0.22, 190 * bk), 480 - 130 * bk, '알파벳', '#FF8FA3', 'A', 'pb');
  g += V.pill(ox(0.78, -186 * bk), 480 - 112 * bk, '단어', '#9C7FE0', '✿', 'pb pb2');
  // friends: a & b bounce on a cloud trampoline, c & d turn a rope for E
  { const kk = s * 1.05;
    { const cx = X(0.5), cy = Y(566); g += `<g transform="translate(${r(cx)} ${r(cy)}) scale(${r(kk * 1000) / 1000})"><path d="M-62 0 C-70 -20 -40 -26 -30 -16 C-20 -32 20 -32 30 -16 C40 -26 70 -20 62 0 Z" fill="#FFFFFF" ${S(3)}/><path d="M-50 -6 Q0 6 50 -6" stroke="#8CCBFF" stroke-width="4" fill="none" stroke-linecap="round"/></g>`;
      g += tFriend(cx - 26 * kk, cy - 14 * kk, 'a', '#FF8A6B', kk, 'hop', 0, 1.2) + tFriend(cx + 26 * kk, cy - 14 * kk, 'b', '#5BC0EB', kk, 'hop', 0.6, 1.2); }
    { const x1 = X(0.33) - 80 * kk, x2 = X(0.33) + 80 * kk, y0 = Y(700), m = (x1 + x2) / 2, hy = y0 - 30 * kk;
      g += tFriend(x1 - 6 * kk, y0, 'c', '#A6D84A', kk, 'sway', 0, 0.9) + tFriend(x2 + 6 * kk, y0, 'd', '#B79CF0', kk, 'sway', 0.45, 0.9);
      const up = `M${r(x1 + 14 * kk)} ${r(hy)} Q${r(m)} ${r(hy - 90 * kk)} ${r(x2 - 14 * kk)} ${r(hy)}`, dn = `M${r(x1 + 14 * kk)} ${r(hy)} Q${r(m)} ${r(y0 + 30 * kk)} ${r(x2 - 14 * kk)} ${r(hy)}`;
      g += `<path d="${up}" stroke="#E8573A" stroke-width="${r(3.5 * s * 10) / 10}" fill="none" stroke-linecap="round"><animate attributeName="d" values="${up};${dn};${up}" dur="0.9s" repeatCount="indefinite"/></path>`;
      g += tFriend(m, y0, 'E', '#FFC845', kk, 'hop', 0, 0.9); } }
  g += `<g class="jsw">${V.vsign(0.1, 660, '영어 마을')}</g>`;
  const PA = placeFx(X, Y, s, 'a', { px: ox(0.22, 190 * bk), pillPy: 480 - 130 * bk, hx: 0.22, top: 200, base: 490, tap: [X(0.22), Y(480) - 30 * s * bk], ax: ox(0.22, 94 * bk), ay: 480 - 44 * bk, dir: 'l' }), PB = placeFx(X, Y, s, 'b', { px: ox(0.78, -186 * bk), pillPy: 480 - 112 * bk, hx: 0.78, top: 200, base: 490, tap: [doorB[0], Y(480) - 34 * s * bk], ax: ox(0.78, -150 * bk), ay: 480 - 44 * bk, dir: 'r' });
  g += PA[0] + PB[0] + handTap(PA[2], PB[2], s) + arrival(W, H, s, { kind: 'plane', ch: 'A', c: '#FFC845', x: X(0.79), y: Y(770), k: s * 0.9, from: [W, -260 * s], leave: [-W * 1.1, -320 * s], says: ['열기구 타고 알파벳 만나자!', '풍선 가게에서 단어 만들자!'] });
  { const trunk = bzPts(TR, 0.25, 1, 6), start = [X(0.5), Y(790)];
    g += walkIn('en', 'E', { x: X(0.79), y: Y(770), k: s * 0.9 }, { a: { pts: [start, ...trunk, ...bzPts(BA, 0.08, 1, 10), [X(0.22), Y(480) - 4 * s]], endK: 0.6 }, b: { pts: [start, ...trunk, ...bzPts(BB, 0.08, 1, 10)], endK: 0.6 } }, s);
    g += `<rect class="vfadeW" x="0" y="0" width="${W}" height="${H}" fill="#FFFFFF"/>`; }
  return [g, PA[1] + PB[1]];
}

// ---------- 한자 마을 · 연못 등불 마을 ----------
function hanjaVillage(dev) {
  const pad = dev === 'pad', W = pad ? 1180 : 844, H = pad ? 820 : 390, V = scene(W, H), { s, X, Y, G } = V;
  let g = V.sky('skyJ', '#C9EFE6', '#F2FBF6') + V.cloud(0.12, 90, 0.8) + V.cloud(0.7, 120, 0.7, 4);
  // 山-shaped mountains with faces
  g += G(X(0.5), Y(430), s, `<path d="M-360 0 L-240 -150 L-180 -80 L-80 -230 L20 -90 L110 -170 L230 -40 L300 -110 L400 0 Z" fill="#A8D8C8" ${S(3)}/><path d="M-80 -230 L-104 -196 L-92 -200 L-80 -186 L-66 -202 L-56 -196 Z" fill="#FFFFFF" ${S(2.4)}/>` + mf(-80, -140, 2.4) + mf(110, -110, 1.8));
  // 붉은 해 + 구름무늬 (no rays)
  g += G(X(0.87), Y(110), s * 0.8, `<g class="sunb"><circle r="56" fill="#FF7A5C" ${S(3.5)}/><circle r="42" fill="#FF9470"/>${fc(0, -4, 1.1)}</g>` + [[-70, 46, 1], [62, 30, 0.8]].map(([x, y, k], i) => `<g transform="translate(${x} ${y}) scale(${k})"><g class="vfloat" style="animation-delay: -${i}s"><path d="M-46 8 C-56 -10 -34 -22 -22 -10 C-20 -30 10 -32 14 -12 C24 -24 44 -14 40 2 C54 4 52 20 38 20 H-40 C-54 20 -56 10 -46 8 Z" fill="#FFFFFF" ${S(3)}/><path d="M-22 -10 c4 8 14 6 12 -2 M14 -12 c2 8 12 8 12 0" stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round"/></g></g>`).join(''));
  g += V.hill([440, 380, 480, 420], '#A6DD8E') + V.hill([560, 500, 540, 520], '#86CD72');
  // bamboo at edges
  [[0.02, 1], [0.97, 0.9]].forEach(([fx, k]) => { let b = ''; [-24, 0, 24].forEach((x, i) => { b += `<rect x="${x - 8}" y="-${300 - i * 30}" width="16" height="${300 - i * 30}" rx="6" fill="#6FC27A" ${S(2.6)}/>`; for (let y = -40; y > -280 + i * 30; y -= 56) b += `<path d="M${x - 8} ${y} H${x + 8}" stroke="${INK}" stroke-width="2.4"/><path d="M${x + 8} ${y} C${x + 28} ${y - 10} ${x + 40} ${y - 6} ${x + 44} ${y - 2} C${x + 30} ${y + 2} ${x + 18} ${y + 2} ${x + 8} ${y} Z" fill="#8ED68A" stroke="${INK}" stroke-width="2"/>`; }); g += G(X(fx), Y(600), s * k, b); });
  // lantern string
  { const x1 = X(0.3), x2 = X(0.7), y1 = Y(250); g += `<path d="M${x1} ${y1} Q${(x1 + x2) / 2} ${y1 + 60 * s} ${x2} ${y1}" stroke="${INK}" stroke-width="${r(2.5 * s)}" fill="none"/>`;
    for (let i = 0; i < 5; i++) { const t = (i + 0.5) / 5, x = x1 + (x2 - x1) * t, y = y1 + 60 * s * 2 * t * (1 - t) * 1; g += G(x, y, s, `<g class="vsw" style="animation-delay: -${i * 0.5}s"><path d="M0 0 V8" stroke="${INK}" stroke-width="2.4"/><rect x="-8" y="6" width="16" height="6" rx="2" fill="#5B6B8C" ${S(2)}/><ellipse cx="0" cy="30" rx="20" ry="20" fill="${i % 2 ? '#FFB070' : '#FF7A6B'}" ${S(2.6)}/><ellipse cx="0" cy="30" rx="9" ry="19" fill="none" stroke="${INK}" stroke-width="1.6" opacity=".5"/><rect x="-8" y="48" width="16" height="6" rx="2" fill="#5B6B8C" ${S(2)}/><path d="M0 54 V66" stroke="#FFC845" stroke-width="3"/></g>`); } }
  g += V.pathFork(0.22, 0.78, 480, '#EADBC0');
  // ① 그림 한자 연못: pavilion + pond with glyph lily pads + koi
  g += V.halo(0.22, 390, 200);
  { let p = `<g transform="translate(-50 -40)"><rect x="-56" y="-90" width="10" height="90" fill="#B5473A" ${S(2.4)}/><rect x="46" y="-90" width="10" height="90" fill="#B5473A" ${S(2.4)}/><rect x="-66" y="-4" width="132" height="12" rx="4" fill="#C98B5A" ${S(2.6)}/><g transform="translate(0 -90)">${V.roof(120, 40, '#3FA796')}</g></g>`;
    p += `<ellipse cx="0" cy="0" rx="160" ry="46" fill="#7FD0F0" ${S(3.5)}/><ellipse cx="-30" cy="-6" rx="120" ry="28" fill="#9EDDF5"/>`;
    p += [['日', -100, 2, '#FF8A6B'], ['月', -34, 14, '#FFC845'], ['山', 32, 6, '#5CC08A'], ['水', 98, 14, '#5BC0EB']].map(([t, x, y, c], i) => `<g class="vbob" style="animation-delay: -${i * 0.45}s"><path d="M${x - 30} ${y} a30 14 0 1 0 60 0 a30 14 0 1 0 -60 0 Z M${x} ${y} L${x + 26} ${y - 8}" fill="#6FC27A" ${S(2.6)}/><rect x="${x - 19}" y="${y - 46}" width="38" height="38" rx="8" fill="#FFFFFF" ${S(2.6)}/><text x="${x}" y="${y - 17}" text-anchor="middle" font-size="28" class="h" fill="${c}" stroke="${INK}" stroke-width="1.6" paint-order="stroke">${t}</text></g>`).join('');
    p += `<g class="vjump"><path d="M120 -10 C134 -34 162 -34 168 -20 L182 -30 L178 -12 L184 4 L168 -4 C158 8 130 6 120 -10 Z" fill="#FF8A3C" ${S(2.6)}/><circle cx="134" cy="-16" r="2.6" fill="${INK}"/></g>`;
    p += `<g transform="translate(-130 22)"><circle r="12" fill="#FF9EC4" ${S(2.4)}/><circle r="5" fill="#FFE14D"/></g>`;
    g += G(X(0.22), Y(470), s, p, 'pb'); }
  const ox = (bf, dx) => bf + dx * s / W;
  g += V.pill(ox(0.22, 124), 360, '한자', '#3FA796', '日', 'pb');
  // ② 만두 찜기 가게
  g += V.halo(0.78, 380, 200);
  { let m = `<rect x="-104" y="-140" width="208" height="140" fill="#FFF4E2" ${S(3.5)}/><path d="M-104 -140 V0 M104 -140 V0" stroke="#B5473A" stroke-width="10"/><g transform="translate(0 -140)">${V.roof(220, 50, '#2F6F7E')}</g>`;
    m += [-90, 90].map((x, i) => `<g transform="translate(${x} -136)"><g class="vsw" style="animation-delay: -${i}s"><path d="M0 0 V10" stroke="${INK}" stroke-width="2.4"/><ellipse cx="0" cy="30" rx="18" ry="20" fill="#FF7A6B" ${S(2.6)}/><path d="M0 50 V62" stroke="#FFC845" stroke-width="3"/></g></g>`).join('');
    m += `<rect x="-98" y="-126" width="96" height="34" rx="6" fill="#B5473A" ${S(3)}/><text x="-50" y="-101" text-anchor="middle" font-size="22" class="h" fill="#FFE6A0">만두 가게</text><rect x="-90" y="-80" width="56" height="80" rx="6" fill="#C98B5A" ${S(3)}/><path d="M-62 -80 V0" stroke="${INK}" stroke-width="2"/>`;
    // steamer stack
    m += `<rect x="-14" y="-6" width="132" height="12" rx="4" fill="#C98B5A" ${S(2.6)}/>`;
    [['人', -14, '#FF8A6B'], ['口', -50, '#5BC0EB'], ['大', -86, '#5CC08A']].forEach(([t, y, c]) => { m += `<rect x="4" y="${y - 36}" width="96" height="36" rx="10" fill="#E9C27A" ${S(3)}/><path d="M12 ${y - 26} H92 M12 ${y - 12} H92" stroke="#C99A48" stroke-width="2.4"/><circle cx="52" cy="${y - 18}" r="13" fill="#FFFFFF" ${S(2.2)}/><text x="52" y="${y - 10}" text-anchor="middle" font-size="18" class="h" fill="${c}">${t}</text>`; });
    m += `<path d="M2 -126 Q52 -150 102 -126 Z" fill="#E9C27A" ${S(3)} transform="rotate(-18 2 -126)"/><path d="M30 -124 C30 -148 74 -148 74 -124 Z" fill="#FFFFFF" ${S(2.8)}/><path d="M40 -140 q4 -6 8 0 q4 -6 8 0 q4 -6 8 0" stroke="${INK}" stroke-width="1.8" fill="none"/>${mf(52, -130, 1.2)}`;
    m += [30, 60, 86].map((x, i) => `<path class="vsmoke" style="animation-delay: -${i * 0.8}s" d="M${x} -150 c-10 -10 10 -18 0 -30 c-10 -10 10 -18 0 -28" stroke="#FFFFFF" stroke-width="6" fill="none" stroke-linecap="round"/>`).join('');
    g += G(X(0.78), Y(480), s, m, 'pb pb2'); }
  g += V.pill(ox(0.78, -182), 360, '단어', '#B5473A', '口', 'pb pb2');
  { const kk = s * 1.05;
    // 日 kicks a 제기 straight up, 月 cheers
    { const x = X(0.5) - 52 * kk, y = Y(572); g += tFriend(x, y, '日', '#FF8A6B', kk, 'sway', 0, 0.9) + tFriend(X(0.5) + 52 * kk, y, '月', '#FFC845', kk, 'jump', 0.2);
      const jx = x + 26 * kk, jy = y - 6 * kk; g += `<g><animateTransform attributeName="transform" type="translate" values="0 0;0 ${r(-80 * kk)};0 0" keyTimes="0;.5;1" calcMode="spline" keySplines=".2 .7 .4 1;.6 0 .8 .3" dur="0.9s" repeatCount="indefinite"/><g transform="translate(${r(jx)} ${r(jy)}) scale(${r(kk * 1000) / 1000})"><path d="M-4 0 L-10 -22 M0 0 V-24 M4 0 L10 -22" stroke="#5CC08A" stroke-width="4" stroke-linecap="round"/><path d="M-4 0 L-10 -22 M0 0 V-24 M4 0 L10 -22" stroke="${INK}" stroke-width="1.2" stroke-linecap="round" opacity=".5"/><ellipse cx="0" cy="2" rx="9" ry="5" fill="#E8573A" ${S(2.2)}/></g></g>`; }
    // 山 & 水 spin a top (팽이치기)
    { const tx = X(0.66), ty = Y(690); g += tFriend(tx - 62 * kk, ty, '山', '#5CC08A', kk, 'sway', 0.4, 1.2) + tFriend(tx + 62 * kk, ty, '水', '#5BC0EB', kk, 'jump', 0.6);
      g += `<ellipse cx="${r(tx)}" cy="${r(ty + 2 * kk)}" rx="${r(16 * kk)}" ry="${r(4 * kk)}" fill="${INK}" opacity=".12"/><g transform="translate(${r(tx)} ${r(ty)}) scale(${r(kk * 1000) / 1000})"><g><animateTransform attributeName="transform" type="rotate" values="-8 0 0;8 0 0;-8 0 0" dur="0.5s" repeatCount="indefinite"/><path d="M0 0 L-22 -26 Q0 -40 22 -26 Z" fill="#FFC845" ${S(2.6)}/><ellipse cx="0" cy="-27" rx="22" ry="7" fill="#FF8A6B" ${S(2.6)}><animate attributeName="fill" values="#FF8A6B;#B79CF0;#5BC0EB;#FF8A6B" dur="0.6s" repeatCount="indefinite"/></ellipse><path d="M0 -34 V-44" stroke="${INK}" stroke-width="4" stroke-linecap="round"/></g></g>`; } }
  g += V.flowers(0.42, 700, 3);
  // river + arched bridge + boat
  g += `<rect x="0" y="${Y(728)}" width="${W}" height="${H - Y(728)}" fill="#7FD0F0" ${S(3)}/>`;
  for (let i = 0; i < 8; i++) g += `<path d="M${X(0.03 + i * 0.13)} ${Y(770 + (i % 2) * 22)} q${r(10 * s)} ${r(-8 * s)} ${r(20 * s)} 0 t${r(20 * s)} 0" stroke="#FFFFFF" stroke-width="${r(3 * s)}" fill="none" stroke-linecap="round"/>`;
  // 배에서 내려 걸어 들어가기는 hanjawalk.js 가 이 보드에 덧붙임 (배는 떠나지 않음)
  g += arrival(W, H, s, { kind: 'boat', ch: '日', c: '#FF8A6B', x: X(0.2), y: Y(806), k: s * 0.9, from: [W, 0], leave: [-W, 0], says: ['연못에 한자 보러 가자!', '만두 가게에서 단어 만들자!'] });
  g += G(X(0.5), Y(800), s, `<path d="M-110 0 C-90 -70 90 -70 110 0 L94 0 C76 -50 -76 -50 -94 0 Z" fill="#E8573A" ${S(3.5)}/><path d="M-100 -26 C-60 -84 60 -84 100 -26" stroke="${INK}" stroke-width="3" fill="none"/>` + [-80, -40, 0, 40, 80].map((x) => `<path d="M${x} ${-Math.round(52 - x * x / 300)} V${-Math.round(72 - x * x / 300)}" stroke="${INK}" stroke-width="5"/>`).join(''));

  g += `<g class="jsw">${V.vsign(0.9, 660, '한자 마을')}</g>`;
  const PA = placeFx(X, Y, s, 'a', { px: ox(0.22, 124), pillPy: 360, hx: 0.22, top: 200, base: 490, ax: ox(0.22, 178), ay: 420, dir: 'l' }), PB = placeFx(X, Y, s, 'b', { px: ox(0.78, -182), pillPy: 360, hx: 0.78, top: 200, base: 490, tap: [X(0.78) - 62 * s, Y(480) - 36 * s], ax: ox(0.78, -116), ay: 420, dir: 'r' });
  g += PA[0] + PB[0] + handTap(PA[2], PB[2], s);
  return [g, PA[1] + PB[1]];
}

const VIL = [['HangulVillage', '한글 마을 · 글자 텃밭 마을 (배경 시안)', hangulVillage], ['EnglishVillage', '영어 마을 · 구름 위 하늘 마을 (배경 시안)', englishVillage], ['HanjaVillage', '한자 마을 · 연못 등불 마을 (배경 시안)', hanjaVillage]];
for (const [name, title, fn] of VIL) for (const dev of ['pad', 'phone']) {
  const W = dev === 'pad' ? 1180 : 844, H = dev === 'pad' ? 820 : 390;
  const [vg, vh] = fn(dev), svg = `<svg class="{{rootCls}}" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="position: absolute; left: 0; top: 0">${vg}</svg>` + vh;
  fs.writeFileSync(path.join(OUT, (dev === 'pad' ? '' : 'Phone') + name + '.dc.html'), page((dev === 'pad' ? '' : '휴대폰 가로 · ') + title, W, H, svg, arriveLogic).replace('</style>', VCSS + ACSS + '</style>'));
}
