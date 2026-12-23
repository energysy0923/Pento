// 글씨 공방(가칭, 숫자 따라쓰기) 시안 보드를 만든다. 앱 코드는 건드리지 않는다 — 시안만.
//   node design/generators/writing.js
// 만드는 보드 (패드 1180×820 + 휴대폰 844×390):
//   WritingVillage   숫자 마을: 셈 빵집과 퍼즐 탑 사이 작은 글씨 공방 + 갈림길 (NumberVillage 보드를 바탕으로)
//   WritingSubject   글씨 공방 입구: 레벨 5개 + 숫자 친구 도감 버튼
//   WritingTrace     문제 (a) 획 안내       WritingDraw  (b) 쓰는 중 + 펜 고르기 열림
//   WritingOops      (c) 길에서 벗어남      WritingDone  (d) 완성 무지개 + 짠!
//   WritingCount     레벨 4 그림 세고 쓰기  WritingTwo   레벨 5 두 자리 수(빈칸)
//   WritingBook      숫자 친구 도감 (0~9)
// 휴대폰판은 앞에 Phone. 광택 스타일: 진한 외곽선 없음, 평면색 + 음영 + 흰 하이라이트, Jua.
const fs = require('fs');
const path = require('path');
const { CH, css: charCss } = require('./chars.js');

const OUT = path.join(__dirname, '..', 'screens');
const E = '#2E2A3A', INK = '#2B3560';
const r = (n) => Math.round(n * 10) / 10;

// ---------- 숫자 획 (100×140 상자, 획 순서대로) ----------
const DIG = {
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

// 경로를 점으로 바꾼다 (M L H V C, 절댓값만)
function samplePath(d, step = 1.5) {
  const t = d.match(/[MLHVC]|-?\d*\.?\d+/g); let i = 0, cmd = '', x = 0, y = 0; const pts = [];
  const num = () => +t[i++];
  while (i < t.length) {
    if (/[MLHVC]/.test(t[i])) cmd = t[i++];
    if (cmd === 'M') { x = num(); y = num(); pts.push([x, y]); cmd = 'L'; }
    else if (cmd === 'L' || cmd === 'H' || cmd === 'V') {
      const nx = cmd === 'V' ? x : num(), ny = cmd === 'H' ? y : cmd === 'V' ? num() : num();
      const n = Math.max(1, Math.ceil(Math.hypot(nx - x, ny - y) / step));
      for (let k = 1; k <= n; k++) pts.push([x + (nx - x) * k / n, y + (ny - y) * k / n]);
      x = nx; y = ny;
    } else if (cmd === 'C') {
      const a = [num(), num(), num(), num(), num(), num()];
      const p0 = [x, y], p1 = [a[0], a[1]], p2 = [a[2], a[3]], p3 = [a[4], a[5]];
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
// 경로 위 비율 f 지점과 방향
function at(d, f) {
  const p = samplePath(d); const L = [0];
  for (let k = 1; k < p.length; k++) L.push(L[k - 1] + Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]));
  const want = L[L.length - 1] * f; let k = 1; while (k < p.length - 1 && L[k] < want) k++;
  const a = p[k - 1], b = p[k];
  return { x: b[0], y: b[1], ang: Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI };
}
const startOf = (d) => samplePath(d)[0];
const endOf = (d) => { const p = samplePath(d); return p[p.length - 1]; };

// 아이가 그린 듯한 크레용 선 (비율 f까지, 살짝 흔들림)
function crayon(d, f, color, w = 9, seed = 1, off = 0) {
  const p = samplePath(d, 2); const n = Math.max(2, Math.round(p.length * f));
  const q = p.slice(0, n).map(([x, y], k) => [x + Math.sin(k * 0.18 + seed) * 0.9 + Math.sin(k * 0.9 + seed) * 0.25, y + Math.cos(k * 0.15 + seed * 1.7) * 0.9 + Math.cos(k * 0.8) * 0.25]);
  const dd = 'M' + q.map(([x, y]) => `${r(x)} ${r(y)}`).join(' L');
  return `<path d="${dd}" stroke="${color}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
    + `<path d="${dd}" stroke="#FFFFFF" stroke-opacity=".3" stroke-width="${r(w * 0.22)}" stroke-dasharray="7 5 2 6" fill="none" stroke-linecap="round" transform="translate(-.8 -.8)"/>`;
}

// ---------- 공통 그림 ----------
const font = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jua&display=swap">';
const localCss = `.h{font-family:'Jua',sans-serif;font-weight:400}
.wglow{animation:wglow 1.4s ease-in-out infinite}@keyframes wglow{50%{opacity:.35}}
.wpop{transform-box:fill-box;transform-origin:50% 100%;animation:wpop 1s cubic-bezier(.3,1.6,.5,1) infinite}@keyframes wpop{0%,100%{transform:translateY(0) scale(1)}40%{transform:translateY(-14px) scale(1.06,.96)}}
.wtw{transform-box:fill-box;transform-origin:center;animation:wtw 1.8s ease-in-out infinite}@keyframes wtw{50%{transform:scale(.5) rotate(30deg);opacity:.5}}
.wbob{animation:wbob 2.4s ease-in-out infinite}@keyframes wbob{50%{transform:translateY(-5px)}}
@media (prefers-reduced-motion: reduce){.wglow,.wpop,.wtw,.wbob{animation:none!important}}`;

function board(name, title, W, H, inner) {
  const html = `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<title>${title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
${font}
<style>
${charCss}
${localCss}
</style>
</helmet>
<div style="width: ${W}px; height: ${H}px; position: relative; overflow: hidden; background: #EAF6FF; font-family: 'Jua', sans-serif">
<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${title}">${inner}</svg>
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
  fs.writeFileSync(path.join(OUT, name + '.dc.html'), html);
  console.log('wrote', name);
}

const DEFS = `<defs>
<pattern id="wpeg" width="28" height="28" patternUnits="userSpaceOnUse"><circle cx="14" cy="14" r="2.4" fill="#C3E6DA"/></pattern>
<pattern id="wgrid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0 H0 V24" fill="none" stroke="#E2F1EC" stroke-width="1.4"/></pattern>
<linearGradient id="wrb" x1="0" y1="0" x2="100" y2="140" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FF6B6B"/><stop offset=".2" stop-color="#FF9F43"/><stop offset=".4" stop-color="#FFD43B"/><stop offset=".6" stop-color="#51CF66"/><stop offset=".8" stop-color="#4DABF7"/><stop offset="1" stop-color="#9775FA"/></linearGradient>
<linearGradient id="wrbh" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FF6B6B"/><stop offset=".25" stop-color="#FFD43B"/><stop offset=".5" stop-color="#51CF66"/><stop offset=".75" stop-color="#4DABF7"/><stop offset="1" stop-color="#9775FA"/></linearGradient>
<radialGradient id="wsoft"><stop offset="0" stop-color="#FFF4B8" stop-opacity=".95"/><stop offset="1" stop-color="#FFF4B8" stop-opacity="0"/></radialGradient>
</defs>`;

// 배경: 하늘색 타공판 벽 + 연필 가랜드 + 나무 책상
function bg(W, H, P) {
  const deskY = P ? 742 : 362, k = P ? 1 : 0.42;
  let g = `<rect width="${W}" height="${H}" fill="#E4F5EF"/><rect width="${W}" height="${deskY}" fill="url(#wpeg)"/>`;
  // 작업대: 자작나무 상판 + 민트 서랍
  g += `<rect y="${deskY}" width="${W}" height="${H - deskY}" fill="#8FD9C5"/><rect y="${deskY}" width="${W}" height="${P ? 14 : 7}" fill="#F6E6C8"/><rect y="${deskY + (P ? 14 : 7)}" width="${W}" height="${P ? 5 : 3}" fill="#E2CFA8"/>`;
  const dw = P ? 260 : 190, dy0 = deskY + (P ? 30 : 13), dh = H - deskY - (P ? 42 : 18);
  if (dh > 10) for (let x = P ? 40 : 20; x + dw < W; x += dw + (P ? 30 : 20)) g += `<rect x="${x}" y="${dy0}" width="${dw}" height="${dh}" rx="${P ? 12 : 6}" fill="#A6E4D3"/><rect x="${x + dw / 2 - (P ? 22 : 12)}" y="${dy0 + dh / 2 - (P ? 5 : 2.5)}" width="${P ? 44 : 24}" height="${P ? 10 : 5}" rx="${P ? 5 : 2.5}" fill="#FFFFFF"/>`;
  // 빨랫줄 + 집게로 건 그림 종이 (숫자 낙서)
  const cols = ['#FF7A59', '#4DABF7', '#51CF66', '#9775FA', '#FFB020', '#FF6B9A'];
  const top = P ? 10 : 3, endX = P ? W - 250 : W + 10, sag = P ? 9 : 5;
  g += `<path d="M-10 ${top} Q${endX / 2} ${top + sag * 2} ${endX} ${top}" stroke="#9C7A58" stroke-width="${P ? 2.4 : 1.4}" fill="none"/>`;
  let i = 0;
  for (let x = P ? 40 : 22; x < endX - 20; x += P ? 74 : 58, i++) {
    const t = (x + 10) / (endX + 10), yy = top + sag * 2 * 2 * t * (1 - t);
    const rot = i % 2 ? 5 : -5, c = cols[i % 6];
    g += `<g transform="translate(${r(x)} ${r(yy)}) scale(${P ? 0.86 : 0.34}) rotate(${rot})"><rect x="-20" y="4" width="40" height="46" rx="4" fill="#DCEFE8"/><rect x="-21" y="2" width="40" height="46" rx="4" fill="#FFFFFF"/><text x="-1" y="38" text-anchor="middle" font-size="30" fill="${c}" class="h">${(i % 9) + 1}</text><rect x="-4" y="-6" width="7" height="16" rx="2" fill="${['#FFC845', '#FF9EC4', '#7FD6C2'][i % 3]}"/></g>`;
  }
  if (P) {
    // 작은 창 (하늘·구름) + 창틀 화분
    const wx = W - 214, wy = 6;
    g += `<rect x="${wx}" y="${wy}" width="120" height="58" rx="12" fill="#FFFFFF"/><rect x="${wx + 7}" y="${wy + 6}" width="106" height="46" rx="8" fill="#BFE6FF"/><g transform="translate(${wx + 40} ${wy + 26})"><circle r="8" fill="#FFFFFF"/><circle cx="10" cy="3" r="7" fill="#FFFFFF"/><circle cx="-9" cy="4" r="6" fill="#FFFFFF"/></g><circle cx="${wx + 92}" cy="${wy + 20}" r="8" fill="#FFE066"/><path d="M${wx + 60} ${wy + 6} V${wy + 52} M${wx + 7} ${wy + 29} H${wx + 113}" stroke="#FFFFFF" stroke-width="4"/>`;
    g += `<g transform="translate(${wx + 150} ${wy + 58})"><path d="M-14 -20 H14 L10 0 H-10 Z" fill="#FF9F7A"/><path d="M0 -20 C-2 -30 -10 -34 -14 -30 C-10 -26 -4 -24 0 -20 Z M0 -20 C2 -32 12 -36 16 -30 C12 -26 6 -24 0 -20 Z" fill="#6CC046"/></g>`;
  }
  return g;
}
// 세로 색연필 (위가 몸통, 아래가 촉). 원점 = 위 가운데
function pencilV(c, len = 34) {
  const sh = { '#FF8A6B': '#E66E50', '#FFC845': '#E9AE2A', '#A6D84A': '#86BC30', '#5BC0EB': '#3EA2CF', '#B79CF0': '#987CD8', '#FF9EC4': '#E87FA8' }[c] || c;
  return `<rect x="-7" y="0" width="14" height="${len}" rx="3" fill="${c}"/><rect x="3" y="0" width="4" height="${len}" fill="${sh}"/><rect x="-5" y="3" width="3" height="${len - 8}" rx="1.5" fill="#FFFFFF" opacity=".45"/>`
    + `<path d="M-7 ${len} L7 ${len} L0 ${len + 16} Z" fill="#F2CF9B"/><path d="M0 ${len} L7 ${len} L0 ${len + 16} Z" fill="#E4B97E"/><path d="M-2.6 ${len + 10} L2.6 ${len + 10} L0 ${len + 16} Z" fill="${c}"/>`;
}
// 비스듬한 연필 아이콘 (원점 가운데)
const pencilIcon = (c = '#FFC845', s = 1) => `<g transform="scale(${s}) rotate(40)"><rect x="-5" y="-16" width="10" height="22" rx="2" fill="${c}"/><rect x="1.5" y="-16" width="3.5" height="22" fill="#000" opacity=".12"/><path d="M-5 6 L5 6 L0 16 Z" fill="#F2CF9B"/><path d="M-1.8 12.4 L1.8 12.4 L0 16 Z" fill="${E}"/><rect x="-5" y="-20" width="10" height="5" rx="2" fill="#F7A9A2"/></g>`;

function pento(x, y, w, mood = '') {
  const h = w * 170 / 120;
  return `<g class="${mood}"><svg x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${r(h)}" viewBox="0 0 120 170" overflow="visible"><g class="body">${CH.pento.art()}</g></svg></g>`;
}
function bubble(x, y, w, h, text, fs, tail = 'left', color = INK) {
  const tl = tail === 'left' ? `<path d="M${x + 2} ${y + h * 0.42} L${x - 16} ${y + h * 0.58} L${x + 4} ${y + h * 0.66} Z" fill="#FFFFFF"/>`
    : tail === 'down' ? `<path d="M${x + 30} ${y + h - 2} L${x + 24} ${y + h + 16} L${x + 48} ${y + h - 2} Z" fill="#FFFFFF"/>` : '';
  const lines = Array.isArray(text) ? text : [text];
  const lh = fs * 1.25, ty = y + h / 2 - (lines.length - 1) * lh / 2 + fs * 0.36;
  return `<rect x="${x}" y="${y + 4}" width="${w}" height="${h}" rx="${Math.min(28, h / 2)}" fill="#C9D6E6" opacity=".55"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.min(28, h / 2)}" fill="#FFFFFF"/>${tl}`
    + lines.map((l, k) => `<text x="${x + w / 2}" y="${r(ty + k * lh)}" text-anchor="middle" font-size="${fs}" fill="${color}" class="h">${l}</text>`).join('');
}
function pill(x, y, w, h, c, sh, inner) {
  return `<rect x="${x}" y="${y + 5}" width="${w}" height="${h}" rx="${h / 2}" fill="${sh}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${c}"/><rect x="${x + h * 0.3}" y="${y + h * 0.12}" width="${w - h * 0.6}" height="${h * 0.2}" rx="${h * 0.1}" fill="#FFFFFF" opacity=".35"/>${inner}`;
}
function card(x, y, w, h, fill = '#FFFFFF', rad = 28, sh = '#C9D6E6') {
  return `<rect x="${x}" y="${y + 6}" width="${w}" height="${h}" rx="${rad}" fill="${sh}" opacity=".6"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rad}" fill="${fill}"/>`;
}
function closeBtn(cx, cy, R, back = false) {
  const m = back ? `<path d="M${cx + R * 0.12} ${cy - R * 0.32} L${cx - R * 0.2} ${cy} L${cx + R * 0.12} ${cy + R * 0.32}" stroke="#C08A5A" stroke-width="${R * 0.16}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
    : `<path d="M${cx - R * 0.26} ${cy - R * 0.26} L${cx + R * 0.26} ${cy + R * 0.26} M${cx + R * 0.26} ${cy - R * 0.26} L${cx - R * 0.26} ${cy + R * 0.26}" stroke="#C08A5A" stroke-width="${R * 0.14}" stroke-linecap="round"/>`;
  return `<circle cx="${cx}" cy="${cy + 4}" r="${R}" fill="#E5D3BC"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="#FFFFFF"/>${m}`;
}
const BLUE = '#5AAEF0', BLUE_SH = '#3F8FD6', GREEN = '#4CC36E', GREEN_SH = '#34A055', YEL = '#FFC845', YEL_SH = '#E2A62A';

// 숫자 상자(깍두기 칸) 안 좌표: 100×140 → 크기 s 칸 가운데
const boxK = (s) => s * 0.74 / 140;
function kkBox(cx, cy, s) {
  const x = cx - s / 2, y = cy - s / 2;
  return `<rect x="${x}" y="${y + 5}" width="${s}" height="${s}" rx="${s * 0.05}" fill="#D7E8F6"/><rect x="${x}" y="${y}" width="${s}" height="${s}" rx="${s * 0.05}" fill="#FFFDF7"/>`
    + `<rect x="${x + 3}" y="${y + 3}" width="${s - 6}" height="${s - 6}" rx="${s * 0.045}" fill="none" stroke="#A9D3F3" stroke-width="${Math.max(2, s * 0.009)}"/>`
    + `<path d="M${cx} ${y + 10} V${y + s - 10} M${x + 10} ${cy} H${x + s - 10}" stroke="#C6E2F7" stroke-width="${Math.max(1.5, s * 0.006)}" stroke-dasharray="${s * 0.025} ${s * 0.02}"/>`;
}
const inBox = (cx, cy, s, body) => { const k = boxK(s); return `<g transform="translate(${r(cx - 50 * k)} ${r(cy - 70 * k)}) scale(${r(k * 1000) / 1000})">${body}</g>`; };

// 획 안내: mode = 'trace'(점선 길) | 'arrow'(출발점·화살표만) ; cur = 지금 쓸 획 번호, done = 끝낸 획(크레용으로)
function guide(d, { mode = 'trace', cur = 0, show = true } = {}) {
  const S = DIG[d]; let g = '';
  if (mode === 'trace') {
    S.forEach((p, i) => { g += `<path d="${p}" stroke="#EAF3FB" stroke-width="20" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`; });
    S.forEach((p, i) => {
      const now = i === cur;
      if (now) g += `<path class="wglow" d="${p}" stroke="#FFE37A" stroke-opacity=".7" stroke-width="24" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
      g += `<path d="${p}" stroke="${now ? '#FF9A4D' : '#BFD6EA'}" stroke-width="${now ? 3.4 : 2.6}" stroke-dasharray="5 4.5" fill="none" stroke-linecap="round"/>`;
    });
  }
  if (show) {
    const p = S[cur];
    if (mode === 'trace' || mode === 'arrow') {
      for (const f of mode === 'arrow' ? [0.22, 0.5, 0.78] : [0.3, 0.62]) {
        const a = at(p, f);
        g += `<g transform="translate(${r(a.x)} ${r(a.y)}) rotate(${r(a.ang)}) scale(${mode === 'arrow' ? 1.7 : 1})"><path d="M-4 -5 L3 0 L-4 5" stroke="${mode === 'arrow' ? '#FF8A3D' : '#FF8A3D'}" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;
      }
      const [sx, sy] = startOf(p), [ex, ey] = endOf(p);
      g += `<circle cx="${r(ex)}" cy="${r(ey)}" r="5.2" fill="#FF6B7A"/><circle cx="${r(ex)}" cy="${r(ey)}" r="2" fill="#FFFFFF"/>`;
      g += `<circle class="wglow" cx="${r(sx)}" cy="${r(sy)}" r="10" fill="#7BE08F" opacity=".45"/><circle cx="${r(sx)}" cy="${r(sy)}" r="6.4" fill="${GREEN}"/><circle cx="${r(sx - 1.6)}" cy="${r(sy - 1.6)}" r="2" fill="#FFFFFF" opacity=".8"/>`;
    }
    // 획 번호 배지
    if (S.length > 1) S.forEach((p, i) => {
      const [sx, sy] = startOf(p); const dx = i === 0 ? -10 : 11, dy = -9;
      g += `<circle cx="${r(sx + dx)}" cy="${r(sy + dy)}" r="5.6" fill="${i === cur ? '#FF8A3D' : '#BFD6EA'}"/><text x="${r(sx + dx)}" y="${r(sy + dy + 2.6)}" text-anchor="middle" font-size="7.4" fill="#FFFFFF" class="h">${i + 1}</text>`;
    });
  }
  return g;
}

// 숫자 친구 (0~9) — 숫자 모양이 주인공, 작은 소품 하나씩
const FR = {
  0: { c: '#FF9EC4', sh: '#E87FA8', name: '동글이', f: [0, 0.0] },
  1: { c: '#FF8A6B', sh: '#E66E50', name: '쭉쭉이', f: [0, 0.3] },
  2: { c: '#FFC845', sh: '#E9AE2A', name: '꽥꽥이', f: [0, 0.12] },
  3: { c: '#5BC0EB', sh: '#3EA2CF', name: '구름이', f: [0, 0.1] },
  4: { c: '#A6D84A', sh: '#86BC30', name: '돛단이', f: [0, 0.78] },
  5: { c: '#B79CF0', sh: '#987CD8', name: '모자돌이', f: [0, 0.62] },
  6: { c: '#FF9F5A', sh: '#E8803A', name: '달팽이', f: [0, 0.9] },
  7: { c: '#4FD1C5', sh: '#33B3A7', name: '미끄럼이', f: [0, 0.32] },
  8: { c: '#7DA7F5', sh: '#5F89DA', name: '눈사람', f: [0, 0.0] },
  9: { c: '#F77FA8', sh: '#DA6089', name: '풍선이', f: [0, 0.1] },
};
function friendFace(x, y, s = 1, mood = 'smile') {
  const eye = (ex) => `<ellipse cx="${ex}" cy="0" rx="4.4" ry="4.8" fill="#FFFFFF"/><circle cx="${ex + 0.5}" cy="0.6" r="2.8" fill="${E}"/><circle cx="${ex + 1.5}" cy="-0.8" r="1" fill="#FFFFFF"/>`;
  const mouth = mood === 'open' ? `<path d="M-4 5 Q0 11 4 5 Z" fill="#8A2F3A"/>` : `<path d="M-3.4 5.2 Q0 8.6 3.4 5.2" stroke="${E}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
  return `<g transform="translate(${r(x)} ${r(y)}) scale(${s})">${eye(-6)}${eye(6)}<ellipse cx="-10.5" cy="5" rx="2.6" ry="1.6" fill="#FF8FA3" opacity=".85"/><ellipse cx="10.5" cy="5" rx="2.6" ry="1.6" fill="#FF8FA3" opacity=".85"/>${mouth}</g>`;
}
function friendArt(d, gray = false, mood = 'smile') {
  const F = FR[d], S = DIG[d]; const c = gray ? '#DCD6CE' : F.c, sh = gray ? '#CFC8BF' : F.sh;
  let g = S.map((p) => `<path d="${p}" stroke="${sh}" stroke-width="24" fill="none" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 3.5)"/>`).join('');
  g += S.map((p) => `<path d="${p}" stroke="${c}" stroke-width="24" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
  if (gray) return g + `<text x="50" y="84" text-anchor="middle" font-size="40" fill="#B8B0A6" class="h">?</text>`;
  g += S.map((p) => `<path d="${p}" stroke="#FFFFFF" stroke-opacity=".42" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round" transform="translate(-3.5 -3.5)" stroke-dasharray="40 400"/>`).join('');
  // 소품
  const acc = {
    0: `<path d="M50 -6 l-9 -6 v12 Z M50 -6 l9 -6 v12 Z" fill="#FF6B9A"/><circle cx="50" cy="-6" r="3.4" fill="#FF6B9A"/>`,
    1: `<path d="M38 0 L50 -22 L62 0 Z" fill="#5BC0EB"/><path d="M50 0 L62 0 L50 -22 Z" fill="#3EA2CF"/><circle cx="50" cy="-23" r="3.6" fill="#FFC845"/>`,
    2: `<path d="M8 36 L-6 42 L9 46 Z" fill="#FF8A3D"/><path d="M14 132 q8 8 16 0 q8 8 16 0 q8 8 16 0 q8 8 16 0" stroke="#7CC6F2" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    3: `<g transform="translate(98 40)"><circle r="7" fill="#FFFFFF"/><circle cx="8" cy="2" r="6" fill="#FFFFFF"/><circle cx="-7" cy="3" r="5" fill="#FFFFFF"/></g><path d="M100 70 q-3 6 0 8 q3 -2 0 -8" fill="#7CC6F2"/>`,
    4: `<path d="M66 44 L66 84 L94 84 Z" fill="#FFFFFF" opacity=".95"/><path d="M4 140 q12 -8 24 0 q12 8 24 0 q12 -8 24 0 q12 8 24 0" stroke="#7CC6F2" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    5: `<rect x="14" y="2" width="76" height="9" rx="4.5" fill="#6C4FC0"/><rect x="36" y="-14" width="34" height="18" rx="6" fill="#6C4FC0"/><rect x="36" y="-2" width="34" height="5" fill="#FF6B9A"/>`,
    6: `<path d="M52 82 C62 82 66 92 60 98 C54 104 44 98 46 90" stroke="${F.sh}" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M78 10 l6 -14 M86 16 l12 -8" stroke="${F.sh}" stroke-width="3" stroke-linecap="round"/><circle cx="84" cy="-4" r="3" fill="${F.sh}"/><circle cx="98" cy="8" r="3" fill="${F.sh}"/>`,
    7: `<path d="M94 -2 l3 7 7 1 -5 5 1 7 -6 -3 -6 3 1 -7 -5 -5 7 -1 Z" fill="#FFC845"/>`,
    8: `<path d="M30 64 Q50 76 70 64 L70 74 Q50 84 30 74 Z" fill="#FF6B6B"/><path d="M62 74 l4 18 l8 -3 l-5 -16 Z" fill="#FF6B6B"/>`,
    9: `<path d="M80 134 q-6 6 0 12 q6 6 0 12" stroke="#B8B0A6" stroke-width="2" fill="none"/><path d="M74 136 l6 -4 6 4 Z" fill="#FFC845"/>`,
  }[d];
  const a = at(S[F.f[0]], F.f[1]);
  return g + acc + friendFace(a.x, a.y + 1, 1, mood);
}
// 상자 h 높이로 숫자 친구 그리기 (cx, 바닥 by)
function friend(d, cx, by, h, gray = false, mood) {
  const k = h / 150;
  return `<g transform="translate(${r(cx - 50 * k)} ${r(by - 140 * k)}) scale(${r(k * 1000) / 1000})">${friendArt(d, gray, mood)}</g>`;
}

// 간단한 광택 식빵 (원점 가운데, 너비 ~44)
function toast(x, y, s = 1, n) {
  return `<g transform="translate(${r(x)} ${r(y)}) scale(${s})"><ellipse cx="0" cy="25" rx="22" ry="4" fill="${E}" opacity=".12"/><path d="M-20 22 V-4 C-26 -6 -26 -24 -12 -24 C-6 -30 6 -30 12 -24 C26 -24 26 -6 20 -4 V22 Z" fill="#E9A75A"/><path d="M-15 19 V-1 C-20 -3 -20 -18 -9 -18 C-4 -23 4 -23 9 -18 C20 -18 20 -3 15 -1 V19 Z" fill="#FFE7B8"/><ellipse cx="-8" cy="-12" rx="5" ry="2.2" fill="#FFFFFF" opacity=".7"/>${friendFace(0, 2, 0.7)}${n ? `<circle cx="16" cy="-24" r="9" fill="#FF8A3D"/><text x="16" y="-20" text-anchor="middle" font-size="12" fill="#FFFFFF" class="h">${n}</text>` : ''}</g>`;
}

// 펜 고르기 도구 (세로 알약). open이면 이름표까지
function penTool(x, y, w, h, sel = 0, open = false) {
  let g = `<rect x="${x}" y="${y + 4}" width="${w}" height="${h}" rx="${w / 2}" fill="#D7E8F6"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w / 2}" fill="#FFFFFF"/>`;
  const names = ['크레용', '반짝이 펜', '무지개 펜'], cols = ['#FF7A59', '#9B7BF0', 'url(#wrbh)'];
  const step = h / 3;
  for (let i = 0; i < 3; i++) {
    const cx = x + w / 2, cy = y + step * (i + 0.5), s = w / 56;
    if (i === sel) g += `<circle cx="${cx}" cy="${cy}" r="${w * 0.42}" fill="#FFF1C2"/><circle cx="${cx}" cy="${cy}" r="${w * 0.42}" fill="none" stroke="${YEL}" stroke-width="${Math.max(2, 3 * s)}"/>`;
    // 펜 모양
    g += `<g transform="translate(${r(cx)} ${r(cy)}) scale(${r(s * 1.15 * 100) / 100}) rotate(35)">`
      + (i === 0 ? `<rect x="-6" y="-17" width="12" height="26" rx="3" fill="#FF7A59"/><rect x="-6" y="-9" width="12" height="5" fill="#FFFFFF" opacity=".6"/><path d="M-6 9 L6 9 L3 17 L-3 17 Z" fill="#FF7A59"/><rect x="2" y="-17" width="4" height="26" fill="#000" opacity=".1"/>`
        : i === 1 ? `<rect x="-5" y="-18" width="10" height="26" rx="3" fill="#9B7BF0"/><path d="M-5 8 L5 8 L0 17 Z" fill="#C9B8FF"/><path d="M10 -16 l1.6 3.4 3.4 1.6 -3.4 1.6 -1.6 3.4 -1.6 -3.4 -3.4 -1.6 3.4 -1.6 Z" fill="#FFC845"/><path d="M-12 2 l1 2 2 1 -2 1 -1 2 -1 -2 -2 -1 2 -1 Z" fill="#FFC845"/>`
          : `<rect x="-5" y="-18" width="10" height="26" rx="3" fill="url(#wrbh)" transform="rotate(0)"/><rect x="-5" y="-18" width="3.4" height="26" fill="#FF6B6B"/><rect x="-1.6" y="-18" width="3.4" height="26" fill="#51CF66"/><rect x="1.8" y="-18" width="3.2" height="26" fill="#4DABF7"/><path d="M-5 8 L5 8 L0 17 Z" fill="#F2CF9B"/>`)
      + `</g>`;
    if (open) g += `<g>${pill(x + w + 10, cy - 17, 112, 34, i === sel ? YEL : '#FFFFFF', i === sel ? YEL_SH : '#D7E8F6', `<text x="${x + w + 66}" y="${cy + 6}" text-anchor="middle" font-size="17" fill="${i === sel ? '#7A4E00' : INK}" class="h">${names[i]}</text>`)}</g>`;
  }
  return g;
}

// 문제 화면 뼈대
function probFrame(P, { title = '따라쓰기 · 레벨 1', q, done = 0 }) {
  const W = P ? 1180 : 844, H = P ? 820 : 390; let g = DEFS + bg(W, H, P);
  if (P) {
    g += closeBtn(58, 104, 30);
    g += pill(104, 72, 270, 62, BLUE, BLUE_SH, `<g transform="translate(140 103)">${pencilIcon(YEL, 1.2)}</g><text x="${104 + 150}" y="115" text-anchor="middle" font-size="28" fill="#FFFFFF" class="h">${title}</text>`);
    for (let i = 0; i < 10; i++) {
      const x = 420 + i * 62, on = i < done, now = i === done;
      g += on ? `<rect x="${x - 21}" y="${83}" width="42" height="42" rx="12" fill="${YEL_SH}"/><rect x="${x - 21}" y="79" width="42" height="42" rx="12" fill="${YEL}"/><text x="${x}" y="109" text-anchor="middle" font-size="22" fill="#7A4E00" class="h">${i + 1}</text>`
        : `<rect x="${x - 19}" y="81" width="38" height="38" rx="11" fill="${now ? '#FFFFFF' : 'none'}" stroke="${now ? BLUE : '#A9D3F3'}" stroke-width="${now ? 3.4 : 2.6}" stroke-dasharray="${now ? '0' : '6 5'}"/>${now ? `<text x="${x}" y="108" text-anchor="middle" font-size="21" fill="${BLUE}" class="h">${i + 1}</text>` : ''}`;
    }
    g += `<text x="1092" y="112" text-anchor="middle" font-size="22" fill="${BLUE_SH}" class="h">${done + 1} / 10</text>`;
    g += card(36, 152, 1110, 76, '#FFFFFF', 26) + `<text x="74" y="201" font-size="30" fill="${INK}" class="h">${q}</text>`;
  } else {
    g += closeBtn(34, 42, 20);
    g += pill(62, 22, 190, 42, BLUE, BLUE_SH, `<g transform="translate(86 43)">${pencilIcon(YEL, 0.8)}</g><text x="${62 + 108}" y="51" text-anchor="middle" font-size="19" fill="#FFFFFF" class="h">${title}</text>`);
    for (let i = 0; i < 10; i++) {
      const x = 286 + i * 47, on = i < done, now = i === done;
      g += on ? `<rect x="${x - 14}" y="${30}" width="28" height="28" rx="8" fill="${YEL_SH}"/><rect x="${x - 14}" y="27" width="28" height="28" rx="8" fill="${YEL}"/><text x="${x}" y="47" text-anchor="middle" font-size="15" fill="#7A4E00" class="h">${i + 1}</text>`
        : `<rect x="${x - 13}" y="28" width="26" height="26" rx="8" fill="${now ? '#FFFFFF' : 'none'}" stroke="${now ? BLUE : '#A9D3F3'}" stroke-width="2.2" stroke-dasharray="${now ? '0' : '4 3.5'}"/>${now ? `<text x="${x}" y="47" text-anchor="middle" font-size="15" fill="${BLUE}" class="h">${i + 1}</text>` : ''}`;
    }
    g += `<text x="${806}" y="47" text-anchor="middle" font-size="15" fill="${BLUE_SH}" class="h">${done + 1}/10</text>`;
    g += card(14, 72, 816, 42, '#FFFFFF', 18) + `<text x="36" y="100" font-size="20" fill="${INK}" class="h">${q}</text>`;
  }
  return g;
}
// 왼쪽 쓰기 판, 오른쪽 판의 자리
const L = (P) => P ? { x: 36, y: 250, w: 664, h: 476, bx: 420, by: 488, s: 420 } : { x: 14, y: 124, w: 512, h: 254, bx: 300, by: 251, s: 232 };
const R = (P) => P ? { x: 724, y: 250, w: 422, h: 476 } : { x: 538, y: 124, w: 292, h: 254 };

function leftCard(P, penSel = 0, penOpen = false) {
  const l = L(P);
  const m = P ? 14 : 8;
  let g = card(l.x, l.y, l.w, l.h, '#7FD6C2', P ? 30 : 20, '#5DBBA6') + `<rect x="${l.x + m}" y="${l.y + m + 4}" width="${l.w - m * 2}" height="${l.h - m * 2 - 4}" rx="${P ? 18 : 12}" fill="#FFFDF7"/><rect x="${l.x + m}" y="${l.y + m + 4}" width="${l.w - m * 2}" height="${l.h - m * 2 - 4}" rx="${P ? 18 : 12}" fill="url(#wgrid)"/>`;
  const cx = l.x + l.w / 2, cw = P ? 132 : 84, ch = P ? 30 : 16;
  g += `<rect x="${cx - cw / 2}" y="${l.y - ch / 2 + 3}" width="${cw}" height="${ch}" rx="${ch * 0.3}" fill="#A9B6C4"/><rect x="${cx - cw / 2}" y="${l.y - ch / 2}" width="${cw}" height="${ch}" rx="${ch * 0.3}" fill="#D5DDE6"/><rect x="${cx - cw / 2 + 8}" y="${l.y - ch / 2 + 4}" width="${cw - 16}" height="${ch * 0.22}" rx="2" fill="#FFFFFF" opacity=".7"/><circle cx="${cx}" cy="${l.y + 2}" r="${P ? 6 : 3.5}" fill="#8C99A8"/>`;
  return g;
}
// 오른쪽: 쓰는 순서 카드 + 펜토 + 말풍선 + 다시 쓰기
const pen = (P, sel = 0, open = false) => P ? penTool(58, 470, 62, 222, sel, open) : penTool(28, 186, 44, 168, sel, open);
function rightCard(P, d, { say, mood = '', cur = 0, top } = {}) {
  const q = R(P); let g = card(q.x, q.y, q.w, q.h, '#FFFDF7', P ? 30 : 20, '#B9DDD2') + `<rect x="${q.x + 8}" y="${q.y + 8}" width="${q.w - 16}" height="${q.h - 16}" rx="${P ? 24 : 16}" fill="url(#wgrid)"/>` + tape(q.x + (P ? 18 : 10), q.y - (P ? 4 : 2), -14, '#FFB3C7', P) + tape(q.x + q.w - (P ? 62 : 36), q.y - (P ? 4 : 2), 12, '#FFE08A', P);
  if (top) g += top;
  else {
    // 쓰는 순서 미니 카드
    const cx = P ? q.x + 24 : q.x + 12, cy = P ? q.y + 22 : q.y + 12, cw = q.w - (P ? 48 : 24), chh = P ? 186 : 102;
    g += `<rect x="${cx}" y="${cy}" width="${cw}" height="${chh}" rx="${P ? 22 : 14}" fill="#F2F9FF"/>`;
    const bs = P ? 150 : 84;
    g += kkBox(cx + (P ? 22 : 10) + bs / 2, cy + chh / 2, bs) + inBox(cx + (P ? 22 : 10) + bs / 2, cy + chh / 2, bs, guide(d, { mode: 'trace', cur }));
    const tx = cx + (P ? 22 : 10) + bs + (P ? 24 : 12), n = DIG[d].length;
    g += `<text x="${tx}" y="${cy + (P ? 64 : 34)}" font-size="${P ? 26 : 16}" fill="${INK}" class="h">쓰는 순서</text>`;
    if (n === 1) g += `<text x="${tx}" y="${cy + (P ? 108 : 60)}" font-size="${P ? 22 : 14}" fill="#7A8AA8" class="h">한 번에 쭉!</text>`;
    else for (let i = 0; i < n; i++) g += `<circle cx="${tx + (P ? 16 : 10) + i * (P ? 44 : 26)}" cy="${cy + (P ? 104 : 56)}" r="${P ? 16 : 10}" fill="${i === cur ? '#FF8A3D' : i < cur ? GREEN : '#BFD6EA'}"/><text x="${tx + (P ? 16 : 10) + i * (P ? 44 : 26)}" y="${cy + (P ? 112 : 61)}" text-anchor="middle" font-size="${P ? 20 : 13}" fill="#FFFFFF" class="h">${i < cur ? '✓' : i + 1}</text>`;
    g += `<g transform="translate(${tx} ${cy + (P ? 140 : 76)})"><circle r="${P ? 8 : 5}" fill="${GREEN}"/><text x="${P ? 14 : 9}" y="${P ? 7 : 4.5}" font-size="${P ? 19 : 12}" fill="#5E6E8C" class="h">출발</text><circle cx="${P ? 74 : 46}" r="${P ? 7 : 4.5}" fill="#FF6B7A"/><text x="${P ? 88 : 55}" y="${P ? 7 : 4.5}" font-size="${P ? 19 : 12}" fill="#5E6E8C" class="h">도착</text></g>`;
  }
  // 펜토 + 말풍선
  if (P) {
    g += pento(q.x + 26, q.y + 236, 104, mood) + bubble(q.x + 150, q.y + 256, 248, 96, say, 24);
    g += pill(q.x + 150, q.y + 380, 248, 62, '#FFFFFF', '#D7E8F6', `<g transform="translate(${q.x + 196} ${q.y + 411})"><rect x="-16" y="-11" width="32" height="22" rx="6" fill="#FFB3BE" transform="rotate(-20)"/><rect x="-16" y="-11" width="14" height="22" rx="5" fill="#6FA8F5" transform="rotate(-20)"/></g><text x="${q.x + 296}" y="${q.y + 420}" text-anchor="middle" font-size="25" fill="${INK}" class="h">다시 쓰기</text>`);
  } else {
    g += pento(q.x + 10, q.y + 122, 62, mood) + bubble(q.x + 86, q.y + 128, 194, 60, say, 15);
    g += pill(q.x + 86, q.y + 198, 194, 40, '#FFFFFF', '#D7E8F6', `<g transform="translate(${q.x + 118} ${q.y + 218}) scale(.7)"><rect x="-16" y="-11" width="32" height="22" rx="6" fill="#FFB3BE" transform="rotate(-20)"/><rect x="-16" y="-11" width="14" height="22" rx="5" fill="#6FA8F5" transform="rotate(-20)"/></g><text x="${q.x + 196}" y="${q.y + 224}" text-anchor="middle" font-size="17" fill="${INK}" class="h">다시 쓰기</text>`);
  }
  return g;
}
const tape = (x, y, rot, c, P) => `<rect x="${x}" y="${y}" width="${P ? 48 : 28}" height="${P ? 18 : 10}" rx="2" fill="${c}" opacity=".85" transform="rotate(${rot} ${x} ${y})"/>`;
const colored = (n, c = '#FF8A3D') => `<tspan fill="${c}">${n}</tspan>`;

// ---------- 문제 상태들 ----------
function stateTrace(P) {
  const l = L(P); let g = probFrame(P, { q: `숫자 ${colored(4)}를 따라 써 봐!` }) + leftCard(P);
  g += kkBox(l.bx, l.by, l.s) + inBox(l.bx, l.by, l.s, guide(4, { mode: 'trace', cur: 0 }));
  // 손가락 힌트: 출발 점 옆
  const k = boxK(l.s), [sx, sy] = startOf(DIG[4][0]);
  const hx = l.bx - 50 * k + sx * k, hy = l.by - 70 * k + sy * k;
  g += `<g transform="translate(${r(hx + (P ? 26 : 14))} ${r(hy + (P ? 30 : 16))}) scale(${P ? 1 : 0.6})"><g class="wbob"><path d="M-6 -2 V-30 a6 6 0 0 1 12 0 V-8 l14 2 a7 7 0 0 1 6 8 l-3 18 a10 10 0 0 1 -10 8 H-2 a10 10 0 0 1 -8 -4 L-20 2 a5 5 0 0 1 7 -7 Z" fill="#FFFFFF" stroke="#D7C4AC" stroke-width="2.6" stroke-linejoin="round" transform="rotate(-20)"/></g></g>`;
  g += pen(P, 0, false);
  g += rightCard(P, 4, { say: P ? ['초록 점에서 출발!', '반짝이는 길을 따라가 봐'] : ['초록 점에서 출발!', '반짝이는 길 따라가 봐'], cur: 0 });
  return g;
}
function stateDraw(P) {
  const l = L(P); let g = probFrame(P, { q: `숫자 ${colored(4)}를 따라 써 봐!` }) + leftCard(P, 0, true);
  g += kkBox(l.bx, l.by, l.s) + inBox(l.bx, l.by, l.s, guide(4, { mode: 'trace', cur: 0, show: false })
    + `<path d="${DIG[4][1]}" stroke="#BFD6EA" stroke-width="2.6" stroke-dasharray="5 4.5" fill="none" stroke-linecap="round"/>`
    + crayon(DIG[4][0], 0.72, '#FF7A59', 9, 2));
  // 연필 끝(쓰는 자리)
  const k = boxK(l.s), a = at(DIG[4][0], 0.72), px = l.bx - 50 * k + a.x * k, py = l.by - 70 * k + a.y * k;
  g += `<g transform="translate(${r(px)} ${r(py)}) scale(${P ? 2.2 : 1.2})"><g transform="translate(10 -14)">${pencilIcon('#FF7A59', 1)}</g></g>`;
  g += pen(P, 0, true);
  g += rightCard(P, 4, { say: P ? ['좋아, 잘하고 있어!', '사각사각~'] : ['좋아, 잘하고 있어!', '사각사각~'], mood: 'talk', cur: 0 });
  return g;
}
function stateOops(P) {
  const l = L(P); let g = probFrame(P, { q: `숫자 ${colored(4)}를 따라 써 봐!` }) + leftCard(P, 0);
  const off = crayon('M66 40 C70 70 88 92 96 120', 1, '#FF7A59', 9, 5);
  g += kkBox(l.bx, l.by, l.s) + inBox(l.bx, l.by, l.s, guide(4, { mode: 'trace', cur: 1 })
    + crayon(DIG[4][0], 1, '#FF7A59', 9, 2)
    + `<g opacity=".28">${off}</g>`
    // 지워지는 반짝이
    + [[80, 88], [92, 110], [74, 64], [98, 128]].map(([x, y], i) => `<path class="wtw" style="animation-delay:${i * 0.3}s" d="M${x} ${y - 6} l1.6 4.4 4.4 1.6 -4.4 1.6 -1.6 4.4 -1.6 -4.4 -4.4 -1.6 4.4 -1.6 Z" fill="#FFFFFF" stroke="#C9B8FF" stroke-width="1"/>`).join(''));
  // "여기서 다시 출발!" 표시: 출발 점 옆 작은 깃발 말풍선
  const k = boxK(l.s), [sx, sy] = startOf(DIG[4][1]); const hx = l.bx - 50 * k + sx * k, hy = l.by - 70 * k + sy * k;
  g += P ? bubble(hx + 40, hy - 70, 150, 50, '여기서 출발!', 21, 'down', GREEN_SH) : bubble(hx + 22, hy - 44, 98, 32, '여기서 출발!', 13, 'down', GREEN_SH);
  g += pen(P, 0, false);
  g += rightCard(P, 4, { say: P ? ['길에서 벗어났어!', '여기서 다시 출발!'] : ['길에서 벗어났어!', '여기서 다시 출발!'], mood: 'x-oops', cur: 1 });
  return g;
}
function burst(cx, cy, R) {
  let g = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#wsoft)"/>`;
  const cols = ['#FF6B6B', '#FFD43B', '#51CF66', '#4DABF7', '#9775FA', '#FF9EC4'];
  for (let i = 0; i < 14; i++) {
    const a = i / 14 * Math.PI * 2, d = R * (0.78 + (i % 3) * 0.1), x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d;
    g += i % 2 ? `<rect class="wtw" style="animation-delay:${(i * 0.13).toFixed(2)}s" x="${r(x - 5)}" y="${r(y - 3)}" width="10" height="6" rx="2" fill="${cols[i % 6]}" transform="rotate(${i * 25} ${r(x)} ${r(y)})"/>`
      : `<path class="wtw" style="animation-delay:${(i * 0.13).toFixed(2)}s" d="M${r(x)} ${r(y - 9)} l2.6 6.4 6.4 2.6 -6.4 2.6 -2.6 6.4 -2.6 -6.4 -6.4 -2.6 6.4 -2.6 Z" fill="${cols[i % 6]}"/>`;
  }
  return g;
}
function stateDone(P) {
  const l = L(P); let g = probFrame(P, { q: `숫자 ${colored(4)}를 따라 써 봐!`, done: 1 }) + leftCard(P, 2);
  g += kkBox(l.bx, l.by, l.s);
  g += burst(l.bx, l.by, l.s * 0.6);
  g += `<g class="wpop">${inBox(l.bx, l.by, l.s, DIG[4].map((p) => `<path d="${p}" stroke="url(#wrb)" stroke-width="11" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${p}" stroke="#FFFFFF" stroke-opacity=".45" stroke-width="3" fill="none" stroke-linecap="round" transform="translate(-1.6 -1.6)" stroke-dasharray="26 300"/>`).join('') + friendFace(36, 96, 0.9, 'open'))}</g>`;
  // 짠! 글자
  const zx = l.bx + l.s * 0.36, zy = l.by - l.s * 0.38;
  g += `<g transform="translate(${r(zx)} ${r(zy)}) rotate(10)"><text x="0" y="${P ? 4 : 2}" text-anchor="middle" font-size="${P ? 64 : 34}" fill="#E2A62A" class="h">짠!</text><text x="0" y="0" text-anchor="middle" font-size="${P ? 64 : 34}" fill="${YEL}" class="h">짠!</text></g>`;
  const q = R(P);
  const top = P ? `<rect x="${q.x + 24}" y="${q.y + 22}" width="${q.w - 48}" height="186" rx="22" fill="#FFF7DA"/><text x="${q.x + q.w / 2}" y="${q.y + 62}" text-anchor="middle" font-size="24" fill="#B07A10" class="h">새 숫자 친구를 만났어!</text>${friend(4, q.x + 140, q.y + 196, 110)}<text x="${q.x + 286}" y="${q.y + 130}" text-anchor="middle" font-size="34" fill="${INK}" class="h">돛단이</text><text x="${q.x + 286}" y="${q.y + 166}" text-anchor="middle" font-size="18" fill="#7A8AA8" class="h">도감에 쏙!</text>`
    : `<rect x="${q.x + 12}" y="${q.y + 12}" width="${q.w - 24}" height="102" rx="14" fill="#FFF7DA"/><text x="${q.x + q.w / 2}" y="${q.y + 34}" text-anchor="middle" font-size="15" fill="#B07A10" class="h">새 숫자 친구를 만났어!</text>${friend(4, q.x + 80, q.y + 108, 64)}<text x="${q.x + 190}" y="${q.y + 74}" text-anchor="middle" font-size="22" fill="${INK}" class="h">돛단이</text><text x="${q.x + 190}" y="${q.y + 96}" text-anchor="middle" font-size="12" fill="#7A8AA8" class="h">도감에 쏙!</text>`;
  g += pen(P, 2, false);
  g += rightCard(P, 4, { say: P ? ['와! 4를 다 썼어!', '딩동댕~'] : ['와! 4를 다 썼어!', '딩동댕~'], mood: 'x-happy', top });
  return g;
}
function stateCount(P) {
  const l = L(P); let g = probFrame(P, { title: '세고 쓰기 · 레벨 4', q: `빵이 몇 개일까? 세어 보고 ${colored('숫자', '#FF8A3D')}로 써 봐!` }) + leftCard(P, 1);
  g += kkBox(l.bx, l.by, l.s) + inBox(l.bx, l.by, l.s, crayon(DIG[5][0], 0.55, '#9B7BF0', 9, 3) + crayon(DIG[5][0], 0.55, '#FFFFFF', 2, 3).replace(/stroke-opacity="\.38"/, 'stroke-opacity="0"'));
  const q = R(P);
  // 쟁반 위 식빵 5개 (센 순서 숫자)
  const top = P ? `<rect x="${q.x + 24}" y="${q.y + 22}" width="${q.w - 48}" height="186" rx="22" fill="#FFF3E0"/><text x="${q.x + q.w / 2}" y="${q.y + 58}" text-anchor="middle" font-size="22" fill="#B0702A" class="h">하나, 둘, 셋…</text><rect x="${q.x + 44}" y="${q.y + 168}" width="${q.w - 88}" height="16" rx="8" fill="#E2B27A"/>`
      + [0, 1, 2, 3, 4].map((i) => toast(q.x + 82 + i * 64, q.y + 132, 1.15, i < 3 ? i + 1 : '')).join('')
    : `<rect x="${q.x + 12}" y="${q.y + 12}" width="${q.w - 24}" height="102" rx="14" fill="#FFF3E0"/><text x="${q.x + q.w / 2}" y="${q.y + 32}" text-anchor="middle" font-size="13" fill="#B0702A" class="h">하나, 둘, 셋…</text><rect x="${q.x + 24}" y="${q.y + 96}" width="${q.w - 48}" height="10" rx="5" fill="#E2B27A"/>`
      + [0, 1, 2, 3, 4].map((i) => toast(q.x + 50 + i * 48, q.y + 74, 0.72, i < 3 ? i + 1 : '')).join('');
  g += pen(P, 1, false);
  g += rightCard(P, 5, { say: P ? ['다 세었으면', '그 숫자를 써 봐!'] : ['다 세었으면', '그 숫자를 써 봐!'], mood: 'talk', top });
  return g;
}
// 수 기차: 왼쪽을 보는 기관차(얼굴·굴뚝 연기·바퀴) + 숫자 객차, 레일·침목. 원점 = 레일 왼쪽 위, 길이 ~392
function train(nums) {
  let g = '';
  // 레일·침목
  for (let x = -6; x < 396; x += 22) g += `<rect x="${x}" y="4" width="12" height="9" rx="2" fill="#C99566"/>`;
  g += `<path d="M-10 6 H400" stroke="#9AA7B8" stroke-width="4" stroke-linecap="round"/><path d="M-10 5 H400" stroke="#FFFFFF" stroke-opacity=".6" stroke-width="1.4"/>`;
  // 연기
  g += `<g class="wbob"><circle cx="8" cy="-84" r="9" fill="#FFFFFF"/><circle cx="-4" cy="-96" r="7" fill="#FFFFFF" opacity=".9"/><circle cx="-14" cy="-106" r="5" fill="#FFFFFF" opacity=".75"/></g>`;
  // 기관차
  g += `<rect x="12" y="-72" width="14" height="22" rx="3" fill="#3A4358"/><rect x="8" y="-76" width="22" height="7" rx="3" fill="#2B3245"/>`
    + `<rect x="56" y="-80" width="48" height="8" rx="4" fill="#3F8FD6"/><rect x="60" y="-74" width="40" height="58" rx="8" fill="#5AAEF0"/><rect x="88" y="-74" width="12" height="58" rx="6" fill="#3F8FD6"/><rect x="67" y="-66" width="24" height="18" rx="6" fill="#E8F6FF"/>`
    + `<rect x="0" y="-54" width="66" height="38" rx="16" fill="#FF7A59"/><rect x="0" y="-30" width="66" height="14" rx="7" fill="#E66040"/><rect x="8" y="-49" width="40" height="5" rx="2.5" fill="#FFFFFF" opacity=".5"/>`
    + friendFace(22, -38, 0.95)
    + `<path d="M-10 -6 L0 -20 L0 -6 Z" fill="#FFC845"/><rect x="0" y="-18" width="104" height="10" rx="4" fill="#3A4358"/>`;
  for (const wx of [18, 48, 84]) g += `<circle cx="${wx}" cy="-6" r="10" fill="#3A4358"/><circle cx="${wx}" cy="-6" r="4" fill="#F6F3EA"/>`;
  // 객차
  const cc = ['#FFC845', '#7FD6C2', '#FFF1C2', '#B79CF0'], cs = ['#E9AE2A', '#5DBBA6', '#F3C35A', '#987CD8'];
  nums.forEach((n, i) => {
    const x = 116 + i * 70, q = n === '?';
    g += `<rect x="${x - 10}" y="-20" width="12" height="6" rx="2" fill="#3A4358"/>`;
    g += `<rect x="${x}" y="-62" width="62" height="48" rx="11" fill="${cs[i % 4]}"/><rect x="${x}" y="-62" width="62" height="40" rx="11" fill="${q ? '#FFF6D6' : cc[i % 4]}" ${q ? 'stroke="#FFB020" stroke-width="3" stroke-dasharray="6 4"' : ''}/>`;
    g += `<rect x="${x + 8}" y="-56" width="46" height="30" rx="8" fill="#FFFFFF" ${q ? 'opacity=".9"' : ''}/><text x="${x + 31}" y="-32" text-anchor="middle" font-size="25" fill="${q ? '#FF8A3D' : INK}" class="h">${n}</text>`;
    for (const wx of [x + 15, x + 47]) g += `<circle cx="${wx}" cy="-7" r="8" fill="#3A4358"/><circle cx="${wx}" cy="-7" r="3" fill="#F6F3EA"/>`;
  });
  return g;
}
function stateTwo(P) {
  const l = L(P); let g = probFrame(P, { title: '두 자리 수 · 레벨 5', q: `11 다음 수는? ${colored('빈칸', '#FF8A3D')}에 써 봐!` }) + leftCard(P, 2);
  const rb = (d) => DIG[d].map((p) => `<path d="${p}" stroke="url(#wrb)" stroke-width="11" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
  if (P) {
    // 두 칸 나란히: 1은 다 썼고(무지개), 2는 지금(출발점·화살표만)
    const s = 270;
    g += kkBox(l.bx - 140, l.by, s) + inBox(l.bx - 140, l.by, s, rb(1));
    g += `<circle cx="${l.bx - 140 + s / 2 - 8}" cy="${l.by - s / 2 + 8}" r="20" fill="${GREEN}"/><path d="M${l.bx - 140 + s / 2 - 17} ${l.by - s / 2 + 8} l6 6 l12 -12" stroke="#FFFFFF" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    g += kkBox(l.bx + 150, l.by, s) + inBox(l.bx + 150, l.by, s, `<path d="${DIG[2][0]}" stroke="#E6EEF6" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` + guide(2, { mode: 'arrow', cur: 0 }));
    g += `<rect x="${l.bx + 150 - s / 2 - 6}" y="${l.by - s / 2 - 6}" width="${s + 12}" height="${s + 12}" rx="20" fill="none" stroke="${YEL}" stroke-width="5" class="wglow"/>`;
  } else {
    // 휴대폰: 한 번에 한 칸만 크게. 끝낸 1은 왼쪽 작은 칸
    g += kkBox(150, 190, 78) + inBox(150, 190, 78, rb(1)) + `<circle cx="183" cy="157" r="11" fill="${GREEN}"/><path d="M178 157 l3.5 3.5 l7 -7" stroke="#FFFFFF" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    g += `<text x="150" y="258" text-anchor="middle" font-size="13" fill="#7A8AA8" class="h">다 썼어요</text>`;
    g += kkBox(l.bx + 40, l.by, l.s) + inBox(l.bx + 40, l.by, l.s, `<path d="${DIG[2][0]}" stroke="#E6EEF6" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` + guide(2, { mode: 'arrow', cur: 0 }));
    g += `<rect x="${l.bx + 40 - l.s / 2 - 4}" y="${l.by - l.s / 2 - 4}" width="${l.s + 8}" height="${l.s + 8}" rx="14" fill="none" stroke="${YEL}" stroke-width="3.5" class="wglow"/>`;
  }
  const q = R(P);
  const chip = (x, y, w, h, t, on, fs) => `<rect x="${x}" y="${y + 4}" width="${w}" height="${h}" rx="${h * 0.28}" fill="${on ? '#F3C9A3' : '#CFE0EF'}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h * 0.28}" fill="${on ? '#FFF1C2' : '#FFFFFF'}" ${on ? `stroke="${YEL}" stroke-width="3" stroke-dasharray="7 5"` : ''}/><text x="${x + w / 2}" y="${y + h / 2 + fs * 0.36}" text-anchor="middle" font-size="${fs}" fill="${on ? '#FF8A3D' : INK}" class="h">${t}</text>`;
  const top = P ? `<rect x="${q.x + 24}" y="${q.y + 22}" width="${q.w - 48}" height="186" rx="22" fill="#F2F9FF"/><text x="${q.x + q.w / 2}" y="${q.y + 60}" text-anchor="middle" font-size="22" fill="#5E7FA8" class="h">수 기차</text>`
      + `<g transform="translate(${q.x + 40} ${q.y + 176}) scale(.88)">${train(['10', '11', '?', '13'])}</g>`
    : `<rect x="${q.x + 12}" y="${q.y + 12}" width="${q.w - 24}" height="102" rx="14" fill="#F2F9FF"/><text x="${q.x + q.w / 2}" y="${q.y + 32}" text-anchor="middle" font-size="13" fill="#5E7FA8" class="h">수 기차</text>`
      + `<g transform="translate(${q.x + 22} ${q.y + 100}) scale(.62)">${train(['10', '11', '?', '13'])}</g>`;
  g += pen(P, 2, false);
  g += rightCard(P, 2, { say: P ? ['1은 다 썼어!', '이제 2를 써 볼까?'] : ['1은 다 썼어!', '이제 2를 써 볼까?'], mood: 'talk', top });
  return g;
}

// ---------- 입구(과목) 화면 ----------
const LV = [
  { n: 1, name: '점선 따라쓰기', sub: '0 ~ 9' },
  { n: 2, name: '화살표 보고 쓰기', sub: '출발점만' },
  { n: 3, name: '혼자 쓰기', sub: '잠깐 보고 써요' },
  { n: 4, name: '세고 쓰기', sub: '그림을 세어요' },
  { n: 5, name: '두 자리 수', sub: '10 ~ 20' },
];
function lvArt(i, cx, cy, s) {
  // 각 레벨 그림: 작은 깍두기 칸 + 예시
  if (i === 0) return kkBox(cx, cy, s) + inBox(cx, cy, s, guide(1, { mode: 'trace', cur: 0 }));
  if (i === 1) return kkBox(cx, cy, s) + inBox(cx, cy, s, guide(2, { mode: 'arrow', cur: 0 }));
  if (i === 2) return kkBox(cx, cy, s) + inBox(cx, cy, s, `<path d="${DIG[3][0]}" stroke="#D6E6F4" stroke-width="10" fill="none" stroke-linecap="round" stroke-dasharray="1 0"/>` + crayon(DIG[3][0], 0.45, '#4DABF7', 9, 4)) + `<g transform="translate(${cx + s * 0.4} ${cy + s * 0.34})">${pencilIcon('#4DABF7', s / 70)}</g>`;
  if (i === 3) return [0, 1, 2].map((k) => toast(cx - s * 0.42 + k * s * 0.3, cy - s * 0.12, s / 110)).join('') + `<g transform="translate(${cx + s * 0.06} ${cy + s * 0.2})">${kkBox(s * 0.3, 0, s * 0.48)}${inBox(s * 0.3, 0, s * 0.48, crayon(DIG[3][0], 1, '#FF7A59', 10, 1))}</g>`;
  return kkBox(cx - s * 0.27, cy, s * 0.52) + inBox(cx - s * 0.27, cy, s * 0.52, crayon(DIG[1][0], 1, '#51CF66', 10, 1)) + kkBox(cx + s * 0.27, cy, s * 0.52) + inBox(cx + s * 0.27, cy, s * 0.52, crayon(DIG[5][0], 1, '#9775FA', 10, 2) + crayon(DIG[5][1], 1, '#9775FA', 10, 3));
}
function subject(P) {
  const W = P ? 1180 : 844, H = P ? 820 : 390; let g = DEFS + bg(W, H, P);
  const sel = 0;
  if (P) {
    g += closeBtn(58, 104, 30, true);
    g += pill(104, 72, 236, 62, BLUE, BLUE_SH, `<g transform="translate(142 103)">${pencilIcon(YEL, 1.3)}</g><text x="${104 + 138}" y="116" text-anchor="middle" font-size="32" fill="#FFFFFF" class="h">글씨 공방</text>`);
    g += pill(360, 72, 250, 62, YEL, YEL_SH, `<circle cx="398" cy="103" r="23" fill="#FFFFFF"/>${friend(2, 398, 122, 40)}<text x="${360 + 146}" y="102" text-anchor="middle" font-size="26" fill="#7A4E00" class="h">숫자 친구 도감</text><text x="${360 + 146}" y="124" text-anchor="middle" font-size="14" fill="#9A6A10" class="h">4 / 10 만났어요</text>`);
    // 왼쪽: 스프링 공책
    g += card(36, 166, 664, 556, '#5AAEF0', 30, '#3F8FD6') + `<rect x="52" y="190" width="632" height="516" rx="20" fill="#FFFFFF"/><rect x="60" y="198" width="616" height="500" rx="16" fill="url(#wgrid)"/>`;
    for (let x = 90; x < 680; x += 52) g += `<rect x="${x - 6}" y="166" width="12" height="40" rx="6" fill="#C9D3DE"/><rect x="${x - 6}" y="166" width="5" height="40" rx="2.5" fill="#FFFFFF" opacity=".7"/>`;
    const pos = [[156, 330], [368, 330], [580, 330], [262, 560], [474, 560]];
    LV.forEach((v, i) => {
      const [cx, cy] = pos[i], on = i === sel, cw = 192, chh = 210;
      g += `<rect x="${cx - cw / 2}" y="${cy - 104 + 6}" width="${cw}" height="${chh}" rx="22" fill="${on ? '#F3C35A' : '#D7E8F6'}"/><rect x="${cx - cw / 2}" y="${cy - 104}" width="${cw}" height="${chh}" rx="22" fill="${on ? '#FFF7DA' : '#FFFFFF'}" ${on ? `stroke="${YEL}" stroke-width="5"` : ''}/>`;
      g += lvArt(i, cx, cy - 26, 112);
      g += `<circle cx="${cx - cw / 2 + 28}" cy="${cy + 66}" r="19" fill="${BLUE}"/><text x="${cx - cw / 2 + 28}" y="${cy + 74}" text-anchor="middle" font-size="22" fill="#FFFFFF" class="h">${v.n}</text>`;
      g += `<text x="${cx + 14}" y="${cy + 66}" text-anchor="middle" font-size="${v.name.length > 6 ? 18 : 21}" fill="${INK}" class="h">${v.name}</text><text x="${cx + 14}" y="${cy + 89}" text-anchor="middle" font-size="14" fill="#7A8AA8" class="h">${v.sub}</text>`;
      if (i < 1) g += `<circle cx="${cx + cw / 2 - 14}" cy="${cy - 96}" r="16" fill="${GREEN}"/><path d="M${cx + cw / 2 - 22} ${cy - 96} l5 5 l10 -10" stroke="#FFFFFF" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    });
    // 오른쪽: 펜토 + 말풍선, 레벨 카드, 시작 버튼
    g += pento(748, 150, 92, 'talk') + bubble(864, 168, 282, 86, ['오늘은 어떤 숫자를', '써 볼까?'], 24);
    g += card(724, 290, 422, 316, '#FFFFFF', 28) + `<rect x="740" y="306" width="390" height="284" rx="20" fill="url(#wgrid)"/>`;
    g += pill(756, 312, 176, 44, BLUE, BLUE_SH, `<text x="844" y="341" text-anchor="middle" font-size="22" fill="#FFFFFF" class="h">레벨 1</text>`);
    g += `<text x="756" y="400" font-size="30" fill="${INK}" class="h">점선 따라쓰기</text><text x="756" y="434" font-size="19" fill="#7A8AA8" class="h">점선 길을 따라 0부터 9까지 써요</text>`;
    for (let d = 0; d < 10; d++) {
      const x = 774 + (d % 5) * 74, y = 478 + Math.floor(d / 5) * 70, on = d < 3;
      g += `<circle cx="${x}" cy="${y + 3}" r="27" fill="${on ? FR[d].sh : '#DCE6EF'}"/><circle cx="${x}" cy="${y}" r="27" fill="${on ? FR[d].c : '#EEF3F8'}"/><text x="${x}" y="${y + 11}" text-anchor="middle" font-size="30" fill="${on ? '#FFFFFF' : '#B5C3D2'}" class="h">${d}</text>`;
    }
    g += `<text x="756" y="599" font-size="16" fill="#5E7FA8" class="h">두 번에 나눠 쓰는 숫자: 4 · 5 · 7</text>`;
    g += pill(744, 628, 382, 84, GREEN, GREEN_SH, `<path d="M836 656 L836 684 L860 670 Z" fill="#FFFFFF"/><text x="${960}" y="684" text-anchor="middle" font-size="38" fill="#FFFFFF" class="h">레벨 1 시작</text>`);
  } else {
    g += closeBtn(34, 42, 20, true);
    g += pill(62, 22, 160, 42, BLUE, BLUE_SH, `<g transform="translate(88 43)">${pencilIcon(YEL, 0.85)}</g><text x="${62 + 92}" y="52" text-anchor="middle" font-size="21" fill="#FFFFFF" class="h">글씨 공방</text>`);
    g += pill(234, 22, 176, 42, YEL, YEL_SH, `<circle cx="258" cy="43" r="15" fill="#FFFFFF"/>${friend(2, 258, 57, 26)}<text x="${234 + 100}" y="42" text-anchor="middle" font-size="17" fill="#7A4E00" class="h">숫자 친구 도감</text><text x="${234 + 100}" y="57" text-anchor="middle" font-size="10" fill="#9A6A10" class="h">4 / 10 만났어요</text>`);
    g += card(14, 80, 512, 290, '#5AAEF0', 20, '#3F8FD6') + `<rect x="24" y="98" width="492" height="262" rx="14" fill="#FFFFFF"/><rect x="30" y="104" width="480" height="250" rx="12" fill="url(#wgrid)"/>`;
    for (let x = 48; x < 520; x += 40) g += `<rect x="${x - 4}" y="80" width="8" height="26" rx="4" fill="#C9D3DE"/>`;
    LV.forEach((v, i) => {
      const cx = 74 + i * 98, cy = 230, on = i === sel, cw = 90, chh = 236;
      g += `<rect x="${cx - cw / 2}" y="${cy - 118 + 4}" width="${cw}" height="${chh}" rx="14" fill="${on ? '#F3C35A' : '#D7E8F6'}"/><rect x="${cx - cw / 2}" y="${cy - 118}" width="${cw}" height="${chh}" rx="14" fill="${on ? '#FFF7DA' : '#FFFFFF'}" ${on ? `stroke="${YEL}" stroke-width="3.5"` : ''}/>`;
      g += lvArt(i, cx, cy - 46, 70);
      g += `<circle cx="${cx}" cy="${cy + 24}" r="14" fill="${BLUE}"/><text x="${cx}" y="${cy + 30}" text-anchor="middle" font-size="16" fill="#FFFFFF" class="h">${v.n}</text>`;
      const lines = { 1: ['점선', '따라쓰기'], 2: ['화살표', '보고 쓰기'] }[v.n] || [v.name];
      lines.forEach((t, k) => { g += `<text x="${cx}" y="${cy + 62 + k * 19}" text-anchor="middle" font-size="15" fill="${INK}" class="h">${t}</text>`; });
      g += `<text x="${cx}" y="${cy + 104}" text-anchor="middle" font-size="11" fill="#7A8AA8" class="h">${v.sub}</text>`;
      if (i < 1) g += `<circle cx="${cx + cw / 2 - 10}" cy="${cy - 110}" r="11" fill="${GREEN}"/><path d="M${cx + cw / 2 - 15} ${cy - 110} l3.5 3.5 l7 -7" stroke="#FFFFFF" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    });
    g += pento(546, 74, 58, 'talk') + bubble(620, 84, 210, 58, ['오늘은 어떤 숫자를', '써 볼까?'], 15);
    g += card(538, 156, 292, 138, '#FFFFFF', 18) + pill(552, 166, 104, 30, BLUE, BLUE_SH, `<text x="604" y="187" text-anchor="middle" font-size="15" fill="#FFFFFF" class="h">레벨 1</text>`);
    g += `<text x="668" y="188" font-size="18" fill="${INK}" class="h">점선 따라쓰기</text>`;
    for (let d = 0; d < 10; d++) {
      const x = 566 + (d % 5) * 58, y = 228 + Math.floor(d / 5) * 40, on = d < 3;
      g += `<circle cx="${x}" cy="${y + 2}" r="16" fill="${on ? FR[d].sh : '#DCE6EF'}"/><circle cx="${x}" cy="${y}" r="16" fill="${on ? FR[d].c : '#EEF3F8'}"/><text x="${x}" y="${y + 7}" text-anchor="middle" font-size="19" fill="${on ? '#FFFFFF' : '#B5C3D2'}" class="h">${d}</text>`;
    }
    g += pill(538, 310, 292, 56, GREEN, GREEN_SH, `<path d="M604 328 L604 348 L621 338 Z" fill="#FFFFFF"/><text x="${700}" y="347" text-anchor="middle" font-size="26" fill="#FFFFFF" class="h">레벨 1 시작</text>`);
  }
  return g;
}

// ---------- 숫자 친구 도감 ----------
const HAVE = [0, 1, 2, 4];
function book(P) {
  const W = P ? 1180 : 844, H = P ? 820 : 390; let g = DEFS + bg(W, H, P);
  const sel = 2;
  if (P) {
    g += closeBtn(58, 104, 30);
    g += pill(104, 72, 290, 62, YEL, YEL_SH, `<circle cx="144" cy="103" r="24" fill="#FFFFFF"/>${friend(2, 144, 123, 42)}<text x="${104 + 164}" y="115" text-anchor="middle" font-size="30" fill="#7A4E00" class="h">숫자 친구 도감</text>`);
    g += card(880, 74, 266, 60, '#FFFFFF', 30) + `<text x="1013" y="114" text-anchor="middle" font-size="26" fill="${INK}" class="h"><tspan fill="#FF8A3D">4</tspan> / 10 만났어요</text>`;
    g += card(36, 160, 820, 600, '#5AAEF0', 30, '#3F8FD6') + `<rect x="52" y="176" width="788" height="568" rx="22" fill="#F7FBFF"/><rect x="60" y="184" width="772" height="552" rx="18" fill="url(#wgrid)"/>`;
    for (let d = 0; d < 10; d++) {
      const cx = 132 + (d % 5) * 156, top = 204 + Math.floor(d / 5) * 270, have = HAVE.includes(d), on = d === sel;
      g += `<rect x="${cx - 66}" y="${top + 6}" width="132" height="246" rx="22" fill="${on ? '#F3C35A' : '#D7E8F6'}"/><rect x="${cx - 66}" y="${top}" width="132" height="246" rx="22" fill="${on ? '#FFF7DA' : '#FFFFFF'}" ${on ? `stroke="${YEL}" stroke-width="5"` : ''}/>`;
      if (on) g += `<ellipse cx="${cx}" cy="${top + 176}" rx="54" ry="10" fill="${YEL}" opacity=".5"/>`;
      g += `<ellipse cx="${cx}" cy="${top + 178}" rx="40" ry="6" fill="${E}" opacity=".1"/>` + friend(d, cx, top + 176, 128, !have);
      g += `<rect x="${cx - 56}" y="${top + 192}" width="112" height="42" rx="14" fill="${have ? FR[d].c : '#EEE9E2'}"/><text x="${cx}" y="${top + 221}" text-anchor="middle" font-size="${FR[d].name.length > 3 ? 19 : 22}" fill="${have ? '#FFFFFF' : '#B8B0A6'}" class="h">${have ? FR[d].name : '???'}</text>`;
    }
    g += card(880, 160, 266, 420, '#FFFFFF', 28) + `<circle cx="1013" cy="320" r="104" fill="url(#wsoft)"/>` + friend(sel, 1013, 400, 190, false, 'open');
    g += `<ellipse cx="1013" cy="404" rx="60" ry="9" fill="${E}" opacity=".1"/><text x="1013" y="462" text-anchor="middle" font-size="40" fill="${INK}" class="h">${FR[sel].name}</text><text x="1013" y="498" text-anchor="middle" font-size="19" fill="#7A8AA8" class="h">숫자 2 · 레벨 1에서 만났어요</text><text x="1013" y="540" text-anchor="middle" font-size="18" fill="#B07A10" class="h">"꽥꽥! 나랑 같이 써 볼래?"</text>`;
    g += pento(884, 604, 70, 'talk') + bubble(970, 616, 176, 52, '또 만나러 가자!', 20);
    g += pill(880, 698, 266, 74, GREEN, GREEN_SH, `<text x="1013" y="746" text-anchor="middle" font-size="30" fill="#FFFFFF" class="h">글씨 쓰러 가기</text>`);
  } else {
    g += closeBtn(34, 42, 20);
    g += pill(62, 22, 196, 42, YEL, YEL_SH, `<circle cx="88" cy="43" r="15" fill="#FFFFFF"/>${friend(2, 88, 57, 26)}<text x="${62 + 112}" y="51" text-anchor="middle" font-size="20" fill="#7A4E00" class="h">숫자 친구 도감</text>`);
    g += card(670, 22, 160, 42, '#FFFFFF', 21) + `<text x="750" y="50" text-anchor="middle" font-size="17" fill="${INK}" class="h"><tspan fill="#FF8A3D">4</tspan> / 10 만났어요</text>`;
    g += card(14, 76, 584, 300, '#5AAEF0', 20, '#3F8FD6') + `<rect x="24" y="86" width="564" height="280" rx="14" fill="#F7FBFF"/>`;
    for (let d = 0; d < 10; d++) {
      const cx = 82 + (d % 5) * 112, top = 94 + Math.floor(d / 5) * 136, have = HAVE.includes(d), on = d === sel;
      g += `<rect x="${cx - 50}" y="${top + 4}" width="100" height="128" rx="14" fill="${on ? '#F3C35A' : '#D7E8F6'}"/><rect x="${cx - 50}" y="${top}" width="100" height="128" rx="14" fill="${on ? '#FFF7DA' : '#FFFFFF'}" ${on ? `stroke="${YEL}" stroke-width="3.5"` : ''}/>`;
      g += friend(d, cx, top + 88, 70, !have);
      g += `<rect x="${cx - 42}" y="${top + 98}" width="84" height="24" rx="9" fill="${have ? FR[d].c : '#EEE9E2'}"/><text x="${cx}" y="${top + 115}" text-anchor="middle" font-size="14" fill="${have ? '#FFFFFF' : '#B8B0A6'}" class="h">${have ? FR[d].name : '???'}</text>`;
    }
    g += card(610, 76, 220, 228, '#FFFFFF', 20) + `<circle cx="720" cy="150" r="62" fill="url(#wsoft)"/>` + friend(sel, 720, 214, 118, false, 'open');
    g += `<text x="720" y="250" text-anchor="middle" font-size="24" fill="${INK}" class="h">${FR[sel].name}</text><text x="720" y="276" text-anchor="middle" font-size="12" fill="#7A8AA8" class="h">숫자 2 · 레벨 1에서 만났어요</text>`;
    g += pill(610, 316, 220, 54, GREEN, GREEN_SH, `<text x="720" y="351" text-anchor="middle" font-size="22" fill="#FFFFFF" class="h">글씨 쓰러 가기</text>`);
  }
  return g;
}

// ---------- 숫자 마을: 작은 글씨 공방 + 갈림길 ----------
function workshop() {
  // 원점 = 땅 가운데. 너비 ~124, 높이 ~168 (빵집 ~256×240보다 확실히 작게)
  return `<ellipse class="vhalo" cx="0" cy="-74" rx="96" ry="104" fill="url(#vhalo)"/>`
    + `<ellipse cx="4" cy="3" rx="70" ry="8" fill="${E}" opacity=".12"/>`
    + `<g class="vhouse">`
    + `<rect x="-50" y="-80" width="100" height="80" rx="8" fill="#FFFBF0"/><rect x="34" y="-80" width="16" height="80" rx="6" fill="#F6E3C2"/><rect x="-44" y="-74" width="7" height="62" rx="3.5" fill="#FFFFFF" opacity=".6"/>`
    // 연필 지붕: 노란 몸통 → 나무 → 연필심
    + `<path d="M-62 -76 H62 L46 -106 H-46 Z" fill="#FFC845"/><path d="M0 -76 H62 L46 -106 H0 Z" fill="#F0B22E"/>`
    + `<path d="M-46 -106 H46 L13 -150 H-13 Z" fill="#F2CF9B"/><path d="M0 -106 H46 L13 -150 H0 Z" fill="#E4B97E"/>`
    + `<path d="M-46 -106 Q-34.5 -97 -23 -106 Q-11.5 -97 0 -106 Q11.5 -97 23 -106 Q34.5 -97 46 -106 Z" fill="#FFC845"/><path d="M0 -106 Q11.5 -97 23 -106 Q34.5 -97 46 -106 Z" fill="#F0B22E"/>`
    + `<path d="M-13 -150 H13 L0 -168 Z" fill="#3A4358"/><path d="M0 -150 H13 L0 -168 Z" fill="#2B3245"/>`
    + `<path d="M-54 -82 L-40 -102" stroke="#FFFFFF" stroke-opacity=".55" stroke-width="5" stroke-linecap="round"/><path d="M-36 -112 L-14 -140" stroke="#FFFFFF" stroke-opacity=".45" stroke-width="4" stroke-linecap="round"/>`
    // 창문: 작은 숫자 1 2 3
    + `<rect x="-40" y="-64" width="42" height="34" rx="9" fill="url(#gvGlass)"/><rect x="-36" y="-60" width="6" height="22" rx="3" fill="#FFFFFF" opacity=".6"/>`
    + `<text x="-30" y="-39" font-size="15" fill="#FF7A8E" class="h">1</text><text x="-20" y="-39" font-size="15" fill="#4DABF7" class="h">2</text><text x="-10" y="-39" font-size="15" fill="#51CF66" class="h">3</text>`
    // 문
    + `<path d="M12 0 V-38 A12.5 12.5 0 0 1 37 -38 V0 Z" fill="url(#gvDoor)"/><circle cx="31" cy="-20" r="2.2" fill="#FFD35A"/>`
    // 옆 연필꽂이
    + `<g transform="translate(64 0)"><rect x="-6" y="-38" width="5" height="22" rx="2" fill="#FF8A6B" transform="rotate(-10 -4 -16)"/><rect x="0" y="-42" width="5" height="26" rx="2" fill="#5BC0EB"/><rect x="6" y="-36" width="5" height="20" rx="2" fill="#A6D84A" transform="rotate(10 8 -16)"/><rect x="-9" y="-20" width="22" height="20" rx="5" fill="#B79CF0"/><rect x="6" y="-20" width="7" height="20" rx="3" fill="#987CD8"/></g>`
    + `</g>`;
}
function wsLabel() {
  return `<g class="vboing"><rect x="-52" y="-17" width="104" height="42" rx="21" fill="${BLUE_SH}"/><rect x="-52" y="-21" width="104" height="42" rx="21" fill="${BLUE}"/><rect x="-46" y="-15" width="92" height="8" rx="4" fill="#FFFFFF" opacity=".35"/><g transform="translate(-30 0)"><circle r="14" fill="#FFFFFF"/>${pencilIcon(YEL, 0.62)}</g><text x="14" y="9" text-anchor="middle" font-size="25" fill="#FFFFFF" class="h">쓰기</text></g>`;
}
function villageWith(src, dst, title, dy) {
  let s = fs.readFileSync(path.join(OUT, src), 'utf8');
  const gx = 588, gy = dy ? 512 : 500; // 공방 땅 위치: 원래 숫자 10이 있던 자리
  const road = (c, w) => `<path d="M640 652 C628 606 ${gx + 6} ${gy + 66} ${gx} ${gy + 4}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  const firstOut = s.indexOf('<path d="M640 652', s.indexOf('<div class="village">'));
  if (firstOut < 0) throw new Error('no road in ' + src);
  s = s.slice(0, firstOut) + road('#E9C886', 32) + s.slice(firstOut);
  const firstFill = s.indexOf('stroke="#FCEBC4"', firstOut + 200); const fillStart = s.lastIndexOf('<path', firstFill);
  s = s.slice(0, fillStart) + road('#FCEBC4', 24) + s.slice(fillStart);
  // 건물 + 이름표 + 반짝이: 기찻길 바로 앞(앞 언덕·길 위)에 넣는다 → 숫자 친구들(vplay) 앞에
  // 8·9·10 친구들(두 번째 vplay 묶음)을 왼쪽 아래로 조금
  s = move7(s);
  { const a = s.indexOf('<g class="vplay">'), b = s.indexOf('<g class="vplay">', a + 5); const re = /<(\/?)g\b[^>]*>/g; re.lastIndex = b; let d = 0, m, e = -1; while ((m = re.exec(s))) { d += m[1] ? -1 : 1; if (d === 0) { e = m.index + m[0].length; break; } } s = s.slice(0, b) + '<g transform="translate(-48 46)">' + move8(s.slice(b, e)) + '</g>' + s.slice(e); }
  const at1 = s.indexOf('<g class="vplay">');
  const tw = (x, y, dl) => `<path class="vtw" style="animation-delay: ${dl}s" d="M${x} ${y - 10} Q${x + 2} ${y - 2} ${x + 10} ${y} Q${x + 2} ${y + 2} ${x} ${y + 10} Q${x - 2} ${y + 2} ${x - 10} ${y} Q${x - 2} ${y - 2} ${x} ${y - 10} Z" fill="#FFE14D"/>`;
  const add = `<g transform="translate(${gx} ${gy})" aria-label="글씨 공방">${workshop()}</g>` + tw(gx - 78, gy - 120, 0.5) + tw(gx + 82, gy - 136, 1.4)
    + `<g transform="translate(${gx + 122} ${gy - 80})">${wsLabel()}</g>`;
  s = s.slice(0, at1) + add + s.slice(at1);
  s = s.replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`);
  // 정적 보드: 마을이 바로 보이게 + x-dc 스크립트 블록
  s = s.replace('.village{position:absolute;inset:0;opacity:0;', '.village{position:absolute;inset:0;opacity:1;');
  s = s.replace('</x-dc>', '</x-dc>');
  if (!/data-dc-script/.test(s)) s = s.replace('</body>', `<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":${dy ? 844 : 1180},"height":${dy ? 390 : 820}}}'>\nclass Component extends DCLogic {\nrenderVals() { return {}; }\n}\n</script>\n</body>`);
  fs.writeFileSync(path.join(OUT, dst + '.dc.html'), s);
  console.log('wrote', dst);
}

// ---------- 만들기 ----------
// 8은 왼쪽 길을 밟지 않게 7 오른쪽 풀밭으로 (2026-12-23). 8·9·10 묶음이 (-48 46) 옮겨진 안쪽 좌표: 패드 그림자 959,497 / 휴대폰 959,524
function move8(g) {
  return g.replace('cx="452" cy="521"', 'cx="959" cy="497"').replace('translate(434.5 478)', 'translate(941.5 454)')
    .replace('cx="452" cy="533"', 'cx="959" cy="524"').replace('translate(434.5 490)', 'translate(941.5 481)');
}
// 7도 발끝이 오른쪽 길에 닿지 않게 10 위로 (2026-12-23). 숫자 친구 첫 묶음(4~7) 안쪽 좌표: 패드 864,581 / 휴대폰 864,591
function move7(g) {
  return g.includes('translate(846.5 538)') && g.includes('cx="864" cy="581"') ? g.replace('cx="864" cy="581"', 'cx="864" cy="571"').replace('translate(846.5 538)', 'translate(846.5 528)')
    : g.replace('cx="864" cy="591"', 'cx="864" cy="581"').replace('translate(846.5 548)', 'translate(846.5 538)');
}
module.exports = { workshop, wsLabel, move7, move8 };
if (require.main === module) {
villageWith('NumberVillage.dc.html', 'WritingVillage', '숫자 마을 · 글씨 공방 추가', 0);
villageWith('PhoneNumberVillage.dc.html', 'PhoneWritingVillage', '숫자 마을 · 글씨 공방 추가 (휴대폰)', 50);
const SCR = [
  ['WritingSubject', '글씨 공방 · 입구 (레벨 고르기)', subject],
  ['WritingTrace', '글씨 공방 · 따라쓰기 ① 획 안내', stateTrace],
  ['WritingDraw', '글씨 공방 · 따라쓰기 ② 쓰는 중 + 펜 고르기', stateDraw],
  ['WritingOops', '글씨 공방 · 따라쓰기 ③ 길에서 벗어남', stateOops],
  ['WritingDone', '글씨 공방 · 따라쓰기 ④ 완성 짠!', stateDone],
  ['WritingCount', '글씨 공방 · 레벨 4 세고 쓰기', stateCount],
  ['WritingTwo', '글씨 공방 · 레벨 5 두 자리 수', stateTwo],
  ['WritingBook', '글씨 공방 · 숫자 친구 도감', book],
];
for (const [n, t, f] of SCR) {
  board(n, t, 1180, 820, f(true));
  board('Phone' + n, t + ' (휴대폰)', 844, 390, f(false));
}
}
