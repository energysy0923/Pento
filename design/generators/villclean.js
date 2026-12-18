// 새 광택 스타일 시안: 숫자 마을 (기차에서 내린 뒤 모습).
// 왼쪽 셈 빵집(연산), 오른쪽 퍼즐 탑(사고력), 갈림길, 숫자 친구들, 펜토. 선 없이 색 면·광택.
//   node design/generators/villclean.js -> design/screens/NumberVillageClean.dc.html, PhoneNumberVillageClean.dc.html
const fs = require('fs');
const path = require('path');
const { css: charCss } = require('./chars.js');
const K = require('./gloss.js');

const INKB = '#2B3560';

// ------------------------------------------------------------------ pieces (each drawn around its own origin)
const cloud = (x, y, s, cls = '') => `<g class="${cls}" transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="6" rx="62" ry="10" fill="#9CCBEA" opacity=".25"/><path d="M-60 0 C-66 -20 -44 -32 -28 -24 C-22 -44 8 -50 18 -30 C30 -40 56 -34 56 -14 C70 -12 70 4 56 4 H-52 C-64 4 -66 2 -60 0 Z" fill="#FFFFFF"/><path d="M-40 -18 C-34 -26 -26 -28 -18 -26" stroke="#E6F3FC" stroke-width="5" fill="none" stroke-linecap="round"/></g>`;

const sun = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><circle r="74" fill="url(#vSunHalo)"/><g class="vspin">${Array.from({ length: 10 }, (_, i) => `<rect x="-5" y="-70" width="10" height="16" rx="5" fill="#FFD44D" transform="rotate(${i * 36})"/>`).join('')}</g>
<circle r="46" fill="url(#vSun)"/><path d="M-28 -24 C-20 -34 -8 -38 4 -38" stroke="#FFFFFF" stroke-opacity=".75" stroke-width="7" fill="none" stroke-linecap="round"/>
<g class="eye"><circle cx="-14" cy="-4" r="5" fill="#6B3A1E"/><circle cx="14" cy="-4" r="5" fill="#6B3A1E"/><circle cx="-12.5" cy="-5.8" r="1.8" fill="#FFFFFF"/><circle cx="15.5" cy="-5.8" r="1.8" fill="#FFFFFF"/></g>
<path d="M-9 9 Q0 17 9 9" stroke="#6B3A1E" stroke-width="3.4" fill="none" stroke-linecap="round"/><ellipse cx="-24" cy="8" rx="7" ry="4" fill="#FF9A7A" opacity=".6"/><ellipse cx="24" cy="8" rx="7" ry="4" fill="#FF9A7A" opacity=".6"/></g>`;

// bakery: origin = bottom centre of the door step, about 250 wide × 260 tall
const bakery = () => `<ellipse cx="0" cy="4" rx="140" ry="12" fill="#3F8A3A" opacity=".2"/>
<rect x="-112" y="-150" width="224" height="150" rx="14" fill="url(#vWall)"/>
<rect x="-112" y="-150" width="12" height="150" rx="6" fill="#FFFFFF" opacity=".5"/>
<path d="M-130 -150 L-112 -206 H112 L130 -150 Z" fill="url(#vRoof)"/><path d="M-118 -170 L-108 -198 H-40" stroke="#FFFFFF" stroke-opacity=".5" stroke-width="6" fill="none" stroke-linecap="round"/>
${Array.from({ length: 8 }, (_, i) => `<path d="M${-128 + i * 32} -152 h32 v14 a16 16 0 0 1 -32 0 Z" fill="${i % 2 ? '#FFFFFF' : 'url(#vAwn)'}"/>`).join('')}
<rect x="-96" y="-112" width="104" height="80" rx="14" fill="url(#vGlass)"/><rect x="-90" y="-56" width="92" height="8" rx="4" fill="#E8B57A"/>
<g transform="translate(-62 -56) scale(.32)">${K.toastG()}</g><g transform="translate(-24 -56) scale(.32)">${K.toastG()}</g>
<path d="M-88 -104 L-70 -104 L-88 -84 Z" fill="#FFFFFF" opacity=".55"/>
<path d="M30 0 V-92 Q30 -116 56 -116 Q82 -116 82 -92 V0 Z" fill="url(#vDoor)"/><circle cx="72" cy="-46" r="5" fill="#FFD44D"/><path d="M40 -92 Q42 -106 54 -108" stroke="#FFFFFF" stroke-opacity=".4" stroke-width="4" fill="none" stroke-linecap="round"/>
<rect x="-80" y="-262" width="160" height="50" rx="25" fill="url(#vCoral)"/><rect x="-66" y="-258" width="132" height="16" rx="8" fill="#FFFFFF" opacity=".35"/>
<text x="0" y="-228" text-anchor="middle" font-family="Jua" font-size="28" fill="#FFFFFF">셈 빵집</text>`;

// puzzle tower: origin = bottom centre, about 240 wide × 330 tall
const PZ = [['#FFE066', '#FFB81F'], ['#C49BFF', '#9A63F2'], ['#FFB4C4', '#FF7F9B'], ['#7FC4FF', '#3E8EF0'], ['#9BE07A', '#4DBA36'], ['#FF9A7A', '#F2663F']];
const block = (x, y, s, i) => `<g transform="translate(${x} ${y})"><rect x="0" y="0" width="${s}" height="${s}" rx="${s * 0.18}" fill="url(#vPz${i})"/><circle cx="${s}" cy="${s / 2}" r="${s * 0.15}" fill="url(#vPz${i})"/><rect x="${s * 0.12}" y="${s * 0.1}" width="${s * 0.5}" height="${s * 0.16}" rx="${s * 0.08}" fill="#FFFFFF" opacity=".45"/></g>`;
const tower = () => { const s = 74; let g = `<ellipse cx="0" cy="4" rx="140" ry="12" fill="#3F8A3A" opacity=".2"/>`;
  g += block(-s * 1.5, -s, s, 3) + block(-s * 0.5, -s, s, 4) + block(s * 0.5, -s, s, 2);
  g += block(-s, -s * 2, s, 0) + block(0, -s * 2, s, 1);
  g += block(-s * 0.5, -s * 3, s, 5);
  g += `<path d="M-22 0 V-36 Q-22 -58 0 -58 Q22 -58 22 -36 V0 Z" fill="url(#vDoor)"/><circle cx="13" cy="-24" r="4" fill="#FFD44D"/>`;
  g += `<g transform="translate(0 ${-s * 2.5})"><circle cx="-12" cy="-3" r="5" fill="#3B2A1E"/><circle cx="12" cy="-3" r="5" fill="#3B2A1E"/><circle cx="-10.5" cy="-4.8" r="1.8" fill="#FFFFFF"/><circle cx="13.5" cy="-4.8" r="1.8" fill="#FFFFFF"/><path d="M-6 8 Q0 14 6 8" stroke="#3B2A1E" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="-22" cy="7" rx="6" ry="3.4" fill="#FFFFFF" opacity=".5"/><ellipse cx="22" cy="7" rx="6" ry="3.4" fill="#FFFFFF" opacity=".5"/></g>`;
  g += `<path d="M0 ${-s * 3} V${-s * 3 - 56}" stroke="#C99A62" stroke-width="5" stroke-linecap="round"/><path class="vflag" d="M2 ${-s * 3 - 56} C22 ${-s * 3 - 62} 30 ${-s * 3 - 44} 50 ${-s * 3 - 48} C38 ${-s * 3 - 36} 22 ${-s * 3 - 30} 2 ${-s * 3 - 32} Z" fill="url(#vPz4)"/>`;
  g += `<g class="vfloat"><g transform="translate(${s * 1.15} ${-s * 2.7}) rotate(18)">${block(0, 0, s * 0.62, 0)}</g><g transform="translate(${-s * 1.75} ${-s * 2.25}) rotate(-14)">${block(0, 0, s * 0.5, 2)}</g></g>`;
  g += `<rect x="-78" y="-34" width="156" height="50" rx="25" fill="url(#vLilac)" transform="translate(0 26)"/><rect x="-64" y="-30" width="128" height="16" rx="8" fill="#FFFFFF" opacity=".35" transform="translate(0 26)"/><text x="0" y="28" text-anchor="middle" font-family="Jua" font-size="28" fill="#FFFFFF">퍼즐 탑</text>`;
  return g; };

// a number friend: glossy digit with a face; origin = bottom centre
const NUM = { 4: ['#4FD08A', '#1E9A58'], 5: ['#A97CFF', '#7440E0'], 6: ['#FF8AA6', '#F0476E'], 7: ['#4FC0FF', '#1E86D0'], 8: ['#FFB054', '#EB7A1C'], 9: ['#6E98FF', '#3A5EE0'], 10: ['#FF7AD6', '#D63AB0'] };
const numFriend = (n, x, y, s, d) => { const fs = 64, w = n === 10 ? 64 : 38;
  return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="3" rx="${w * 0.62}" ry="5" fill="#2E6B2A" opacity=".2"/><g class="vhop" style="--d: ${d}s"><text x="0" y="0" text-anchor="middle" font-family="Jua" font-size="${fs}" fill="url(#vN${n})">${n}</text><text x="0" y="0" text-anchor="middle" font-family="Jua" font-size="${fs}" fill="#FFFFFF" opacity=".28" clip-path="inset(0 0 60% 0)">${n}</text>
<g class="eye"><circle cx="-6" cy="-26" r="3.2" fill="#2E2A3A"/><circle cx="6" cy="-26" r="3.2" fill="#2E2A3A"/><circle cx="-5" cy="-27.2" r="1.1" fill="#FFFFFF"/><circle cx="7" cy="-27.2" r="1.1" fill="#FFFFFF"/></g><path d="M-3.5 -19 Q0 -15.5 3.5 -19" stroke="#2E2A3A" stroke-width="2" fill="none" stroke-linecap="round"/></g></g>`; };

const flower = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 V-16" stroke="#5DA632" stroke-width="3" stroke-linecap="round"/>${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-26" rx="5.5" ry="7" fill="${c}" transform="rotate(${a} 0 -18)"/>`).join('')}<circle cx="0" cy="-18" r="4.5" fill="#FFE066"/></g>`;
const tree = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="3" rx="40" ry="7" fill="#2E6B2A" opacity=".2"/><rect x="-9" y="-60" width="18" height="62" rx="8" fill="url(#vWood)"/><circle cx="0" cy="-96" r="54" fill="url(#vTree)"/><path d="M-36 -116 C-30 -134 -14 -144 4 -144" stroke="#FFFFFF" stroke-opacity=".45" stroke-width="9" fill="none" stroke-linecap="round"/>${[[-24, -96], [18, -118], [24, -80], [-6, -70]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="8" fill="url(#vApple)"/><circle cx="${a - 2.5}" cy="${b - 2.5}" r="2.4" fill="#FFFFFF" opacity=".7"/>`).join('')}</g>`;

const DEFS = `<defs>
<linearGradient id="vSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9FDBFF"/><stop offset=".7" stop-color="#DDF3FF"/><stop offset="1" stop-color="#F3FBFF"/></linearGradient>
<radialGradient id="vSunHalo"><stop offset=".55" stop-color="#FFF6B8" stop-opacity=".9"/><stop offset="1" stop-color="#FFF6B8" stop-opacity="0"/></radialGradient>
<radialGradient id="vSun" cx=".38" cy=".32"><stop offset="0" stop-color="#FFF3A6"/><stop offset=".6" stop-color="#FFD94A"/><stop offset="1" stop-color="#FFB82E"/></radialGradient>
<linearGradient id="vHillB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C6EE8A"/><stop offset="1" stop-color="#97D45C"/></linearGradient>
<linearGradient id="vHillF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A6E26E"/><stop offset="1" stop-color="#6CC046"/></linearGradient>
<linearGradient id="vPath" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF1D0"/><stop offset="1" stop-color="#F7DDA6"/></linearGradient>
<linearGradient id="vWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFBF0"/><stop offset="1" stop-color="#FBE6C2"/></linearGradient>
<linearGradient id="vRoof" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F2A86A"/><stop offset="1" stop-color="#D47A3A"/></linearGradient>
<linearGradient id="vAwn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFB4C4"/><stop offset="1" stop-color="#FF7F9B"/></linearGradient>
<linearGradient id="vGlass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D9F2FF"/><stop offset="1" stop-color="#B2E0F7"/></linearGradient>
<linearGradient id="vDoor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C98A58"/><stop offset="1" stop-color="#9C6238"/></linearGradient>
<linearGradient id="vCoral" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF9A7A"/><stop offset="1" stop-color="#F2663F"/></linearGradient>
<linearGradient id="vLilac" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B9A6FF"/><stop offset="1" stop-color="#8E7CF0"/></linearGradient>
<linearGradient id="vWood" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#C98A58"/><stop offset="1" stop-color="#9C6238"/></linearGradient>
<radialGradient id="vTree" cx=".38" cy=".3"><stop offset="0" stop-color="#A6E879"/><stop offset="1" stop-color="#4DAA3A"/></radialGradient>
<radialGradient id="vApple" cx=".35" cy=".3"><stop offset="0" stop-color="#FF8A80"/><stop offset="1" stop-color="#E0403A"/></radialGradient>
<radialGradient id="vGlow"><stop offset="0" stop-color="#FFF3A0" stop-opacity=".95"/><stop offset=".6" stop-color="#FFF3A0" stop-opacity=".45"/><stop offset="1" stop-color="#FFF3A0" stop-opacity="0"/></radialGradient>
${PZ.map(([a, b], i) => `<linearGradient id="vPz${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`).join('')}
${Object.entries(NUM).map(([n, [a, b]]) => `<linearGradient id="vN${n}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`).join('')}
</defs>`;

function board(pad) {
  const W = pad ? 1180 : 844, H = pad ? 820 : 390;
  // layout table: buildings [x, y(ground), scale], fork point, etc.
  const L = pad
    ? { hb: 470, hf: 560, bak: [250, 470, 1], tow: [930, 488, 1], fork: [590, 700], sun: [740, 150, 0.85], clouds: [[150, 120, 0.9], [560, 170, 0.7], [1080, 230, 0.6]],
      nums: [[4, 150, 640, 1.15], [5, 230, 668, 1.15], [6, 310, 642, 1.15], [7, 790, 708, 1.15], [8, 864, 680, 1.15], [9, 938, 708, 1.15], [10, 1020, 680, 1.15]],
      tree: [1116, 700, 0.75], flowers: [[60, 714, '#FF9DB0'], [392, 716, '#FFFFFF'], [700, 724, '#C49BFF'], [420, 690, '#FFE066']],
      pento: [544, 586, 92], bub: [640, 576, 230, 56, 22], home: [28, 28, 64], sign: [W / 2, 30, 230, 60, 30], track: 744, tag: 22 }
    : { hb: 214, hf: 258, bak: [170, 236, 0.56], tow: [672, 248, 0.56], fork: [422, 360], sun: [560, 60, 0.55], clouds: [[90, 70, 0.55], [330, 92, 0.45], [800, 120, 0.4]],
      nums: [[4, 120, 340, 0.62], [5, 168, 356, 0.62], [6, 216, 340, 0.62], [7, 580, 356, 0.62], [8, 626, 340, 0.62], [9, 672, 356, 0.62], [10, 726, 340, 0.62]],
      tree: [806, 336, 0.42], flowers: [[40, 352, '#FF9DB0'], [276, 356, '#FFE066'], [530, 358, '#C49BFF']],
      pento: [392, 290, 46], bub: [446, 282, 160, 32, 14], home: [14, 14, 42], sign: [W / 2, 12, 150, 38, 19], track: 364, tag: 14 };
  const [bx, by, bs] = L.bak, [tx, ty, ts] = L.tow, [fx, fy] = L.fork;
  let svg = `<rect width="${W}" height="${H}" fill="url(#vSky)"/>`;
  svg += sun(...L.sun);
  L.clouds.forEach(([x, y, s], i) => { svg += cloud(x, y, s, 'vcloud c' + i); });
  svg += `<path d="M-20 ${L.hb + 40} C${W * 0.2} ${L.hb - 60} ${W * 0.45} ${L.hb - 10} ${W * 0.62} ${L.hb - 30} C${W * 0.8} ${L.hb - 50} ${W * 0.92} ${L.hb - 40} ${W + 20} ${L.hb - 70} V${H} H-20 Z" fill="url(#vHillB)"/>`;
  svg += `<path d="M-20 ${L.hf} C${W * 0.25} ${L.hf - 70} ${W * 0.55} ${L.hf - 20} ${W * 0.75} ${L.hf - 50} C${W * 0.88} ${L.hf - 68} ${W} ${L.hf - 40} ${W + 20} ${L.hf - 30} V${H} H-20 Z" fill="url(#vHillF)"/>`;
  svg += `<path d="M-20 ${L.hf} C${W * 0.25} ${L.hf - 70} ${W * 0.55} ${L.hf - 20} ${W * 0.75} ${L.hf - 50}" stroke="#FFFFFF" stroke-opacity=".35" stroke-width="${pad ? 6 : 3}" fill="none"/>`;
  // path: fork → bakery door and tower door
  const pw = pad ? 46 : 24;
  const road = (x2, y2) => `M${fx} ${fy} C${fx} ${fy - (fy - y2) * 0.55} ${x2 + (fx - x2) * 0.25} ${y2 + 26 * (pad ? 1 : 0.5)} ${x2} ${y2}`;
  [[bx + 56 * bs, by], [tx, ty]].forEach(([x, y]) => { svg += `<path d="${road(x, y)}" stroke="#E9C886" stroke-width="${pw + (pad ? 8 : 4)}" fill="none" stroke-linecap="round"/><path d="${road(x, y)}" stroke="url(#vPath)" stroke-width="${pw}" fill="none" stroke-linecap="round"/>`; });
  svg += `<path d="M${fx} ${fy} V${H + 20}" stroke="#E9C886" stroke-width="${pw + (pad ? 8 : 4)}"/><path d="M${fx} ${fy - 10} V${H + 20}" stroke="url(#vPath)" stroke-width="${pw}"/>`;
  // glow behind the picked building
  svg += `<ellipse class="{{glowOp}}" cx="${bx}" cy="${by - 130 * bs}" rx="${190 * bs}" ry="${170 * bs}" fill="url(#vGlow)"/><ellipse class="{{glowTh}}" cx="${tx}" cy="${ty - 150 * ts}" rx="${190 * ts}" ry="${200 * ts}" fill="url(#vGlow)"/>`;
  svg += `<g class="{{bakCls}}" style="transform-origin: ${bx}px ${by}px"><g transform="translate(${bx} ${by}) scale(${bs})">${bakery()}</g></g>`;
  svg += `<g class="{{towCls}}" style="transform-origin: ${tx}px ${ty}px"><g transform="translate(${tx} ${ty}) scale(${ts})">${tower()}</g></g>`;
  svg += tree(...L.tree);
  L.flowers.forEach(([x, y, c]) => { svg += flower(x, y, pad ? 1 : 0.6, c); });
  L.nums.forEach(([n, x, y, s], i) => { svg += numFriend(n, x, y, s, i * 0.22); });
  // track
  const T = L.track;
  svg += `<rect x="0" y="${T}" width="${W}" height="${H - T}" fill="#EBC58C"/><rect x="0" y="${T}" width="${W}" height="${pad ? 6 : 3}" fill="#F6DCAF"/>`;
  for (let x = 6; x < W; x += pad ? 40 : 24) svg += `<rect x="${x}" y="${T + (pad ? 16 : 8)}" width="${pad ? 18 : 10}" height="${pad ? 40 : 18}" rx="${pad ? 5 : 3}" fill="#C99566"/>`;
  [pad ? 24 : 12, pad ? 46 : 22].forEach((d) => { svg += `<rect x="0" y="${T + d}" width="${W}" height="${pad ? 7 : 4}" rx="2" fill="#B9C2D0"/><rect x="0" y="${T + d}" width="${W}" height="${pad ? 2.5 : 1.4}" fill="#FFFFFF" opacity=".7"/>`; });

  let g = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true" style="position: absolute; left: 0; top: 0">${DEFS}${svg}</svg>`;
  // subject tags + tap areas
  const tag = (x, y, label, a, b, sym) => `<span class="vtag" style="position: absolute; left: ${x}px; top: ${y}px; transform: translate(-50%, 0); display: flex; align-items: center; gap: ${L.tag * 0.3}px; padding: ${L.tag * 0.3}px ${L.tag * 0.7}px ${L.tag * 0.3}px ${L.tag * 0.3}px; border-radius: 999px; background: #FFFFFF; box-shadow: 0 ${pad ? 4 : 2}px 0 rgba(43, 53, 96, .12); font: ${L.tag}px/1 'Jua', sans-serif; color: ${INKB}; white-space: nowrap"><span style="width: ${L.tag * 1.3}px; height: ${L.tag * 1.3}px; border-radius: 50%; background: linear-gradient(180deg, ${a}, ${b}); color: #FFFFFF; display: flex; align-items: center; justify-content: center; font: ${L.tag}px/1 'Jua', sans-serif">${sym}</span>${label}</span>`;
  g += tag(bx, by - 330 * bs, '연산', '#FF9A7A', '#F2663F', '+');
  g += tag(tx, ty - 380 * ts, '사고력', '#B9A6FF', '#8E7CF0', '?');
  g += `<button type="button" aria-label="셈 빵집 (연산)" onClick="{{goOp}}" style="position: absolute; left: ${bx - 140 * bs}px; top: ${by - 280 * bs}px; width: ${280 * bs}px; height: ${290 * bs}px; border: none; background: none; cursor: pointer"></button>`;
  g += `<button type="button" aria-label="퍼즐 탑 (사고력)" onClick="{{goTh}}" style="position: absolute; left: ${tx - 150 * ts}px; top: ${ty - 300 * ts}px; width: ${300 * ts}px; height: ${330 * ts}px; border: none; background: none; cursor: pointer"></button>`;
  // pointers that bob over both buildings until one is picked
  const ptr = (x, y, cls) => `<span class="vptr2 ${cls}" aria-hidden="true" style="position: absolute; left: ${x}px; top: ${y}px; width: 0; height: 0; transform: translateX(-50%); border-left: ${pad ? 16 : 9}px solid transparent; border-right: ${pad ? 16 : 9}px solid transparent; border-top: ${pad ? 22 : 12}px solid #FFC845; filter: drop-shadow(0 ${pad ? 3 : 2}px 0 #E39A00)"></span>`;
  g += `<sc-if value="{{none}}" hint-placeholder-val="{{ true }}">${ptr(bx, by - 330 * bs - (pad ? 40 : 22), '')}${ptr(tx, ty - 380 * ts - (pad ? 40 : 22), 'p2')}</sc-if>`;
  // home + village sign
  { const [x, y, s] = L.home; g += `<button type="button" aria-label="홈으로" style="position: absolute; left: ${x}px; top: ${y}px; width: ${s}px; height: ${s}px; border: none; border-radius: 50%; background: #FFFFFF; box-shadow: 0 ${pad ? 5 : 3}px 0 #BFDDF0; display: flex; align-items: center; justify-content: center; cursor: pointer"><svg width="${s * 0.46}" height="${s * 0.46}" viewBox="0 0 24 24" fill="none" stroke="#5C8FC4" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 11 L12 4 L20.5 11"/><path d="M6 9.5 V20 H18 V9.5"/></svg></button>`; }
  { const [cx, y, w, h, fs] = L.sign; g += `<h1 style="position: absolute; left: ${cx - w / 2}px; top: ${y}px; width: ${w}px; height: ${h}px; margin: 0; display: flex; align-items: center; justify-content: center; gap: ${h * 0.16}px; ${K.candy('#7FD3FF', '#2E9BE0', '#1C78B8', pad, 0.5, h)}; font: ${fs}px/1 'Jua', sans-serif"><span class="gl" style="left: 8%; width: 84%"></span><span style="position: relative">숫자 마을</span></h1>`; }
  // Pento + bubble
  { const [x, y, w] = L.pento; g += K.pento(x, y, w, { cls: '{{pentoCls}}' }); }
  { const [x, y, w, h, fs] = L.bub; g += `<div class="bub" style="position: absolute; left: ${x}px; top: ${y}px; width: ${w}px; height: ${h}px; border-radius: ${h / 2}px; background: #FFFFFF; box-shadow: 0 ${pad ? 5 : 3}px 0 rgba(43, 53, 96, .12); display: flex; align-items: center; justify-content: center; font: ${fs}px/1 'Jua', sans-serif; color: ${INKB}"><span aria-hidden="true" style="position: absolute; left: ${-(pad ? 12 : 7)}px; top: ${h / 2 - (pad ? 9 : 5)}px; border-top: ${pad ? 9 : 5}px solid transparent; border-bottom: ${pad ? 9 : 5}px solid transparent; border-right: ${pad ? 14 : 8}px solid #FFFFFF"></span>{{say}}</div>`; }

  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<title>${pad ? '' : '휴대폰 가로 · '}새 스타일 시안 · 숫자 마을</title>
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
.vspin{animation:vspin 30s linear infinite}
@keyframes vspin{to{transform:rotate(360deg)}}
.vcloud{animation:vcl 14s ease-in-out infinite alternate}
.vcloud.c1{animation-duration:18s}
.vcloud.c2{animation-duration:22s}
@keyframes vcl{to{translate:40px 0}}
.vhop{animation:vhop 2.2s ease-in-out infinite;animation-delay:var(--d,0s)}
@keyframes vhop{0%,70%,100%{transform:translateY(0)}80%{transform:translateY(-12px)}90%{transform:translateY(0)}}
.vflag{transform-box:fill-box;transform-origin:0 50%;animation:vflag 1.6s ease-in-out infinite alternate}
@keyframes vflag{to{transform:scaleX(.82) skewY(4deg)}}
.vfloat{animation:vfloat 3s ease-in-out infinite}
@keyframes vfloat{50%{transform:translateY(-8px)}}
.vglow{opacity:0;transition:opacity .4s}
.vglow.on{opacity:1}
.vb{transition:transform .3s}
.vb.on{animation:vpop .5s cubic-bezier(.3,1.6,.5,1)}
.vb.dim{opacity:.75}
@keyframes vpop{0%{transform:scale(1)}40%{transform:scale(1.06,.94)}100%{transform:scale(1)}}
.vptr2{animation:vptr 0.9s ease-in-out infinite alternate}
.vptr2.p2{animation-delay:.45s}
@keyframes vptr{to{margin-top:${pad ? 12 : 7}px}}
@media (prefers-reduced-motion: reduce){.vspin,.vcloud,.vhop,.vflag,.vfloat,.vptr2,.vb.on{animation:none}}
</style>
</helmet>
<div style="position: relative; width: ${W}px; height: ${H}px; overflow: hidden; font-family: 'Gowun Dodum', sans-serif; color: ${INKB}; background: #DDF3FF">
${K.DEFS}
${g}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":${W},"height":${H}}}'>
class Component extends DCLogic {
  renderVals() {
    const st = this.state || {};
    const p = st.pick || null;
    return {
      none: p === null,
      glowOp: 'vglow' + (p === 'op' ? ' on' : ''), glowTh: 'vglow' + (p === 'th' ? ' on' : ''),
      bakCls: 'vb' + (p === 'op' ? ' on' : p ? ' dim' : ''), towCls: 'vb' + (p === 'th' ? ' on' : p ? ' dim' : ''),
      say: p === 'op' ? '빵집에서 셈하자!' : p === 'th' ? '퍼즐 탑에 올라가자!' : '어디로 갈까?',
      pentoCls: p ? 'x-smile' : 'talk',
      goOp: () => this.setState({ pick: 'op' }),
      goTh: () => this.setState({ pick: 'th' }),
    };
  }
}
</script>
</body>
</html>
`;
}

const OUT = path.resolve(__dirname, '../screens');
fs.writeFileSync(path.join(OUT, 'NumberVillageClean.dc.html'), board(true));
fs.writeFileSync(path.join(OUT, 'PhoneNumberVillageClean.dc.html'), board(false));
console.log('ok');
