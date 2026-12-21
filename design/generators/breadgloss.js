// 보상 빵 친구 30개 — 광택 스타일 (2026-12-21 시안)
// 문제 화면 광택 식빵(app/src/problems/art/toast.ts gslice)과 한 가족:
//   진한 외곽선 없음 · 바탕색 + 오른쪽 아래 진한 음영 · 흰 광택 줄 · 바닥 그림자 · 큰 얼굴(눈 r5.5 #3B2A1E, 볼 #FF8FA3)
//   그라데이션/clipPath id 없음 (같은 빵이 한 화면에 여러 번 나와도 안전)
// 각 빵: 바닥 가운데가 0,0, 폭 약 100, 높이 약 80.
// 사용: node breadgloss.js  → ../screens/BreadsGloss.dc.html
//       require('./breadgloss.js').BREADS.melon.g()  (앱에 옮길 때 그대로 가져다 씀)
const fs = require('fs');
const f = (n) => Math.round(n * 100) / 100;
const EYE = '#3B2A1E';

/** 펜토 눈 얼굴 (2026-12-21 사용자 선택 C안: chars.js face() 모양을 0.85배) — 흰자+눈동자+반짝, 볼, 입.
 *  눈·입이 움직임: bfe 깜빡, bfp 눈동자 굴리기, bfm1 웃는 입 ↔ bfm2 벌린 입 ↔ bfm3 오 입.
 *  (x, y) = 예전 점 눈 자리, k = 예전 배율. 식빵 face(0,-50)은 translate(0 -54) scale(.85)와 같음.
 *  빵마다 --bd(애니메이션 시작 시점)를 달리해서 같이 움직이지 않음. 클래스는 bf* (캐릭터 css와 안 겹침). */
let BFN = 0;
const face = (x, y, k = 1) => {
  const d = -((BFN++ * 1.618) % 4.6).toFixed(2);
  return `<g transform="translate(${f(x)} ${f(y - 4 * k)}) scale(${f(0.85 * k)})" style="--bd: ${d}s">`
    + `<g class="bfe"><ellipse cx="-13" cy="1" rx="9.6" ry="10" fill="${EYE}" opacity=".1"/><ellipse cx="13" cy="1" rx="9.6" ry="10" fill="${EYE}" opacity=".1"/><ellipse cx="-13" cy="0" rx="9" ry="9.5" fill="#FFFFFF"/><ellipse cx="13" cy="0" rx="9" ry="9.5" fill="#FFFFFF"/>`
    + `<g class="bfp"><circle cx="-12" cy="1" r="5.6" fill="${EYE}"/><circle cx="14" cy="1" r="5.6" fill="${EYE}"/><circle cx="-10" cy="-1.4" r="2.1" fill="#FFFFFF"/><circle cx="16" cy="-1.4" r="2.1" fill="#FFFFFF"/></g></g>`
    + `<ellipse cx="-22" cy="14" rx="6" ry="3.8" fill="#FF9DB0" opacity=".85"/><ellipse cx="22" cy="14" rx="6" ry="3.8" fill="#FF9DB0" opacity=".85"/>`
    + `<path class="bfm1" d="M-7 14 Q0 21 7 14" stroke="${EYE}" stroke-width="3" fill="none" stroke-linecap="round"/>`
    + `<path class="bfm2" d="M-8 12.5 Q0 26 8 12.5 Z" fill="#8A2F3A"/>`
    + `<ellipse class="bfm3" cx="0" cy="17.5" rx="4" ry="4.8" fill="${EYE}"/></g>`;
};
/** soft floor shadow */
const shadow = (rx = 46, x = 0) => `<ellipse cx="${x}" cy="3" rx="${rx}" ry="6" fill="#A0622A" opacity=".18"/>`;
/** white shine stroke */
const shine = (d, w = 5, o = 0.7) => `<path d="${d}" stroke="#FFFFFF" stroke-opacity="${o}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
/** shape with a darker rim at the bottom-right: dark copy, lighter copy nudged up-left */
const blob = (d, base, dark, cx, cy, s = 0.93, dx = -2, dy = -2.5) => `<path d="${d}" fill="${dark}"/><path d="${d}" fill="${base}" transform="translate(${f(cx + dx)} ${f(cy + dy)}) scale(${s}) translate(${-cx} ${-cy})"/>`;
const oval = (cx, cy, rx, ry, base, dark, rot = 0) => { const t = rot ? ` transform="rotate(${rot} ${cx} ${cy})"` : ''; return `<g${t}><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${dark}"/><ellipse cx="${f(cx - rx * 0.05)}" cy="${f(cy - ry * 0.07)}" rx="${f(rx * 0.92)}" ry="${f(ry * 0.9)}" fill="${base}"/></g>`; };
const dots = (pts, c, rx = 2.6, ry = 1.5) => `<g fill="${c}">${pts.map(([a, b, rot = 30]) => `<ellipse cx="${a}" cy="${b}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${a} ${b})"/>`).join('')}</g>`;
const dome = (w, h, y0 = -4) => `M${-w} ${y0} C${f(-w * 1.06)} ${f(y0 - h * 1.3)} ${f(w * 1.06)} ${f(y0 - h * 1.3)} ${w} ${y0} Q0 ${y0 + 8} ${-w} ${y0} Z`;

// ---- 식빵: 문제 화면 광택 식빵 그대로 (toast.ts gslice) ----
const SL = 'M-40 0 V-50 C-56 -54 -58 -84 -36 -90 C-22 -102 22 -102 36 -90 C58 -84 56 -54 40 -50 V0 Z';
const SLI = 'M-32 -8 V-55 C-45 -58 -47 -79 -30 -83 C-18 -93 18 -93 30 -83 C47 -79 45 -58 32 -55 V-8 Z';
const gslice = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="3" rx="46" ry="6" fill="#A0622A" opacity=".18"/><path d="${SL}" fill="#E99A45"/><path d="M40 -50 C56 -54 58 -84 36 -90 C40 -80 44 -64 32 -55 V-8 H40 Z" fill="#D9822F"/><path d="${SLI}" fill="#FFF5DC"/><path d="M-32 -30 V-8 H32 V-30 Z" fill="#FBE6B8" opacity=".6"/>${shine('M-44 -70 C-46 -82 -36 -90 -26 -93')}<ellipse cx="18" cy="-74" rx="3" ry="2" fill="#F0CC8A"/><ellipse cx="-17" cy="-24" rx="3" ry="2" fill="#F0CC8A"/>${face(0, -50)}</g>`;

// crosshatch lines kept inside an ellipse (melon bread)
const hatch = (cx, cy, rx, ry, step) => { let d = ''; for (const sgn of [1, -1]) for (let c = -rx * 2; c <= rx * 2; c += step) { // line: v = sgn*u + c in unit-ish coords (u=x/rx*ry)
  const pts = []; // solve ((x)/rx)^2 + ((sgn*x*ry/rx + c)/ry)^2 = 1 with y = sgn*x*ry/rx + c  (45° in squashed space)
  const a = 2 / (rx * rx), b = (2 * sgn * c) / (rx * ry), q = (c * c) / (ry * ry) - 1, disc = b * b - 4 * a * q; if (disc <= 0) continue;
  [(-b - Math.sqrt(disc)) / (2 * a), (-b + Math.sqrt(disc)) / (2 * a)].forEach((x) => pts.push([f(cx + x), f(cy + (sgn * x * ry) / rx + c)]));
  d += `M${pts[0][0]} ${pts[0][1]} L${pts[1][0]} ${pts[1][1]} `; } return d; };

const RAW = {
  // ---------------- 수 세기
  sik: { name: '식빵', g: () => gslice(0, 0, 0.86) },
  danpat: { name: '단팥빵', g: () => shadow(46) + oval(0, -38, 49, 37, '#D99050', '#B06A2E') + `<ellipse cx="0" cy="-70" rx="12" ry="4.5" fill="#B06A2E" opacity=".55"/>` + dots([[-6, -71, 10], [4, -72, -20], [-1, -68, 70], [8, -69, 40]], '#FFF3D6', 2.6, 1.5) + shine('M-38 -52 C-34 -64 -22 -71 -10 -73') + face(0, -36, 0.95) },
  melon: { name: '멜론빵', g: () => shadow(46) + oval(0, -38, 50, 36, '#F6E27E', '#D9BE4E') + `<path d="${hatch(-2, -40, 42, 29, 15)}" stroke="#E2C553" stroke-width="2.6" stroke-linecap="round" opacity=".75"/>` + dots([[-30, -56], [22, -62], [34, -40], [-38, -34], [6, -66], [-14, -62]], '#FFFBE6', 1.8, 1.8) + shine('M-40 -50 C-34 -64 -20 -71 -6 -73') + face(0, -34, 0.95) },
  sora: { name: '소라빵', g: () => { const body = 'M-58 -20 C-52 -30 6 -72 30 -76 C40 -50 40 -24 30 -4 C6 -2 -50 -8 -58 -20 Z'; let rings = ''; [-34, -12, 10].forEach((x) => { const yt = -20 + (x + 58) * (-52 / 88), yb = -18 + (x + 58) * (12 / 88); rings += `M${f(x)} ${f(yt + 2)} Q${f(x + 9)} ${f((yt + yb) / 2)} ${f(x)} ${f(yb - 1)} `; });
    return shadow(48, -6) + blob(body, '#ECAA55', '#C9822F', -10, -36) + `<path d="${rings}" stroke="#D08A3A" stroke-width="3" fill="none" stroke-linecap="round"/>` + `<ellipse cx="32" cy="-40" rx="13" ry="34" fill="#C9822F"/><ellipse cx="33" cy="-40" rx="9.5" ry="29" fill="#6B3A22"/><path d="M30 -60 Q34 -50 31 -40 Q28 -30 33 -22" stroke="#9A5A35" stroke-width="3" fill="none" stroke-linecap="round"/>` + shine('M-48 -26 C-34 -40 -14 -56 6 -64', 4.5) + face(-6, -34, 0.8); } },
  donut: { name: '도넛', g: () => { const ring = (cx, cy, R, ry, rr, rry) => `M${cx - R} ${cy} a${R} ${ry} 0 1 0 ${2 * R} 0 a${R} ${ry} 0 1 0 ${-2 * R} 0 Z M${cx - rr} ${cy} a${rr} ${rry} 0 1 1 ${2 * rr} 0 a${rr} ${rry} 0 1 1 ${-2 * rr} 0 Z`;
    const icing = 'M-44 -52 C-46 -74 -20 -84 0 -84 C20 -84 46 -74 44 -52 C40 -46 36 -54 32 -46 C28 -38 22 -48 16 -42 C10 -36 4 -46 -2 -42 C-8 -38 -14 -46 -20 -42 C-26 -38 -30 -48 -36 -44 C-40 -42 -42 -48 -44 -52 Z';
    const sp = [[-30, -68, 30, '#5BC0EB'], [-14, -78, -20, '#FFE14D'], [18, -78, 50, '#A6D84A'], [32, -64, -40, '#FFFFFF'], [-36, -56, 70, '#FFE14D'], [26, -54, 10, '#5BC0EB'], [6, -80, 80, '#FFFFFF']];
    return shadow(48) + oval(0, -42, 52, 40, '#E8A95C', '#C98A45') + `<path d="${icing}" fill="#F27DA2"/><path d="${icing}" fill="#FF9EBB" transform="translate(-1.5 -2) scale(.97) translate(0 0)"/><ellipse cx="0" cy="-60" rx="15" ry="9.5" fill="#E8A95C"/><ellipse cx="0" cy="-60" rx="12" ry="7" fill="#B97A3A"/><ellipse cx="0" cy="-58.5" rx="9" ry="4.6" fill="#8E5A2A"/>`
      + sp.map(([a, b, rot, c]) => `<rect x="${a - 5}" y="${b - 1.7}" width="10" height="3.4" rx="1.7" fill="${c}" transform="rotate(${rot} ${a} ${b})"/>`).join('') + shine('M-38 -64 C-32 -76 -18 -81 -8 -82', 4.5) + face(0, -26, 0.85); } },
  // ---------------- 순서
  morning: { name: '모닝빵', g: () => shadow(44) + blob(dome(46, 56), '#EBAA5E', '#C9853C', 0, -36) + shine('M-36 -46 C-30 -60 -16 -67 -4 -68')  + face(0, -34, 0.95) },
  bagel: { name: '베이글', g: () => shadow(48) + oval(0, -32, 51, 30, '#DC9851', '#B4732F') + `<ellipse cx="0" cy="-44" rx="16" ry="7" fill="#B4732F"/><ellipse cx="0" cy="-43" rx="12" ry="4.6" fill="#8A5530"/>` + dots([[-34, -46, 20], [-22, -54, -20], [22, -54, 30], [34, -44, -30], [-40, -32, 60], [40, -30, -60], [10, -56, 10]], '#FFF3D6') + shine('M-42 -38 C-38 -48 -28 -54 -18 -56', 4.5) + face(0, -24, 0.85) },
  salt: { name: '소금빵', g: () => { const d = 'M-56 -10 C-62 -44 -30 -68 0 -68 C30 -68 62 -44 56 -10 C40 -2 -40 -2 -56 -10 Z';
    return shadow(50) + blob(d, '#EFB868', '#CE8E3E', 0, -36) + `<path d="M-32 -58 Q-24 -34 -36 -10 M0 -66 Q8 -38 0 -8 M32 -58 Q24 -34 36 -10" stroke="#DA9C4A" stroke-width="3.2" fill="none" stroke-linecap="round"/>` + shine('M-44 -40 C-40 -54 -26 -63 -12 -66') + [[-18, -60, 20], [14, -62, -10], [-4, -56, 45], [26, -52, 5], [-30, -50, -25]].map(([a, b, rot]) => `<rect x="${a - 2.6}" y="${b - 2.6}" width="5.2" height="5.2" rx="1.2" fill="#FFFFFF" transform="rotate(${rot} ${a} ${b})"/>`).join('') + face(0, -34, 0.92); } },
  roll: { name: '롤케이크', g: () => { const body = 'M-52 -8 Q-60 -8 -60 -18 V-60 Q-60 -70 -50 -70 H24 V-8 Z';
    const sp = 'M26 -39 m-3 0 a3 3 0 1 1 6 0 a9 9 0 1 1 -16 0 a15 15 0 1 1 28 0 a21 21 0 1 1 -40 0';
    return shadow(52, -4) + blob(body, '#F4C86C', '#D7A445', -18, -39) + `<path d="M-60 -26 H24" stroke="#FFF7E8" stroke-width="3" opacity=".5"/>` + `<circle cx="26" cy="-39" r="31" fill="#D7A445"/><circle cx="25" cy="-40" r="28.5" fill="#F4C86C"/><path d="${sp}" fill="none" stroke="#FFF7E8" stroke-width="6.5" stroke-linecap="round"/>` + shine('M-52 -60 H-16') + face(-30, -42, 0.75); } },
  twist: { name: '꽈배기', g: () => { const body = 'M-30 -12 C-62 -12 -62 -66 -30 -66 H30 C62 -66 62 -12 30 -12 Z'; let st = ''; for (let i = -2; i <= 2; i++) { const x = i * 18; st += `M${x - 9} -62 C${x - 3} -52 ${x + 2} -28 ${x + 9} -16 `; }
    return shadow(52) + blob(body, '#E8A651', '#C27E31', 0, -39) + `<path d="${st}" stroke="#CF8B3C" stroke-width="4" fill="none" stroke-linecap="round" opacity=".75"/>` + dots([[-44, -50], [-30, -24], [-10, -58], [10, -20], [28, -58], [44, -30], [36, -44], [-40, -34]], '#FFFFFF', 1.8, 1.8) + shine('M-44 -54 C-40 -60 -34 -62 -26 -62') + face(0, -40, 0.9); } },
  // ---------------- 가르기·모으기
  jjin: { name: '찐빵', g: () => shadow(46) + blob(dome(47, 60), '#FFFCF3', '#E9DCC4', 0, -38) + `<path d="M-6 -77 Q6 -74 0 -66 Q-4 -62 4 -60" stroke="#E2D2B4" stroke-width="3.5" fill="none" stroke-linecap="round"/>` + shine('M-38 -46 C-32 -62 -18 -70 -6 -72', 5, 0.95) + face(0, -36, 0.95) },
  pizza: { name: '피자빵', g: () => shadow(50) + oval(0, -28, 53, 26, '#E8A75A', '#C5833A') + `<path d="M-44 -38 C-44 -56 44 -56 44 -38 C44 -30 38 -26 34 -30 C30 -22 22 -24 18 -26 C12 -20 4 -24 0 -24 C-6 -20 -14 -24 -18 -26 C-24 -22 -32 -24 -34 -30 C-40 -26 -44 -30 -44 -38 Z" fill="#FFD45E"/>`
    + [[-36, -42], [36, -42], [0, -51]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="6.5" fill="#D9452B"/><circle cx="${a - 0.6}" cy="${b - 0.8}" r="5.4" fill="#EE5A3C"/><circle cx="${a - 2}" cy="${b - 2}" r="1.6" fill="#FFFFFF" opacity=".7"/>`).join('') + `<g fill="#5DB04A">${[[-24, -50], [26, -50], [-44, -34], [44, -32]].map(([a, b]) => `<rect x="${a - 3}" y="${b - 1.5}" width="6" height="3" rx="1.5" transform="rotate(35 ${a} ${b})"/>`).join('')}</g>` + shine('M-40 -46 C-34 -52 -26 -54 -18 -55', 3.5) + face(0, -36, 0.78) },
  hotdog: { name: '핫도그', g: () => shadow(52) + blob('M-54 -36 C-54 -2 54 -2 54 -36 Z', '#EBAA5E', '#C5853B', 0, -22) + `<rect x="-58" y="-50" width="116" height="22" rx="11" fill="#C8432A"/><rect x="-57" y="-51.5" width="112" height="19" rx="9.5" fill="#E8573A"/>` + shine('M-48 -46 H-26', 3.5) + `<path d="M-42 -40 Q-34 -46 -26 -40 Q-18 -34 -10 -40 Q-2 -46 6 -40 Q14 -34 22 -40 Q30 -46 38 -40" stroke="#FFD43B" stroke-width="4" fill="none" stroke-linecap="round"/>` + blob('M-52 -46 C-52 -78 52 -78 52 -46 Q0 -40 -52 -46 Z', '#EBAA5E', '#C5853B', 0, -58) + shine('M-38 -58 C-32 -68 -20 -72 -8 -72', 4.5) + face(0, -20, 0.78) },
  pumpkin: { name: '단호박빵', g: () => shadow(48) + oval(-24, -34, 27, 32, '#F39A2E', '#D27A18') + oval(24, -34, 27, 32, '#F39A2E', '#D27A18') + oval(0, -35, 30, 35, '#FDB04B', '#E08C24') + `<path d="M0 -68 Q-2 -80 8 -86" stroke="#4E8A2E" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M6 -78 C16 -88 28 -82 26 -74 C18 -72 10 -72 6 -78 Z" fill="#6DBB4A"/>` + shine('M-20 -52 C-18 -60 -12 -64 -6 -65', 4.5) + face(0, -34, 0.88) },
  cheese: { name: '치즈케이크', g: () => shadow(50) + `<path d="M-52 -4 L-52 -44 L46 -66 L52 -4 Z" fill="#F2D57E"/><path d="M-52 -4 L-52 -44 L40 -60 L44 -4 Z" fill="#FFE9A6"/><path d="M-52 -44 L46 -66 L49 -56 L-52 -36 Z" fill="#E8A75A"/><path d="M-52 -14 H50 V-4 H-52 Z" fill="#C98A4E"/><path d="M-52 -14 H44 V-11 H-52 Z" fill="#DDA163"/>` + shine('M-46 -38 L-24 -42', 3.5) + face(-6, -30, 0.85) },
  // ---------------- 덧셈
  baguette: { name: '바게트', g: () => `${shadow(54)}<g transform="rotate(-14 0 -36)">${blob('M-48 -18 C-70 -18 -70 -56 -48 -56 H48 C70 -56 70 -18 48 -18 Z', '#E6A65A', '#C27F36', 0, -37)}${[-40, 26].map((x) => `<path d="M${x - 8} -50 Q${x + 2} -44 ${x + 12} -26" stroke="#F8D69C" stroke-width="5.5" fill="none" stroke-linecap="round"/>`).join('')}${shine('M-56 -46 C-52 -51 -46 -52 -40 -52', 4)}</g>` + face(-6, -36, 0.85) },
  croissant: { name: '크루아상', g: () => { const lobe = (x, y, rx, ry, rot) => oval(x, y, rx, ry, '#ECA64D', '#C98232', rot); return shadow(52) + lobe(-48, -16, 12, 17, -58) + lobe(48, -16, 12, 17, 58) + lobe(-30, -28, 18, 24, -30) + lobe(30, -28, 18, 24, 30) + oval(0, -36, 26, 32, '#F1B45E', '#CE8A38') + `<path d="M-18 -56 Q0 -50 18 -56 M-22 -16 Q0 -10 22 -16" stroke="#D69445" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".7"/>` + shine('M-16 -60 C-12 -64 -6 -66 0 -66', 4) + face(0, -36, 0.85); } },
  pretzel: { name: '프레첼', g: () => { const d = 'M-28 -8 C-64 -28 -56 -88 -16 -80 C8 -74 10 -48 0 -36 C-10 -48 -8 -74 16 -80 C56 -88 64 -28 28 -8 M-28 -8 L14 -42 M28 -8 L-14 -42';
    return shadow(48) + `<path d="${d}" stroke="#A95F25" stroke-width="22" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="#CF8442" stroke-width="17" fill="none" stroke-linecap="round" stroke-linejoin="round" transform="translate(-1 -1.5)"/>` + shine('M-46 -50 C-48 -66 -36 -78 -22 -78', 4) + shine('M24 -80 C36 -82 46 -76 48 -66', 4) + oval(0, -34, 23, 19, '#D58C48', '#B06A2C') + dots([[-38, -66, 0], [36, -70, 0], [-46, -38, 0], [44, -36, 0], [-14, -14, 0], [16, -12, 0]], '#FFFFFF', 2.3, 2.3) + face(0, -36, 0.68); } },
  waffle: { name: '와플', g: () => { let dn = ''; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { if ((i === 1 || i === 2) && (j === 1 || j === 2)) continue; dn += `<rect x="${-38 + i * 20}" y="${-76 + j * 18}" width="16" height="14" rx="4" fill="#D69A47"/>`; }
    return shadow(48) + blob('M-30 -82 H30 Q46 -82 46 -66 V-20 Q46 -4 30 -4 H-30 Q-46 -4 -46 -20 V-66 Q-46 -82 -30 -82 Z', '#F2B860', '#CC913F', 0, -43) + dn + `<rect x="-20" y="-60" width="40" height="34" rx="10" fill="#F2B860"/><rect x="14" y="-90" width="22" height="14" rx="4" fill="#FFE27A"/><rect x="14" y="-90" width="22" height="5" rx="2.5" fill="#FFF3B8"/>` + shine('M-38 -70 C-38 -76 -34 -78 -28 -78', 4) + face(0, -45, 0.88); } },
  madeleine: { name: '마들렌', g: () => shadow(46) + blob('M-50 -8 C-52 -78 52 -78 50 -8 Q0 2 -50 -8 Z', '#F4C66C', '#D7A445', 0, -38) + [-34, -17, 0, 17, 34].map((x) => `<path d="M${f(x * 0.35)} -64 L${x} -12" stroke="#E2AE52" stroke-width="3" stroke-linecap="round" opacity=".6"/>`).join('') + `<ellipse cx="0" cy="-34" rx="28" ry="16" fill="#F4C66C"/>` + shine('M-40 -36 C-38 -52 -28 -62 -16 -64') + face(0, -36, 0.88) },
  // ---------------- 뺄셈
  cupcake: { name: '컵케이크', g: () => { const fr = 'M-42 -36 C-50 -62 -22 -64 -16 -72 C-8 -88 16 -86 20 -72 C36 -70 50 -58 42 -36 Z';
    return shadow(36) + blob('M-36 -38 L-28 -2 H28 L36 -38 Z', '#5BC0EB', '#3A9FCE', 0, -20) + [-18, -6, 6, 18].map((x) => `<path d="M${x} -34 L${f(x * 0.8)} -6" stroke="#8ED6F4" stroke-width="3" stroke-linecap="round"/>`).join('') + blob(fr, '#FFB8CC', '#F08EAE', 0, -56) + `<path d="M-30 -50 Q0 -42 30 -50" stroke="#FFD6E2" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="2" cy="-90" r="8" fill="#C83A28"/><circle cx="1" cy="-91" r="6.6" fill="#E8573A"/><circle cx="-1" cy="-93" r="2" fill="#FFFFFF" opacity=".8"/><path d="M3 -97 Q6 -104 12 -106" stroke="#4E8A2E" stroke-width="2.5" fill="none" stroke-linecap="round"/>` + shine('M-34 -54 C-32 -62 -24 -66 -18 -68', 4.5) + face(0, -58, 0.8); } },
  muffin: { name: '머핀', g: () => shadow(36) + blob('M-36 -44 L-28 -2 H28 L36 -44 Z', '#EEB868', '#CC913F', 0, -22) + [-24, 24].map((x) => `<path d="M${x} -40 L${f(x * 0.8)} -6" stroke="#F8D49A" stroke-width="3" stroke-linecap="round"/>`).join('') + blob('M-46 -40 C-56 -86 56 -86 46 -40 Q0 -32 -46 -40 Z', '#A0673F', '#7A4A2A', 0, -58) + dots([[-26, -62, 0], [4, -72, 0], [26, -58, 0], [-6, -54, 0], [-36, -48, 0], [38, -46, 0]], '#5A341E', 3.4, 3.4) + shine('M-36 -56 C-32 -66 -22 -72 -12 -74', 4.5, 0.5) + face(0, -24, 0.8) },
  eggtart: { name: '에그타르트', g: () => shadow(48) + blob('M-52 -42 L-42 -4 H42 L52 -42 Z', '#E9A859', '#C5833A', 0, -22) + [-38, -19, 0, 19, 38].map((x) => `<path d="M${x} -40 L${f(x * 0.82)} -8" stroke="#D49043" stroke-width="2.5" stroke-linecap="round" opacity=".7"/>`).join('') + `<ellipse cx="0" cy="-44" rx="52" ry="14" fill="#E9A859"/><ellipse cx="0" cy="-46" rx="42" ry="9.5" fill="#FFCC33"/><ellipse cx="-1" cy="-47" rx="39" ry="8" fill="#FFDE59"/><ellipse cx="-14" cy="-48" rx="9" ry="3.5" fill="#E8A030" opacity=".7"/><ellipse cx="16" cy="-46" rx="6" ry="2.5" fill="#E8A030" opacity=".6"/>` + shine('M-26 -50 C-20 -53 -12 -54 -6 -54', 3, 0.85) + face(0, -26, 0.78) },
  cookie: { name: '쿠키', g: () => shadow(42) + oval(0, -42, 42, 40, '#E7AE66', '#C58B43') + [[-24, -64], [20, -68], [-32, -36], [32, -32], [4, -12], [-14, -18]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="5.5" fill="#5E3620"/><circle cx="${a - 1.4}" cy="${b - 1.6}" r="1.6" fill="#8A5A3C"/>`).join('') + shine('M-32 -58 C-26 -70 -16 -76 -6 -78') + face(0, -42, 0.9) },
  macaron: { name: '마카롱', g: () => shadow(46) + oval(0, -18, 48, 15, '#B79CF0', '#9478D8') + `<path d="M-46 -18 Q-40 -12 -34 -18 Q-28 -12 -22 -18 Q-16 -12 -10 -18 Q-4 -12 2 -18 Q8 -12 14 -18 Q20 -12 26 -18 Q32 -12 38 -18 Q44 -12 46 -18" stroke="#CDB8FA" stroke-width="2.5" fill="none" opacity=".8"/>` + `<rect x="-42" y="-38" width="84" height="16" rx="8" fill="#FFF7E8"/><rect x="-42" y="-30" width="84" height="8" rx="4" fill="#F2E6D0"/>` + oval(0, -54, 50, 25, '#C3ABF7', '#9C80DE') + shine('M-38 -62 C-32 -72 -20 -77 -8 -78') + face(0, -52, 0.9) },
  // ---------------- 곱셈
  choux: { name: '슈크림', g: () => { const d = 'M-50 -10 C-62 -40 -38 -72 -12 -68 C-2 -86 30 -82 36 -62 C60 -58 62 -22 50 -10 Q0 0 -50 -10 Z';
    return shadow(50) + blob(d, '#F0BE70', '#CF9443', 0, -40) + `<path d="M-48 -22 Q0 -12 48 -22" stroke="#FFF7E8" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M-20 -66 Q-14 -58 -6 -62 M16 -74 Q20 -66 28 -66" stroke="#D99A4A" stroke-width="2.8" fill="none" stroke-linecap="round"/>` + dots([[-24, -60], [10, -70], [30, -54], [-38, -46], [40, -38], [-6, -72]], '#FFFFFF', 2.4, 2.4) + shine('M-44 -42 C-44 -54 -36 -62 -26 -64') + face(0, -42, 0.9); } },
  pancake: { name: '팬케이크', g: () => [0, 1, 2].map((i) => oval(0, -12 - i * 20, 52 - i * 2, 13, '#EDAE60', '#C98A3E') + `<ellipse cx="0" cy="${-8 - i * 20}" rx="${48 - i * 2}" ry="5" fill="#F8D49A" opacity=".55"/>`).join('').replace(/^/, shadow(50)) + `<path d="M-30 -60 C-36 -40 -22 -36 -24 -52 C-12 -40 18 -44 22 -58 C26 -44 34 -42 32 -56 Z" fill="#E38A22"/><ellipse cx="0" cy="-60" rx="34" ry="8" fill="#F29C2E"/><rect x="-12" y="-76" width="24" height="14" rx="4" fill="#FFE27A"/><rect x="-12" y="-76" width="24" height="5" rx="2.5" fill="#FFF3B8"/>` + face(0, -30, 0.8) },
  bungeo: { name: '붕어빵', g: () => { const body = 'M-48 -40 C-48 -74 28 -78 40 -40 C28 -4 -48 -6 -48 -40 Z';
    return shadow(50) + blob('M36 -40 L62 -64 Q66 -40 62 -16 Z', '#E0974A', '#BA7330', 50, -40) + blob(body, '#E59D4E', '#BA7330', -4, -40) + [8, 19, 30].map((x) => `<path d="M${x - 4} -56 Q${x + 5} -40 ${x - 4} -24" stroke="#C98436" stroke-width="3" fill="none" stroke-linecap="round"/>`).join('') + `<path d="M-6 -62 Q4 -66 10 -60" stroke="#C98436" stroke-width="3" fill="none" stroke-linecap="round"/>` + shine('M-40 -50 C-36 -62 -24 -68 -12 -70', 4.5) + face(-18, -42, 0.82); } },
  churros: { name: '츄러스', g: () => `${shadow(52)}<g transform="rotate(-16 0 -38)">${blob('M-44 -20 C-66 -20 -66 -58 -44 -58 H44 C66 -58 66 -20 44 -20 Z', '#DF9748', '#B5722C', 0, -39)}<path d="M-54 -50 H54 M-56 -39 H-30 M30 -39 H56 M-54 -28 H54" stroke="#C98436" stroke-width="3" stroke-linecap="round" opacity=".8"/>${shine('M-50 -53 H-30', 3.5)}${dots([[-40, -44], [-30, -26], [36, -52], [44, -34], [-48, -34], [30, -24], [-20, -54]], '#FFFFFF', 2, 2)}</g>` + `<ellipse cx="0" cy="-37" rx="26" ry="15" fill="#DF9748"/>` + face(0, -40, 0.82) },
  cake: { name: '딸기 케이크', g: () => shadow(50) + `<path d="M-52 -4 V-52 L44 -74 L52 -4 Z" fill="#E9DCC4"/><path d="M-52 -4 V-52 L40 -70 L44 -4 Z" fill="#FFF7E8"/><path d="M-52 -36 L42 -48 L43 -42 L-52 -30 Z" fill="#FF8FA3"/><path d="M-52 -20 L43 -26 L43.5 -22 L-52 -16 Z" fill="#FFC4D0"/><path d="M-52 -52 L44 -74 L48 -66 L-52 -44 Z" fill="#FFFFFF"/>`
    + `<path d="M0 -62 C-14 -62 -12 -84 0 -82 C12 -84 14 -62 0 -62 Z" fill="#C83A28"/><path d="M0 -63 C-12 -63 -10 -82 0 -80 C10 -82 12 -63 0 -63 Z" fill="#E8573A"/><g fill="#FFE9A6">${[[-4, -74], [4, -72], [0, -68]].map(([a, b]) => `<ellipse cx="${a}" cy="${b}" rx="1.2" ry="1.6"/>`).join('')}</g><path d="M-6 -82 L0 -88 L6 -82" stroke="#4E8A2E" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` + shine('M-46 -46 L-30 -49', 3.5) + face(-4, -28, 0.85) },
};

const BREADS = RAW;
/** bread key for each 셈 빵집 unit (row) and level (column) — same as app/src/rewards/breads.ts */
const BREAD_GRID = [
  ['sik', 'danpat', 'melon', 'sora', 'donut'],
  ['morning', 'bagel', 'salt', 'roll', 'twist'],
  ['jjin', 'pizza', 'hotdog', 'pumpkin', 'cheese'],
  ['baguette', 'croissant', 'pretzel', 'waffle', 'madeleine'],
  ['cupcake', 'muffin', 'eggtart', 'cookie', 'macaron'],
  ['choux', 'pancake', 'bungeo', 'churros', 'cake'],
];
const UNITS = ['수 세기', '순서', '가르기·모으기', '덧셈', '뺄셈', '곱셈'];
const UNIT_C = ['#FF8A68', '#FFB547', '#5BC0EB', '#6DCB7A', '#B79CF0', '#FF8FB8'];
const CSS = '.tbeye{animation:tbblink 3.6s infinite;transform-box:fill-box;transform-origin:50% 50%}@keyframes tbblink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}.bfe{transform-box:fill-box;transform-origin:center;animation:bfblink 4.2s infinite;animation-delay:var(--bd,0s)}@keyframes bfblink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}.bfp{animation:bflook 5s ease-in-out infinite;animation-delay:var(--bd,0s)}@keyframes bflook{0%,18%{transform:translate(0,0)}24%,40%{transform:translate(-2.5px,0)}46%,62%{transform:translate(2.5px,-1px)}68%,84%{transform:translate(0,1.5px)}90%,100%{transform:translate(0,0)}}.bfm1{animation:bfq1 4.6s infinite;animation-delay:var(--bd,0s)}.bfm2{opacity:0;animation:bfq2 4.6s infinite;animation-delay:var(--bd,0s)}.bfm3{opacity:0;animation:bfq3 4.6s infinite;animation-delay:var(--bd,0s)}@keyframes bfq1{0%,55%{opacity:1}57%,86%{opacity:0}88%,100%{opacity:1}}@keyframes bfq2{0%,55%{opacity:0}57%,70%{opacity:1}72%,100%{opacity:0}}@keyframes bfq3{0%,70%{opacity:0}72%,86%{opacity:1}88%,100%{opacity:0}}.bb{animation:bbhop 2.4s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}@keyframes bbhop{0%,60%,100%{transform:translateY(0) scale(1,1)}68%{transform:translateY(0) scale(1.05,.94)}78%{transform:translateY(-6%) scale(.97,1.04)}88%{transform:translateY(0) scale(1,1)}}@media (prefers-reduced-motion: reduce){.tbeye,.bb,.bfe,.bfp,.bfm1,.bfm2,.bfm3{animation:none!important}.bfm2,.bfm3{opacity:0}.bfm1{opacity:1}}';

function board() {
  const INK = '#5A3A22';
  let g = `<text x="40" y="66" font-size="38" class="h" fill="${INK}">보상 빵 친구 30 · 광택 시안</text><text x="470" y="63" font-size="19" fill="#9A7A5C">문제 화면 식빵과 같은 그림체로 다시 그렸어요 (줄 = 단원, 칸 = 레벨 1~5)</text>`;
  BREAD_GRID.forEach((row, ri) => {
    const y = 96 + ri * 120;
    g += `<rect x="28" y="${y}" width="1124" height="110" rx="26" fill="#FFFFFF" opacity=".7"/>`;
    g += `<rect x="44" y="${y + 37}" width="150" height="36" rx="18" fill="${UNIT_C[ri]}"/><text x="119" y="${y + 62}" text-anchor="middle" font-size="21" class="h" fill="#FFFFFF">${UNITS[ri]}</text>`;
    row.forEach((k, ci) => {
      const x = 300 + ci * 192, by = y + 84;
      g += `<g transform="translate(${x} ${by}) scale(.82)"><g class="bb" style="animation-delay: -${((ri * 5 + ci) * 0.37 % 2.4).toFixed(2)}s">${BREADS[k].g()}</g></g>`;
      g += `<text x="${x}" y="${y + 104}" text-anchor="middle" font-size="16" class="h" fill="${INK}">${BREADS[k].name}</text>`;
    });
  });
  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<title>보상 빵 친구 광택 시안</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jua&family=Gowun+Dodum&display=swap">
<style>body{margin:0}.h{font-family:'Jua',sans-serif;font-weight:400}${CSS}</style>
</helmet>
<div style="position: relative; width: 1180px; height: 820px; overflow: hidden; background: #FFF4E2; font-family: 'Gowun Dodum', sans-serif">
<svg width="1180" height="820" viewBox="0 0 1180 820" style="position: absolute; left: 0; top: 0">${g}</svg>
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":1180,"height":820}}'>
class Component extends DCLogic {
renderVals() { return {}; }
}
</script>
</body>
</html>
`;
}

// 크게 보기 보드: 30개를 6열 × 5줄로 크게 (눈·입 움직임 확인용)
function zoomBoard() {
  const INK = '#5A3A22', W = 1500, H = 1280, cols = 6, cw = 240, x0 = (W - cols * cw) / 2 + cw / 2, top = 150, rh = 224;
  let g = `<text x="50" y="76" font-size="42" class="h" fill="${INK}">보상 빵 친구 30 · 크게 보기</text><text x="50" y="114" font-size="21" fill="#9A7A5C">펜토 눈(0.85배) · 눈 깜빡임 · 눈동자 굴리기 · 입 모양 바뀜</text>`;
  BREAD_GRID.flat().forEach((k, i) => {
    const c = i % cols, ro = Math.floor(i / cols), x = x0 + c * cw, y = top + ro * rh;
    g += `<rect x="${x - cw / 2 + 10}" y="${y}" width="${cw - 20}" height="${rh - 16}" rx="28" fill="#FFFFFF" opacity=".6"/>`;
    g += `<g transform="translate(${x} ${y + 158}) scale(1.6)"><g class="bb" style="animation-delay: -${((i * 0.37) % 2.4).toFixed(2)}s">${BREADS[k].g()}</g></g>`;
    g += `<text x="${x}" y="${y + 194}" text-anchor="middle" font-size="24" class="h" fill="${INK}">${BREADS[k].name}</text>`;
  });
  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<title>보상 빵 친구 크게 보기</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jua&family=Gowun+Dodum&display=swap">
<style>body{margin:0}.h{font-family:'Jua',sans-serif;font-weight:400}${CSS}</style>
</helmet>
<div style="position: relative; width: ${W}px; height: ${H}px; overflow: hidden; background: #FFF4E2; font-family: 'Gowun Dodum', sans-serif">
<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="position: absolute; left: 0; top: 0">${g}</svg>
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":${W},"height":${H}}}'>
class Component extends DCLogic {
renderVals() { return {}; }
}
</script>
</body>
</html>
`;
}

module.exports = { BREADS, BREAD_GRID, face, shadow, shine, blob, oval, CSS };
if (require.main === module) {
  const dir = require('path').join(__dirname, '../screens/');
  fs.writeFileSync(dir + 'BreadsGloss.dc.html', board());
  fs.writeFileSync(dir + 'BreadsGlossZoom.dc.html', zoomBoard());
  console.log('wrote BreadsGloss + BreadsGlossZoom');
}
