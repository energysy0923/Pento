// 과목 화면 · 셈 빵집 (연산), 광택 스타일. 앱이 쓰는 이름(cls_t*, pick_l*, bake, #go-prob …)은 예전 화면과 같음.
// 구성은 기존 Subject와 같음: 진열장 6칸(단원) → 오븐 다이얼 5개(레벨) → 굽기 버튼. 선 대신 색 면·광택.
//   node design/generators/subjclean.js -> design/screens/Subject.dc.html, PhoneSubject.dc.html
const fs = require('fs');
const path = require('path');
const { css: charCss, CH } = require('./chars.js');
const K = require('./gloss.js');

// 2026-12-21 새 레벨표 (사용자 승인): 곱셈은 나무(초2) 단계로 옮김. 이름은 app/src/problems/op.ts SHORT, 레벨 문구는 types/bakery.ts title과 같음
const UNITS = ['수 세기', '순서', '더하기 빼기', '모으기 가르기', '10 만들기', '10 넘는 셈'];
const DESC = [
  ['10까지 세기', '20까지 세기', '거꾸로 세기', '2씩 뛰어 세기', '많고 적음'],
  ['다음 수', '이전 수', '1 큰 수', '1 작은 수', '빈칸 수 채우기'],
  ['1 더하기', '1 빼기', '2 더하기', '2 빼기', '섞어서 더하고 빼기'],
  ['그림으로 모으기 (5까지)', '그림으로 가르기 (5까지)', '그림과 수 (7까지)', '수만 (9까지)', '모으기·가르기 섞기'],
  ['10칸 쟁반 채우기', '10의 짝꿍 (그림)', '10의 짝꿍 (수만)', '10 만들기', '10 가르기·모으기 섞기'],
  ['10 + 몇', '10 − 몇', '10 넘는 덧셈 (그림)', '10 넘는 덧셈 (수만)', '10을 지나는 뺄셈'],
];
const DONE = [[1, 1, 1, 1, 1], [1, 1, 1, 1, 1], [1, 0, 1, 1, 0], [1, 0, 0, 1, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]]; // sample progress, as in the old design
const INKB = '#2B3560';
const HAT = '<path d="M34 40 V24 C20 24 18 4 36 6 C40 -10 80 -10 84 6 C102 4 100 24 86 24 V40 Z" fill="#FFFFFF"/><path d="M74 -4 C84 -2 92 4 92 14 C96 18 98 22 86 24 V40 H76 Z" fill="#E6E9F2"/><path d="M34 32 H86" stroke="#D5DAE6" stroke-width="2.5"/><path d="M42 10 C46 4 52 2 58 3" stroke="#E6E9F2" stroke-width="3.4" fill="none" stroke-linecap="round"/>';

/** the little scene for a unit: bottom centre at cx, sb; k = scale */
function scene(u, cx, sb, k) {
  const t = (dx, w, o) => { const h = Math.round(w * k * 118 / 124); return K.toast(Math.round(cx + dx * k - (w * k) / 2), Math.round(sb - h), Math.round(w * k), o); };
  const op = (dx, dy, sym, a, b) => K.opBadge(Math.round(cx + dx * k - 15 * k), Math.round(sb + dy * k), Math.round(30 * k), sym, a, b);
  // 빵 사이를 띄워 놓음: 한 칸 그림은 가운데에서 좌우 68 이내(× k)
  if (u === 0) return t(-48, 52, { d: 0 }) + t(0, 52, { d: 0.2 }) + t(48, 52, { d: 0.4 });
  if (u === 1) return t(-54, 40, { d: 0 }) + t(-11, 52, { d: 0.2 }) + t(43, 64, { d: 0.4 });
  if (u === 3) return cutLoaf(cx, sb, k);
  // 식을 줄 단위로: 줄마다 가운데 정렬, 아래 줄이 접시 위.
  // 항목: 1 = 빵, 2 = 흐린 빵(빼는 빵), {n, step} = 겹쳐 놓은 빵 n개(빵 폭 × step 간격), ['+', 색1, 색2] = 기호
  // 휴대폰(k < 1)은 1.3배, 패드는 접시(가운데에서 ±72) 안에 드는 만큼 padF배
  const eq = (rows, tw0, bs0, gap0, padF = 1, ox = 0) => { const f = k < 1 ? 1.3 : padF, tw = tw0 * f, bs = bs0 * f, gap = gap0 * f; const th = tw * 118 / 124, rh = th + 6; let r = '', d = 0;
    const wOf = (it) => (Array.isArray(it) ? bs : typeof it === 'object' ? tw + (it.n - 1) * tw * it.step : tw);
    const bread = (x, y, faded) => { r += K.toast(Math.round(cx + (x + ox) * k), Math.round(sb - (y + th) * k), Math.round(tw * k), { d, ...(faded ? { style: ' opacity: .35;' } : {}) }); d += 0.1; };
    // 기호만 있는 줄(=)은 낮게
    const hOf = (items) => (items.every(Array.isArray) ? bs + 4 : rh), ys = []; let acc = 0; for (let i = rows.length - 1; i >= 0; i--) { ys[i] = acc; acc += hOf(rows[i]); }
    // 빵 몸통이 보이는 범위: 칸 아래에서 0.068th ~ 0.9th. = 은 위아래 빵 사이 한가운데에
    const mid = (ri) => (ys[ri + 1] + th * 0.9 + ys[ri - 1] + th * 0.068) / 2;
    rows.forEach((items, ri) => { const sym = items.every(Array.isArray) && ri > 0 && ri < rows.length - 1, y = ys[ri], lh = items.every(Array.isArray) ? bs : th;
      let x = -(items.reduce((t, it) => t + wOf(it), 0) + gap * (items.length - 1)) / 2;
      for (const it of items) {
        if (Array.isArray(it)) r += K.opBadge(Math.round(cx + (x + ox) * k), Math.round(sb - ((sym ? mid(ri) : y + lh / 2) + bs / 2) * k), Math.round(bs * k), it[0], it[1], it[2]);
        else if (typeof it === 'object') for (let i = 0; i < it.n; i++) bread(x + i * tw * it.step, y, false);
        else bread(x, y, it === 2);
        x += wOf(it) + gap; } });
    return r; };
  const PLUS = ['+', '#FF9A7A', '#F2663F'], MINUS = ['−', '#5C9BFF', '#2F6BF0'], TIMES = ['×', '#C49BFF', '#9A63F2'], EQ = ['=', '#FFC845', '#F2A30F'];
  // 더하기 빼기: 1 + 1 / = 2
  if (u === 2) return eq([[1, PLUS, 1], [EQ, { n: 2, step: 0.82 }]], 34, 22, 4, 1.15);
  // 10 만들기: 10칸 쟁반처럼 식빵 5개씩 두 줄
  if (u === 4) return eq([[{ n: 5, step: 0.62 }], [{ n: 5, step: 0.62 }]], 28, 20, 3, 1.15);
  // 10 넘는 셈 (2026-12-21): 10칸 쟁반처럼 식빵 5개씩 두 줄 + 낱개 1개 (예전 3 − 1 = 2 그림은 옛 뺄셈 단원 것)
  if (u === 5) return eq([[{ n: 5, step: 0.55 }], [{ n: 5, step: 0.55 }]], 22, 20, 3, 1.15, -30) + eq([[PLUS, 1]], 28, 20, 3, 1.15, 44);
  // 곱셈 2 × 2 / = 4 (화면에서 뺌, 나무 단계에서 다시 씀)
  return eq([[{ n: 2, step: 0.6 }, TIMES, { n: 2, step: 0.6 }], [EQ, { n: 4, step: 0.62 }]], 28, 20, 3, 1.22);
}

/** 가르기: 칼로 반으로 자른 큰 식빵 (바닥 가운데 cx, sb) */
function cutLoaf(cx, sb, k) {
  const w = Math.round(104 * k), h = Math.round(w * 168 / 152);
  const face = (x) => K.BG.face(x, -30, 0.78); // 2026-12-21 보상 빵 친구 얼굴
  const half = 'M-66 0 V-52 C-66 -82 -40 -92 -22 -84 C-18 -91 -9 -96 0 -96 V0 Z';
  const left = `<g transform="translate(-9 0)"><path d="${half}" fill="url(#gCrust)"/><path d="M-7 -93 C-4 -95 -2 -96 0 -96 V0 H-7 Z" fill="#FBE3B4"/><path d="M-56 -58 C-56 -74 -44 -80 -32 -77" stroke="#FFFFFF" stroke-opacity=".6" stroke-width="5" fill="none" stroke-linecap="round"/>${face(-33)}</g>`;
  const right = `<g transform="translate(9 0) scale(-1 1)"><path d="${half}" fill="url(#gCrust)"/><path d="M-7 -93 C-4 -95 -2 -96 0 -96 V0 H-7 Z" fill="#FBE3B4"/></g><g transform="translate(9 0)">${face(33)}</g>`;
  // 귀여운 칼: 분홍 손잡이, 은빛 날, 끝이 두 조각 사이를 가리킴
  const knife = `<g transform="translate(0 -82) rotate(28)"><path d="M0 0 C-3 -12 -7 -30 -8 -48 H7 V-16 C7 -8 4 -3 0 0 Z" fill="url(#gKnife)"/><path d="M-3 -10 L-5 -42" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" opacity=".9"/><rect x="-10" y="-54" width="20" height="7" rx="3.5" fill="#C9CEDD"/><rect x="-8" y="-84" width="16" height="32" rx="8" fill="url(#gKnifeH)"/><path d="M-3 -78 V-62" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity=".6"/></g>`;
  return `<svg class="tb" viewBox="-76 -160 152 168" width="${w}" height="${h}" aria-hidden="true" style="position: absolute; left: ${Math.round(cx - w / 2)}px; top: ${Math.round(sb - h + 8 * w / 152)}px; overflow: visible"><defs><linearGradient id="gKnife" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#F4F6FB"/><stop offset="1" stop-color="#B9C0D3"/></linearGradient><linearGradient id="gKnifeH" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFA3B8"/><stop offset="1" stop-color="#F2668A"/></linearGradient></defs><ellipse cx="0" cy="3" rx="76" ry="7" fill="#A0622A" opacity=".18"/>${left}${right}${knife}</svg>`;
}

/** 빵집 배경 시안 (2026-12-19). bg: 'brick' = 벽돌 벽 + 나무 징두리 + 매단 전등 + 체크 타일 바닥,
 *  'shelf' = 줄무늬 벽지(밀 이삭 무늬) + 벽 선반(바게트 바구니·쿠키 병·밀가루 자루) + 나무 마루.
 *  화면 요소에 거의 가려지므로 드러나는 곳(제목 오른쪽 윗줄, 틈, 바닥)에 소품을 둔다. 반환: [배경 html, 바탕 style] */
function bakeryBg(bg, pad, W, H, floor) {
  const u = pad ? 1 : 0.58, wain = pad ? 560 : 262;
  let h = '';
  if (bg === 'brick') {
    h += `<svg aria-hidden="true" width="${W}" height="${floor}" style="position: absolute; left: 0; top: 0"><defs><pattern id="bgBrk" width="96" height="88" patternUnits="userSpaceOnUse" patternTransform="scale(${u})">
      <rect x="3" y="3" width="90" height="38" rx="9" fill="#E6E3DF"/><rect x="11" y="8" width="36" height="5" rx="2.5" fill="#FFFFFF" opacity=".4"/>
      <rect x="-45" y="47" width="90" height="38" rx="9" fill="#DCD8D3"/><rect x="51" y="47" width="90" height="38" rx="9" fill="#E6E3DF"/><rect x="59" y="52" width="36" height="5" rx="2.5" fill="#FFFFFF" opacity=".4"/>
    </pattern><linearGradient id="bgWallFade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F7F6F3" stop-opacity="0"/><stop offset="1" stop-color="#F7F6F3" stop-opacity=".55"/></linearGradient></defs>
      <rect width="${W}" height="${floor}" fill="#F5F3F0"/><rect width="${W}" height="${floor}" fill="url(#bgBrk)"/><rect width="${W}" height="${floor}" fill="url(#bgWallFade)"/></svg>`;
    // 나무 징두리 판
    h += `<div aria-hidden="true" style="position: absolute; left: 0; top: ${wain}px; width: ${W}px; height: ${floor - wain}px; background: repeating-linear-gradient(90deg, #E9B27A 0 ${58 * u}px, #E2A66C ${58 * u}px ${60 * u}px), linear-gradient(180deg, #EDB980, #DCA066); box-shadow: inset 0 ${10 * u}px 0 #F6CC98, inset 0 ${14 * u}px 0 #D4955A"></div>`;
    // 매단 전등
    const lamp = (x, len, c1, c2) => `<div aria-hidden="true" style="position: absolute; left: ${x - 1.5 * u}px; top: 0; width: ${3 * u}px; height: ${len}px; background: #C9A27C"></div>
      <span aria-hidden="true" style="position: absolute; left: ${x - 80 * u}px; top: ${len + 10 * u}px; width: ${160 * u}px; height: ${90 * u}px; border-radius: 50%; background: radial-gradient(ellipse at 50% 20%, rgba(255, 224, 140, .55), rgba(255, 224, 140, 0) 70%)"></span>
      <svg aria-hidden="true" width="${64 * u}" height="${40 * u}" viewBox="-32 0 64 40" style="position: absolute; left: ${x - 32 * u}px; top: ${len - 2 * u}px; overflow: visible"><circle cx="0" cy="30" r="8" fill="#FFF2B8"/><path d="M-30 30 C-30 10 -16 2 0 2 C16 2 30 10 30 30 Z" fill="${c2}"/><path d="M-30 30 C-30 12 -16 4 0 4 C10 4 18 7 23 12 C14 10 -18 12 -24 30 Z" fill="${c1}"/><path d="M-18 16 C-14 10 -8 8 -2 7" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round" fill="none" opacity=".7"/></svg>`;
    // (2026-12-21 빵 도감 버튼 자리를 비우려고 전등을 오른쪽으로 옮김)
    h += pad ? lamp(632, 92, '#FFB4C4', '#FF8AA3') + lamp(706, 74, '#FFE07A', '#FFC23C')
             : lamp(398, 50, '#FFB4C4', '#FF8AA3') + lamp(448, 40, '#FFE07A', '#FFC23C');
    // 체크 타일 바닥
    const t = Math.round(44 * u);
    return [h, `background: #F5F3F0;`, `background: repeating-conic-gradient(#FFF3E2 0 25%, #F2C9A0 0 50%) 0 0 / ${t}px ${t}px; box-shadow: inset 0 ${6 * u}px 0 #E8B488, inset 0 ${16 * u}px ${14 * u}px rgba(160, 98, 42, .18)`];
  }
  // shelf: 줄무늬 벽지 + 밀 이삭 무늬
  h += `<svg aria-hidden="true" width="${W}" height="${floor}" style="position: absolute; left: 0; top: 0"><defs><pattern id="bgPap" width="120" height="120" patternUnits="userSpaceOnUse" patternTransform="scale(${u})">
      <rect width="60" height="120" fill="#FFF4E4"/><rect x="60" width="60" height="120" fill="#FFEBD3"/>
      <g transform="translate(30 34) scale(.32)" fill="#F4CF9C"><path d="M0 60 V-60" stroke="#F4CF9C" stroke-width="6"/>${[-40, -12, 16].map((y) => `<path d="M0 ${y} C-22 ${y - 10} -26 ${y - 30} -20 ${y - 38} C-6 ${y - 30} -2 ${y - 14} 0 ${y} Z"/><path d="M0 ${y} C22 ${y - 10} 26 ${y - 30} 20 ${y - 38} C6 ${y - 30} 2 ${y - 14} 0 ${y} Z"/>`).join('')}</g>
      <g transform="translate(90 94)"><circle r="7" fill="#FFC8D2"/><circle r="3" fill="#FFFFFF" opacity=".7"/></g>
    </pattern></defs><rect width="${W}" height="${floor}" fill="url(#bgPap)"/></svg>`;
  // 벽 선반 + 소품
  const [sx, sy, sw] = pad ? [356, 134, 380] : [222, 72, 252], ph = 12 * u;
  const item = (x, w, hgt, svg) => `<svg aria-hidden="true" width="${w * u}" height="${hgt * u}" viewBox="0 0 ${w} ${hgt}" style="position: absolute; left: ${sx + x * u}px; top: ${sy - hgt * u}px; overflow: visible">${svg}</svg>`;
  const basket = `<path d="M10 20 L22 -8 M22 22 L40 -12 M36 22 L54 -6" stroke="#F0B46A" stroke-width="13" stroke-linecap="round"/><path d="M10 20 L22 -8 M22 22 L40 -12 M36 22 L54 -6" stroke="#FFD69C" stroke-width="5" stroke-linecap="round" opacity=".8"/><path d="M0 18 H70 L62 58 H8 Z" fill="#D9945A"/><path d="M4 26 H66 M6 38 H64 M8 50 H62" stroke="#C27D41" stroke-width="3"/><path d="M0 18 H70" stroke="#EDB57E" stroke-width="7" stroke-linecap="round"/>`;
  const jar = `<rect x="6" y="0" width="40" height="10" rx="4" fill="#FF9AAE"/><rect x="2" y="9" width="48" height="49" rx="12" fill="#DDF3FA" opacity=".9"/><circle cx="16" cy="40" r="8" fill="#E0A464"/><circle cx="34" cy="44" r="8" fill="#D8955A"/><circle cx="26" cy="26" r="8" fill="#E8B072"/><circle cx="14" cy="40" r="1.6" fill="#7A4A26"/><circle cx="36" cy="42" r="1.6" fill="#7A4A26"/><circle cx="25" cy="24" r="1.6" fill="#7A4A26"/><rect x="8" y="14" width="6" height="30" rx="3" fill="#FFFFFF" opacity=".75"/>`;
  const sack = `<path d="M6 58 C0 40 4 16 14 8 L10 0 H44 L40 8 C50 16 54 40 48 58 Z" fill="#FBF3E6"/><path d="M40 8 C50 16 54 40 48 58 H36 C42 40 40 18 34 8 Z" fill="#EADBC4"/><path d="M12 8 H42" stroke="#D9945A" stroke-width="4" stroke-linecap="round"/><g transform="translate(26 36) scale(.2)" fill="#F0B46A"><path d="M0 60 V-60" stroke="#F0B46A" stroke-width="10"/>${[-40, -12, 16].map((y) => `<path d="M0 ${y} C-22 ${y - 10} -26 ${y - 30} -20 ${y - 38} C-6 ${y - 30} -2 ${y - 14} 0 ${y} Z"/><path d="M0 ${y} C22 ${y - 10} 26 ${y - 30} 20 ${y - 38} C6 ${y - 30} 2 ${y - 14} 0 ${y} Z"/>`).join('')}</g>`;
  const pot = `<path d="M8 30 H40 L36 58 H12 Z" fill="#FF9A7A"/><rect x="5" y="26" width="38" height="9" rx="4" fill="#FFB49A"/><path d="M24 26 C24 14 14 6 6 6 C8 16 14 22 24 26 Z M24 26 C24 10 32 2 42 2 C40 14 34 22 24 26 Z" fill="#7FD16A"/><path d="M24 26 V8" stroke="#5DB64B" stroke-width="3" stroke-linecap="round"/>`;
  h += item(14, 70, 58, basket) + item(110, 52, 58, jar) + item(186, 54, 58, sack) + item(272, 48, 58, pot);
  h += `<div aria-hidden="true" style="position: absolute; left: ${sx}px; top: ${sy}px; width: ${sw}px; height: ${ph}px; border-radius: ${4 * u}px; background: linear-gradient(180deg, #F2BC80, #DA9658); box-shadow: 0 ${4 * u}px 0 #C27D41, 0 ${8 * u}px ${10 * u}px rgba(120, 70, 20, .18)"></div>`;
  for (const bx of [sx + 30 * u, sx + sw - 44 * u]) h += `<span aria-hidden="true" style="position: absolute; left: ${bx}px; top: ${sy + ph}px; width: ${14 * u}px; height: ${16 * u}px; border-radius: 0 0 ${14 * u}px 0; background: #C9874B"></span>`;
  // 나무 마루
  const pl = Math.round(150 * u), pr = Math.round(18 * u);
  return [h, `background: #FFF4E4;`, `background: repeating-linear-gradient(180deg, transparent 0 ${pr - 2}px, rgba(160, 98, 42, .22) ${pr - 2}px ${pr}px), repeating-linear-gradient(90deg, #E9AE70 0 ${pl}px, #E2A466 ${pl}px ${pl * 2}px); box-shadow: inset 0 ${6 * u}px 0 #F2BF85`];
}

/** 위 차양 (2026-12-19). 'scallop' = 둥근 물결 한 줄(색 번갈아), 'stripe' = 줄무늬 천막 + 물결 끝,
 *  'bunting' = 나무 보 + 삼각 깃발 가랜드 두 줄, 'pompom' = 민트 천막 + 흰 테두리 + 방울 술. 색은 민트·하양(배경 A에 맞춤). */
const MINT = ['#A9EDD8', '#6CCFB1'], WHITE = ['#FFFFFF', '#EEF4F2'];
/** 줄무늬 천막 색 (2026-12-19 비교용). [밝은, 진한, 그림자] */
const AWNC = { mint: ['#A9EDD8', '#6CCFB1', 'rgba(77, 179, 148, .25)'], coral: ['#FFB49A', '#F57C5B', 'rgba(201, 74, 39, .22)'], butter: ['#FFE38A', '#FFC23C', 'rgba(217, 160, 40, .25)'], sky: ['#B5DCFF', '#6FAEF5', 'rgba(47, 107, 240, .2)'], caramel: ['#E9B27A', '#C9874B', 'rgba(120, 70, 20, .25)'] };
function awning(style, pad, W, G, color = 'mint') {
  const MINT = AWNC[color].slice(0, 2);
  const d = G.awn, sc = G.scal, sh = `filter: drop-shadow(0 ${pad ? 6 : 3}px 0 ${AWNC[color][2]})`;
  const grad = (c) => `linear-gradient(180deg, ${c[0]}, ${c[1]})`;
  let a = '';
  if (style === 'stripe') {
    const sw = sc / 2, band = Math.round(d * 0.62), n = Math.ceil(W / sw);
    for (let i = 0; i < n; i++) { const c = i % 2 ? WHITE : MINT;
      a += `<span style="position: absolute; left: ${i * sw}px; top: 0; width: ${sw}px; height: ${band}px; background: ${grad(c)}"></span>`;
      a += `<span style="position: absolute; left: ${i * sw}px; top: ${band - 1}px; width: ${sw}px; height: ${sw / 2 + 1}px; border-radius: 0 0 ${sw / 2}px ${sw / 2}px; background: ${c[1]}"></span>`; }
    a += `<span style="position: absolute; left: 0; top: 0; width: ${W}px; height: ${band}px; background: linear-gradient(180deg, rgba(40, 110, 90, .16), rgba(40, 110, 90, 0) 45%, rgba(255, 255, 255, .25) 80%, rgba(255, 255, 255, 0))"></span>`;
    a += `<span style="position: absolute; left: 0; top: ${band - (pad ? 7 : 4)}px; width: ${W}px; height: ${pad ? 3 : 2}px; background: rgba(255, 255, 255, .55)"></span>`;
    return `<div aria-hidden="true" style="position: absolute; left: 0; top: 0; width: ${W}px; height: ${band + sw / 2}px; ${sh}">${a}</div>`;
  }
  if (style === 'bunting') {
    const u = pad ? 1 : 0.58, beam = Math.round(14 * u), seg = pad ? 236 : 168, sag = 26 * u, fw = 30 * u, fh = 36 * u;
    const cols = [MINT, ['#FFE38A', '#FFC23C'], ['#FFB4C4', '#FF8AA3'], WHITE, ['#FFC4A8', '#FF9A7A']];
    let svg = '', k = 0;
    for (let x0 = -seg / 2; x0 < W; x0 += seg) {
      const y0 = beam - 2, x1 = x0 + seg, cy = y0 + sag * 2;
      svg += `<path d="M${x0} ${y0} Q${x0 + seg / 2} ${cy} ${x1} ${y0}" stroke="#C9A27C" stroke-width="${2.5 * u}" fill="none"/>`;
      for (let t = 0.12; t < 0.95; t += 0.19) { const x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * (x0 + seg / 2) + t * t * x1, y = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t * t * y0, c = cols[k++ % cols.length];
        svg += `<path d="M${x - fw / 2} ${y} L${x + fw / 2} ${y} L${x} ${y + fh} Z" fill="${c[1]}"/><path d="M${x - fw / 2} ${y} L${x + fw / 6} ${y} L${x - fw / 10} ${y + fh * 0.7} Z" fill="${c[0]}"/>`; }
    }
    return `<div aria-hidden="true" style="position: absolute; left: 0; top: 0; width: ${W}px; height: ${beam}px; background: linear-gradient(180deg, #F2BC80, #DA9658); box-shadow: 0 ${4 * u}px 0 #C27D41"></div><svg aria-hidden="true" width="${W}" height="${beam + sag * 2 + fh}" style="position: absolute; left: 0; top: 0; overflow: visible; filter: drop-shadow(0 ${3 * u}px 0 rgba(160, 98, 42, .18))">${svg}</svg>`;
  }
  if (style === 'pompom') {
    const band = Math.round(d * 0.6), w = sc, n = Math.ceil(W / w) + 1, r = pad ? 6 : 3.6;
    a += `<span style="position: absolute; left: 0; top: 0; width: ${W}px; height: ${band}px; background: ${grad(MINT)}"></span>`;
    for (let i = 0; i < n; i++) a += `<span style="position: absolute; left: ${i * w - w / 2}px; top: ${band - 1}px; width: ${w}px; height: ${w / 3}px; border-radius: 0 0 ${w / 2}px ${w / 2}px / 0 0 ${w / 3}px ${w / 3}px; background: ${MINT[1]}; box-shadow: inset 0 -${pad ? 5 : 3}px 0 #FFFFFF"></span>`;
    for (let i = 0; i < n; i++) { const x = i * w; a += `<span style="position: absolute; left: ${x - 0.75}px; top: ${band}px; width: 1.5px; height: ${w / 3 + r}px; background: #FFFFFF"></span><span style="position: absolute; left: ${x - r}px; top: ${band + w / 3 + r - 1}px; width: ${r * 2}px; height: ${r * 2}px; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #FFFFFF, #FFE38A 55%, #FFC23C)"></span>`; }
    a += `<span style="position: absolute; left: 0; top: ${band * 0.18}px; width: ${W}px; height: ${pad ? 4 : 2.5}px; background: rgba(255, 255, 255, .6)"></span>`;
    return `<div aria-hidden="true" style="position: absolute; left: 0; top: 0; width: ${W}px; height: ${band + w / 3}px; ${sh}">${a}</div>`;
  }
  // scallop: 둥근 물결 한 줄
  const n = Math.ceil(W / sc);
  for (let i = 0; i < n; i++) a += `<span style="position: absolute; left: ${i * sc}px; top: 0; width: ${sc}px; height: ${d}px; border-radius: 0 0 ${sc / 2}px ${sc / 2}px; background: ${grad(i % 2 ? ['#FFFFFF', '#F4EEF2'] : MINT)}"></span>`;
  return `<div aria-hidden="true" style="position: absolute; left: 0; top: 0; width: ${W}px; height: ${d}px; ${sh}">${a}</div>`;
}

function board(pad, bg, awn = 'scallop', tag = '', awnColor = 'mint') {
  const W = pad ? 1180 : 844, H = pad ? 820 : 390;
  const G = pad
    ? { awn: 56, scal: 66, back: [28, 72, 60], title: [104, 70, 236, 64, 32], book: [356, 70, 236, 64, 28, 15], cab: [36, 150, 660, 552], fr: 22, plank: 170, plankH: 20, pill: [30, 42, 178, 22], k: 1.2,
      pento: [752, 92, 96], desc: [864, 104, 280, 116, 26, 19], oven: [728, 262, 414, 322], win: [752, 318, 180, 222], dial: [1039, 426, 66, 46], prog: [972, 548, 150, 12], go: [744, 612, 382, 92, 34], floor: 748 }
    : { awn: 30, scal: 38, back: [14, 40, 40], title: [62, 41, 132, 38, 18], book: [206, 41, 150, 38, 16, 10.5], cab: [14, 82, 452, 278], fr: 12, plank: 80, plankH: 10, pill: [14, 26, 122, 13], k: 0.64,
      pento: [486, 40, 50], desc: [552, 40, 214, 70, 16, 12], oven: [514, 120, 286, 184], win: [527, 140, 112, 150], dial: [720, 214, 42, 26], prog: [682, 284, 80, 8], go: [528, 321, 258, 40, 18], floor: 372 };
  const [cbx, cby, cbw, cbh] = G.cab, fr = G.fr, ix = cbx + fr, iy = cby + fr, iw = cbw - fr * 2, ih = cbh - fr * 2, rowH = ih / 2, colW = iw / 3;
  let g = '';
  // floor + awning
  const [bgHtml, bgStyle, floorStyle] = bg ? bakeryBg(bg, pad, W, H, G.floor) : ['', K.paperBg(pad), `background: linear-gradient(180deg, #E8A868, #D48C4E); box-shadow: inset 0 ${pad ? 6 : 3}px 0 #F2BF85`];
  g += bgHtml;
  g += `<div aria-hidden="true" style="position: absolute; left: 0; top: ${G.floor}px; width: ${W}px; height: ${H - G.floor}px; ${floorStyle}"></div>`;
  g += awning(awn, pad, W, G, awnColor);
  // back + title
  { const [x, y, s] = G.back; g += `<a href="Home.dc.html" aria-label="숫자 마을로" class="press" style="position: absolute; left: ${x}px; top: ${y}px; width: ${s}px; height: ${s}px; box-sizing: border-box; border-radius: 50%; background: #FFFFFF; box-shadow: 0 ${pad ? 5 : 3}px 0 #F0D7B4; display: flex; align-items: center; justify-content: center; cursor: pointer"><svg width="${s * 0.42}" height="${s * 0.42}" viewBox="0 0 24 24" fill="none" stroke="#C7A27A" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></a>`; }
  { const [x, y, w, h, fs] = G.title; g += `<div style="position: absolute; left: ${x}px; top: ${y}px; width: ${w}px; height: ${h}px; box-sizing: border-box; padding-left: ${h * 1.1}px; display: flex; align-items: center; ${K.candy('#FF9A7A', '#F2663F', '#C94A27', pad, 0.5, h)}"><span class="gl" style="left: 8%; width: 84%"></span>${K.toast(Math.round(h * 0.18), Math.round(h * 0.12), Math.round(h * 0.78), { cls: '' })}<h1 style="position: relative; margin: 0; font: ${fs}px/1 'Jua', sans-serif; color: #FFFFFF; transform: translateY(.07em)">셈 빵집</h1></div>`; }
  // 빵 도감 (2026-12-21): 모은 빵 친구 진열장으로. 오늘의 빵(문제에 나오는 빵)도 여기서 보여 줌 — 앱이 고른 빵으로 바꿔 그림
  { const [x, y, w, h, fs, fs2] = G.book; g += `<a href="BreadShelf.dc.html" aria-label="빵 도감" class="press bkb" style="position: absolute; left: ${x}px; top: ${y}px; width: ${w}px; height: ${h}px; box-sizing: border-box; padding-left: ${h * 1.08}px; display: flex; flex-direction: column; justify-content: center; text-decoration: none; cursor: pointer; ${K.candy('#8FE6CB', '#3FBF98', '#2E9C7A', pad, 0.5, h)}"><span class="gl" style="left: 30%; width: 64%; top: 6%; height: 22%; opacity: .7"></span>${K.toast(Math.round(h * 0.16), Math.round(h * 0.1), Math.round(h * 0.8), { cls: '' })}<span style="position: relative; font: ${fs}px/1 'Jua', sans-serif; color: #FFFFFF">빵 도감</span><span style="position: relative; margin-top: ${pad ? 5 : 3}px; font: ${fs2}px/1 'Jua', sans-serif; color: #E9FFF7; text-shadow: none">오늘의 빵 · 식빵</span></a>`; }
  // cabinet
  g += `<div aria-hidden="true" style="position: absolute; left: ${cbx}px; top: ${cby}px; width: ${cbw}px; height: ${cbh}px; border-radius: ${pad ? 36 : 22}px; background: linear-gradient(180deg, #E09A55, #B46F33); box-shadow: 0 ${pad ? 10 : 6}px 0 #8E5624, 0 ${pad ? 18 : 10}px ${pad ? 28 : 14}px rgba(120, 70, 20, .25), inset 0 ${pad ? 6 : 3}px 0 #EDB574"></div>`;
  g += `<div aria-hidden="true" style="position: absolute; left: ${ix}px; top: ${iy}px; width: ${iw}px; height: ${ih}px; border-radius: ${pad ? 24 : 14}px; background: linear-gradient(180deg, #FFEBD0, #FFF6E6 40%); box-shadow: inset 0 ${pad ? 10 : 5}px ${pad ? 14 : 7}px rgba(176, 110, 54, .25)"></div>`;
  const [pd, ph, pw, pfs] = G.pill;
  for (let r = 0; r < 2; r++) {
    const top = iy + r * rowH, py = top + G.plank;
    g += `<div aria-hidden="true" style="position: absolute; left: ${ix}px; top: ${py}px; width: ${iw}px; height: ${G.plankH}px; background: linear-gradient(180deg, #E3A462, #C27E3C); box-shadow: 0 ${pad ? 6 : 3}px 0 #A2652C"></div>`;
    for (let c = 0; c < 3; c++) {
      const u = r * 3 + c, cx = Math.round(ix + colW * (c + 0.5)), sb = py - Math.round(6 * G.k);
      g += `<div class="{{cls_t${u}}}">`;
      // spotlight when picked
      g += `<span class="glw" aria-hidden="true" style="position: absolute; left: ${cx - colW * 0.46}px; top: ${top + 4}px; width: ${colW * 0.92}px; height: ${G.plank - 4}px; border-radius: ${colW * 0.4}px ${colW * 0.4}px ${pad ? 20 : 10}px ${pad ? 20 : 10}px; background: radial-gradient(ellipse at 50% 100%, rgba(255, 226, 120, .9), rgba(255, 226, 120, 0) 70%)"></span>`;
      g += `<span aria-hidden="true" style="position: absolute; left: ${cx - colW * 0.42}px; top: ${py - Math.round(12 * G.k)}px; width: ${colW * 0.84}px; height: ${Math.round(18 * G.k)}px; border-radius: 50%; background: linear-gradient(180deg, #FFFFFF, #E9E4F2); box-shadow: 0 ${pad ? 4 : 2}px 0 #D6CFE4"></span>`;
      g += scene(u, cx, sb, G.k);
      // the unit button covers the whole column
      g += `<button type="button" class="press" aria-label="${UNITS[u]}" onClick="{{pick_t${u}}}" style="position: absolute; left: ${Math.round(ix + colW * c + 4)}px; top: ${Math.round(top + 4)}px; width: ${Math.round(colW - 8)}px; height: ${Math.round(rowH - 8)}px; border: none; background: none; cursor: pointer; padding: 0"></button>`;
      // 긴 이름(모으기 가르기)은 번호 동그라미와 붙지 않게 글자를 오른쪽으로 밀고 조금 작게 (2026-12-21)
      const lx = cx - pw / 2, ly = py + G.plankH + pd - ph / 2;
      g += `<span class="lbl" aria-hidden="true" style="position: absolute; left: ${lx}px; top: ${ly}px; width: ${pw}px; height: ${ph}px; box-sizing: border-box; border-radius: ${ph / 2}px; display: flex; align-items: center; justify-content: center; padding-left: ${UNITS[u].length > 6 ? ph * 1.16 : ph * 0.7}px; font: ${UNITS[u].length > 6 ? Math.round(pfs * 0.9) : pfs}px/1 'Jua', sans-serif"><span style="position: absolute; left: ${-ph * 0.12}px; top: ${-ph * 0.12}px; width: ${ph * 1.24}px; height: ${ph * 1.24}px; border-radius: 50%; background: linear-gradient(180deg, #8CC8FF, #4F8EF7); color: #FFFFFF; display: flex; align-items: center; justify-content: center; font: ${pfs}px/1 'Jua', sans-serif">${u + 1}</span>${UNITS[u]}<sc-if value="{{uc_${u}}}" hint-placeholder-val="{{ ${DONE[u].every(Boolean)} }}"><span style="position: absolute; right: ${-ph * 0.18}px; top: ${-ph * 0.28}px; width: ${ph * 0.66}px; height: ${ph * 0.66}px; border-radius: 50%; background: linear-gradient(180deg, #8BE05F, #4DBA36); display: flex; align-items: center; justify-content: center"><svg width="${ph * 0.4}" height="${ph * 0.4}" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span></sc-if></span></div>`;
    }
  }
  // Pento chef + description card
  { const [x, y, w] = G.pento, h = Math.round(w * 170 / 120);
    g += `<div class="{{pentoCls}}" style="position: absolute; left: ${x}px; top: ${y}px; width: ${w}px; height: ${h}px"><div style="position: relative; width: ${w}px; height: ${h}px"><svg class="body" width="${w}" height="${h}" viewBox="0 0 120 170" aria-hidden="true">${CH.pento.art()}</svg><svg width="${w}" height="${h}" viewBox="0 0 120 170" class="body" aria-hidden="true" style="position: absolute; left: 0; top: 0; overflow: visible"><g style="transform: translateY({{hatDy}}px)">${HAT}</g></svg></div></div>`; }
  { const [x, y, w, h, fs, cfs] = G.desc;
    g += `<div class="bub" style="position: absolute; left: ${x}px; top: ${y}px; width: ${w}px; height: ${h}px; box-sizing: border-box; border-radius: ${h * 0.26}px; background: #FFFFFF; box-shadow: 0 ${pad ? 6 : 3}px 0 #F0D7B4; display: flex; flex-direction: column; justify-content: center; align-items: flex-start; gap: ${pad ? 10 : 5}px; padding: 0 ${pad ? 22 : 12}px">
      <span aria-hidden="true" style="position: absolute; left: ${-(pad ? 14 : 8)}px; top: ${h * 0.4}px; width: 0; height: 0; border-top: ${pad ? 10 : 6}px solid transparent; border-bottom: ${pad ? 10 : 6}px solid transparent; border-right: ${pad ? 16 : 9}px solid #FFFFFF"></span>
      <sc-if value="{{none}}" hint-placeholder-val="{{ true }}"><span style="font: ${fs}px/1.2 'Jua', sans-serif; color: ${INKB}">{{say}}</span></sc-if>
      <sc-if value="{{picked}}" hint-placeholder-val="{{ false }}"><span style="display: inline-block; padding: ${pad ? '6px 14px' : '3px 8px'}; border-radius: 999px; background: linear-gradient(180deg, #FF9A7A, #F2663F); color: #FFFFFF; font: ${cfs}px/1 'Jua', sans-serif">{{lvTitle}}</span><span style="font: ${fs}px/1.2 'Jua', sans-serif; color: ${INKB}; word-break: keep-all">{{desc}}</span></sc-if>
    </div>`; }
  // oven
  { const [x, y, w, h] = G.oven, [wx, wy, ww, wh] = G.win;
    g += `<div aria-hidden="true" style="position: absolute; left: ${x}px; top: ${y}px; width: ${w}px; height: ${h}px; border-radius: ${pad ? 44 : 26}px; background: linear-gradient(180deg, #A9EDD8, #6CCFB1); box-shadow: 0 ${pad ? 10 : 6}px 0 #4DB394, 0 ${pad ? 18 : 10}px ${pad ? 26 : 14}px rgba(40, 110, 90, .25), inset 0 ${pad ? 8 : 4}px 0 #CFF7EA"></div>`;
    g += `<span aria-hidden="true" style="position: absolute; left: ${wx + ww * 0.08}px; top: ${wy - (pad ? 26 : 14)}px; width: ${ww * 0.84}px; height: ${pad ? 12 : 7}px; border-radius: 999px; background: linear-gradient(180deg, #FFFFFF, #DDE6EE); box-shadow: 0 ${pad ? 3 : 2}px 0 #9DC9BA"></span>`;
    g += `<div aria-hidden="true" style="position: absolute; left: ${wx}px; top: ${wy}px; width: ${ww}px; height: ${wh}px; border-radius: ${pad ? 26 : 16}px; overflow: hidden; background: linear-gradient(180deg, #54405E, #2F2438); box-shadow: inset 0 0 0 ${pad ? 6 : 4}px #E9FBF5">
      <span style="position: absolute; left: 10%; bottom: 8%; width: 80%; height: 45%; border-radius: 50%; background: radial-gradient(ellipse, rgba(255, 170, 80, .75), rgba(255, 170, 80, 0) 70%)" class="heatw" style="opacity: {{heat}}"></span>
      <!-- 고르면 오븐 천장 등에서 불빛이 내려와 빵을 비춤 (퍼즐 탑 진열장과 같은 느낌) -->
      <sc-if value="{{picked}}" hint-placeholder-val="{{ true }}"><span class="cone" style="position: absolute; left: 0; top: 0; width: 100%; height: 86%; clip-path: polygon(36% 0, 64% 0, 96% 100%, 4% 100%); background: linear-gradient(180deg, rgba(255, 243, 160, .9), rgba(255, 225, 77, .14))"></span><span class="cone" style="position: absolute; left: 4%; bottom: 10%; width: 92%; height: ${pad ? 22 : 13}px; border-radius: 50%; background: radial-gradient(ellipse, rgba(255, 236, 140, .75), rgba(255, 236, 140, 0) 70%)"></span><span style="position: absolute; left: 36%; top: ${pad ? 6 : 4}px; width: 28%; height: ${pad ? 12 : 7}px; border-radius: 0 0 999px 999px; background: linear-gradient(180deg, #FFFBE0, #FFE066); box-shadow: 0 0 ${pad ? 14 : 8}px ${pad ? 4 : 2}px rgba(255, 230, 120, .8)"></span></sc-if>
      <span style="position: absolute; left: 8%; right: 8%; bottom: 14%; height: ${pad ? 5 : 3}px; border-radius: 3px; background: #CFC6D6; opacity: .75"></span>
      ${UNITS.map((_, u) => `<sc-if value="{{in_t${u}}}" hint-placeholder-val="{{ false }}"><div class="ovart">${scene(u, ww / 2, Math.round(wh * 0.84), ww / 205)}</div></sc-if>`).join('')}
      <sc-if value="{{none}}" hint-placeholder-val="{{ true }}"><span style="position: absolute; left: 0; right: 0; top: 34%; text-align: center; font: ${pad ? 64 : 40}px/1 'Jua', sans-serif; color: rgba(255, 255, 255, .35)">?</span></sc-if>
      <span style="position: absolute; left: -30%; top: -10%; width: 50%; height: 140%; transform: rotate(18deg); background: linear-gradient(90deg, rgba(255, 255, 255, 0), rgba(255, 255, 255, .14), rgba(255, 255, 255, 0))"></span>
    </div>`;
    // dial: five level buttons around a knob
    const [dx, dy, dr, bs] = G.dial;
    g += `<span aria-hidden="true" style="position: absolute; left: ${dx - (pad ? 40 : 24)}px; top: ${dy - dr - bs / 2 - (pad ? 52 : 27)}px; width: ${pad ? 80 : 48}px; height: ${pad ? 30 : 17}px; border-radius: 999px; background: rgba(255, 255, 255, .75); box-shadow: 0 ${pad ? 3 : 2}px 0 #4DB394; display: flex; align-items: center; justify-content: center; font: ${pad ? 20 : 12}px/1 'Jua', sans-serif; color: #2E8A6E">레벨</span>`;
    g += `<span aria-hidden="true" style="position: absolute; left: ${dx - dr - bs * 0.3}px; top: ${dy - dr - bs * 0.3}px; width: ${(dr + bs * 0.3) * 2}px; height: ${(dr + bs * 0.3) * 2}px; border-radius: 50%; background: rgba(255, 255, 255, .35)"></span>`;
    g += `<div class="{{dialCls}}">`;
    [0, 1, 2, 3, 4].forEach((i) => { const a = (-144 + 72 * i) * Math.PI / 180, bx = Math.round(dx + dr * Math.sin(a) - bs / 2), by = Math.round(dy - dr * Math.cos(a) - bs / 2);
      g += `<button type="button" class="{{cls_l${i}}}" aria-label="레벨 ${i + 1}" onClick="{{pick_l${i}}}" style="position: absolute; left: ${bx}px; top: ${by}px; width: ${bs}px; height: ${bs}px; border: none; border-radius: 50%; font: ${Math.round(bs * 0.5)}px/1 'Jua', sans-serif; cursor: pointer; --pad: ${pad ? 1 : 0.6}"><span class="gl"></span><span style="position: relative">${i + 1}</span><span class="ck" aria-hidden="true" style="position: absolute; right: ${-bs * 0.12}px; top: ${-bs * 0.12}px; width: ${bs * 0.42}px; height: ${bs * 0.42}px; border-radius: 50%; background: linear-gradient(180deg, #8BE05F, #4DBA36); align-items: center; justify-content: center"><svg width="${bs * 0.26}" height="${bs * 0.26}" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span></button>`; });
    g += `</div>`;
    const kr = Math.round(dr * 0.42);
    g += `<span aria-hidden="true" style="position: absolute; left: ${dx - kr}px; top: ${dy - kr}px; width: ${kr * 2}px; height: ${kr * 2}px; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #FFFFFF, #FFD3DC 45%, #F7A7B8); box-shadow: 0 ${pad ? 5 : 3}px 0 #E58AA0"><span style="position: absolute; left: ${kr - (pad ? 4 : 2.5)}px; top: ${kr * 0.18}px; width: ${pad ? 8 : 5}px; height: ${kr * 0.85}px; border-radius: 4px; background: #F2663F; transform-origin: 50% 100%; transform: rotate({{knob}}deg); transition: transform .4s cubic-bezier(.3,1.6,.5,1)"></span></span>`;
    const [qx, qy, qw, qh] = G.prog;
    g += `<span aria-hidden="true" style="position: absolute; left: ${qx}px; top: ${qy}px; width: ${qw}px; height: ${qh}px; border-radius: 999px; background: rgba(255, 255, 255, .6); overflow: hidden"><span style="display: block; height: 100%; width: {{therm}}%; border-radius: 999px; background: linear-gradient(180deg, #FFB08A, #F2663F)"></span></span>`; }
  // start
  { const [x, y, w, h, fs] = G.go; g += `<button type="button" class="go" onClick="{{bake}}" style="position: absolute; left: ${x}px; top: ${y}px; width: ${w}px; height: ${h}px; ${K.candy('#FF7E57', '#E5492A', '#B2361A', pad, 0.3, h)}; font: ${fs}px/1 'Jua', sans-serif; display: flex; align-items: center; justify-content: center; gap: ${pad ? 14 : 8}px; cursor: pointer; {{goStyle}}"><span class="gl"></span><svg width="${fs * 0.7}" height="${fs * 0.7}" viewBox="0 0 24 24" aria-hidden="true" style="position: relative"><path d="M7 4.5 L19 12 L7 19.5 Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="2" stroke-linejoin="round"/></svg><span style="position: relative">{{goLabel}}</span></button>`; }
  g += `<span class="yay" aria-hidden="true" style="position: absolute; left: ${G.go[0]}px; top: ${G.go[1] - (pad ? 70 : 40)}px; width: ${G.go[2]}px; text-align: center; font: ${pad ? 40 : 24}px/1 'Jua', sans-serif; color: #F2663F; text-shadow: 0 3px 0 #FFFFFF, 0 -3px 0 #FFFFFF, 3px 0 0 #FFFFFF, -3px 0 0 #FFFFFF">맛있게 구워져라!</span>`;
  g += `<div class="bfade" aria-hidden="true" style="position: absolute; inset: 0; background: #FFF5E2; opacity: 0; pointer-events: none"></div>`;
  g += `<a id="go-prob" href="ProblemOp.dc.html" aria-hidden="true" tabindex="-1" style="display: none"></a>`;

  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<title>${pad ? '' : '휴대폰 가로 · '}과목 화면 · 셈 빵집 (연산)${tag}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jua&family=Gowun+Dodum&display=swap">
<style>
body{margin:0}
${charCss.replace(/^body\{margin:0\}\s*/, '')}
${K.CSS}
.bkb{position:absolute}
.bkb::after{content:'';position:absolute;inset:${pad ? 0 : '-4px -2px'}}
a.press,button.press{cursor:pointer;transition:transform .12s}
a.press:active,button.press:active{transform:translateY(3px)}
.glw{opacity:0;transition:opacity .3s}
.it.on .glw{opacity:1}
.lbl{background:#FFFFFF;color:${INKB};box-shadow:0 ${pad ? 4 : 2}px 0 #EBCFAE;transition:transform .2s}
.it.on .lbl{background:linear-gradient(180deg,#FF9A7A,#F2663F);color:#FFFFFF;box-shadow:0 ${pad ? 4 : 2}px 0 #C94A27;transform:translateY(-2px) scale(1.04)}
.lv{background:linear-gradient(180deg,#FFFFFF,#EEF2F6);color:${INKB};box-shadow:0 ${pad ? 5 : 3}px 0 #B9D9CD}
.lv::after{content:'';position:absolute;inset:-${pad ? 7 : 9}px;border-radius:50%}
.lv .ck{display:none}
.lv.done{background:linear-gradient(180deg,#FFE2BE,#FFC58A);color:#9A5A1E;box-shadow:0 ${pad ? 5 : 3}px 0 #E2A15C}
.lv.done .ck{display:flex}
.lv.on{background:linear-gradient(180deg,#FFE066,#FFB81F);color:#FFFFFF;text-shadow:0 2px 0 #D98E00;box-shadow:0 ${pad ? 5 : 3}px 0 #D98E00,0 0 0 ${pad ? 6 : 4}px rgba(255,255,255,.9),0 0 ${pad ? 22 : 12}px ${pad ? 8 : 4}px rgba(255,214,80,.8)}
.off .lv{opacity:.45;pointer-events:none}
.heatw{transition:opacity .4s}
.cone{animation:glowp 2s ease-in-out infinite}
@keyframes glowp{0%,100%{opacity:.75}50%{opacity:1}}
.yay{opacity:0;pointer-events:none}
.baking .yay{animation:yay .5s cubic-bezier(.3,1.7,.5,1) .1s forwards}
@keyframes yay{0%{opacity:0;transform:scale(.4)}100%{opacity:1;transform:scale(1)}}
.baking .ovart .tb{animation:cheer .5s ease-in-out infinite}
@keyframes cheer{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}
.baking .heatw{opacity:1!important;animation:wglow .5s ease-in-out infinite}
.baking .go{pointer-events:none}
.baking .bfade{animation:bfade 1.5s ease-in 1.3s forwards}
@keyframes bfade{to{opacity:1}}
.go{transition:transform .15s}
.go:active{transform:translateY(4px)}
.wglow{animation:wglow 1.6s ease-in-out infinite}
@keyframes wglow{0%,100%{opacity:.55}50%{opacity:1}}
@media (prefers-reduced-motion: reduce){.wglow,.cone{animation:none}}
</style>
</helmet>
<div class="{{bakeCls}}" style="position: relative; width: ${W}px; height: ${H}px; overflow: hidden; font-family: 'Gowun Dodum', sans-serif; color: ${INKB}; ${bgStyle}">
${K.DEFS}
${g}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":${W},"height":${H}}}'>
class Component extends DCLogic {
  renderVals() {
    const st = this.state || {};
    const SH = ${JSON.stringify(UNITS)};
    const DESC = ${JSON.stringify(DESC)};
    const DONE = ${JSON.stringify(DONE)};
    const t = st.t == null ? null : st.t;   // nothing picked yet when the screen opens
    const none = t === null;
    const D = none ? [0, 0, 0, 0, 0] : DONE[t];   // which levels are already baked (any order)
    const first = D.indexOf(0);
    const l = none ? null : st.l == null ? (first < 0 ? 0 : first) : st.l;
    const v = none
      ? { none: true, picked: false, lvTitle: '', desc: '', say: '어떤 식빵을 구워 볼까?', goLabel: '식빵을 골라 줘!', goStyle: 'opacity: .78; pointer-events: none; filter: saturate(.8);', knob: 0, heat: '0', therm: 0, dialCls: 'off' }
      : { none: false, picked: true, lvTitle: SH[t] + ' · 레벨 ' + (l + 1), desc: DESC[t][l], say: '', goLabel: '레벨 ' + (l + 1) + (D[l] ? ' 다시 굽기' : ' 굽기'), goStyle: '', knob: -144 + l * 72, heat: (0.35 + l * 0.15).toFixed(2), therm: D.filter(Boolean).length * 20, dialCls: '' };
    SH.forEach((_, i) => { v['cls_t' + i] = 'it' + (i === t ? ' on' : ''); v['pick_t' + i] = () => this.setState({ t: i, l: null }); v['in_t' + i] = i === t; v['uc_' + i] = DONE[i].every(Boolean); });
    for (let i = 0; i < 5; i++) {
      v['cls_l' + i] = 'lv dl' + (i === l ? ' on' : '') + (D[i] ? ' done' : '');
      v['pick_l' + i] = () => this.setState({ l: i });
      v['done_l' + i] = !!D[i];
    }
    v.pentoCls = st.baking ? 'x-happy' : 'talk';   // 골라도 처음처럼 계속 말하며 흔들림 (2026-12-19)
    v.bakeCls = st.baking ? 'baking' : '';
    v.bake = () => {
      if (none || st.baking) return;
      const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.setState({ baking: true });
      clearTimeout(this._nav); this._nav = setTimeout(() => { const a = document.getElementById('go-prob'); if (a) a.click(); }, reduce ? 300 : 2900);
    };
    return v;
  }
}
</script>
</body>
</html>
`;
}

const OUT = path.resolve(__dirname, '../screens');
// 배경 A(벽돌 벽) + 캐러멜·하양 줄무늬 천막 (2026-12-19 사용자 선택)
fs.writeFileSync(path.join(OUT, 'Subject.dc.html'), board(true, 'brick', 'stripe', '', 'caramel'));
fs.writeFileSync(path.join(OUT, 'PhoneSubject.dc.html'), board(false, 'brick', 'stripe', '', 'caramel'));
console.log('ok');
