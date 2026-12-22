// @ts-nocheck
// ③ 낱말 친구: 배운 한자가 숨은 쉬운 낱말 3개를 그림 카드로 보여 준다 (3장 모두 눌러 봐야 '다음').
// 낱말은 배우는 한자만 한자로(단원 색·굵게), 나머지는 한글. 한자 표기가 확실한 낱말만 넣고, 소리만 같은 다른 한자 낱말은 뺐다
// (수박≠水, 산책≠山, 토끼·보름달은 순우리말, 소풍≠小, 수족관≠足, 유월(六月)은 소리가 바뀌어 뺌).
// 그림은 모두 새로 그린 광택 아이콘: 가운데 (0,0), 대략 100×100 상자. 시안: design/screens/HanjaWords*.dc.html
import { hit, E, INK, SUB, r, YEL, YEL_SH, GREEN, GREEN_SH, MEAN, SEAL, SEAL_SH, UC, T, pill, sparkle, face, hjCard, pad, pento, problem, bigBtn, getF } from './base';
import { HANJA, UNITS } from './data';
import { josa } from './art';

const IG = (cx, cy, s, body) => `<g transform="translate(${r(cx)} ${r(cy)}) scale(${r(s * 1000) / 1000})">${body}</g>`;
const ISH = (rx = 34) => `<ellipse cx="0" cy="45" rx="${rx}" ry="6" fill="#2E2A3A" opacity=".12"/>`;
const tw = (x, y, s, c = '#FFFFFF', d = 0) => sparkle(x, y, s, c, d);
const hl = (x, y, w, h, o = 0.45) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.min(w, h) / 2}" fill="#FFFFFF" opacity="${o}"/>`;
const eyes2 = (x, y, s = 1) => face(x, y, s);
// 정다각형 꼭짓점 (위쪽부터)
const poly = (n, R, dy = 0, rot = 0) => Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 + rot + (i * 2 * Math.PI) / n; return `${r(R * Math.cos(a))},${r(R * Math.sin(a) + dy)}`; }).join(' ');
const pip = (x, y, rr = 4.5) => `<circle cx="${x}" cy="${y}" r="${rr}" fill="#E8573A"/>`;

/* ---- 1단원 그림 (시안에서 그대로 옮김) ---- */
const ICON = {
  cake: () => ISH(40) + `<ellipse cx="0" cy="41" rx="42" ry="8" fill="#D5E3EE"/><ellipse cx="0" cy="38" rx="42" ry="7.5" fill="#FFFFFF"/>`
    + `<rect x="-34" y="4" width="68" height="34" rx="10" fill="#F07A92"/><rect x="-34" y="2" width="64" height="33" rx="10" fill="#FF9DB0"/>`
    + `<rect x="-34" y="0" width="68" height="10" rx="5" fill="#FFFFFF"/><circle cx="-24" cy="11" r="5" fill="#FFFFFF"/><circle cx="-7" cy="12" r="4" fill="#FFFFFF"/><circle cx="11" cy="11" r="5" fill="#FFFFFF"/><circle cx="27" cy="12" r="4" fill="#FFFFFF"/>`
    + `<rect x="-22" y="-22" width="44" height="26" rx="9" fill="#F2BE80"/><rect x="-22" y="-24" width="41" height="25" rx="9" fill="#FFD9A8"/>`
    + `<rect x="-23" y="-27" width="46" height="9" rx="4.5" fill="#FFFFFF"/><circle cx="-14" cy="-17" r="3.6" fill="#FFFFFF"/><circle cx="6" cy="-17" r="3.6" fill="#FFFFFF"/>`
    + `<circle cx="-11" cy="-31" r="6" fill="#E8573A"/><circle cx="-13" cy="-33" r="1.6" fill="#FFFFFF" opacity=".7"/><path d="M-14 -37 l3 3 l3 -3" stroke="#4FA35E" stroke-width="2.4" fill="none" stroke-linecap="round"/>`
    + `<rect x="5" y="-46" width="6" height="20" rx="3" fill="#5AAEF0"/><rect x="5" y="-40" width="6" height="3" fill="#FFFFFF" opacity=".6"/><path d="M8 -59 q6 7 0 11 q-6 -4 0 -11 Z" fill="#FFB020"/><path d="M8 -55 q3 4 0 6 q-3 -2 0 -6 Z" fill="#FFE58A"/>`
    + `<rect x="-28" y="12" width="14" height="4" rx="2" fill="#FFFFFF" opacity=".45"/>`,
  diary: () => ISH(36) + `<rect x="-26" y="-34" width="62" height="78" rx="8" fill="#FFF6E0"/><rect x="-26" y="-34" width="62" height="78" rx="8" fill="none" stroke="#EBD6B4" stroke-width="2"/>`
    + `<rect x="-32" y="-40" width="62" height="78" rx="9" fill="#3F8FD6"/><rect x="-32" y="-42" width="60" height="78" rx="9" fill="#5AAEF0"/><rect x="-32" y="-42" width="13" height="78" rx="6" fill="#3F8FD6"/>`
    + `<rect x="-12" y="-28" width="34" height="22" rx="6" fill="#FFFFFF"/><rect x="-7" y="-21" width="24" height="3" rx="1.5" fill="#BFD9F2"/><rect x="-7" y="-14" width="16" height="3" rx="1.5" fill="#BFD9F2"/>`
    + `<path d="M4 14 c-6 -8 -14 -1 -7 6 l7 6 l7 -6 c7 -7 -1 -14 -7 -6 Z" fill="#FF8FA3"/><rect x="-14" y="-38" width="30" height="4" rx="2" fill="#FFFFFF" opacity=".4"/>`
    + `<g transform="translate(34 6) rotate(24)"><rect x="-5" y="-30" width="10" height="44" rx="2" fill="#FFC845"/><rect x="-5" y="-30" width="4" height="44" fill="#FFD976"/><rect x="-5" y="-38" width="10" height="9" rx="3" fill="#FF8FA3"/><path d="M-5 14 L5 14 L0 26 Z" fill="#F2D2A6"/><path d="M-1.8 21.5 L1.8 21.5 L0 26 Z" fill="#4A4F63"/></g>`,
  cal: (d) => {
    const days = ['일', '월', '화', '수', '목', '금', '토'];
    let g = ISH(42) + `<rect x="-46" y="-30" width="92" height="74" rx="13" fill="#CFE0EA"/><rect x="-46" y="-34" width="92" height="74" rx="13" fill="#FFFFFF"/>`
      + `<rect x="-46" y="-34" width="92" height="24" rx="13" fill="#FF8A6B"/><rect x="-46" y="-20" width="92" height="10" fill="#FF8A6B"/><rect x="-38" y="-31" width="40" height="4" rx="2" fill="#FFFFFF" opacity=".4"/>`
      + `<rect x="-27" y="-42" width="6" height="15" rx="3" fill="#8C9BB0"/><rect x="21" y="-42" width="6" height="15" rx="3" fill="#8C9BB0"/>`;
    days.forEach((t, i) => {
      const x = -39 + i * 13, on = i === d;
      if (on) g += `<rect class="hglow" x="${x - 8}" y="-9" width="16" height="44" rx="7" fill="#FFE58A"/><rect x="${x - 7}" y="-8" width="14" height="42" rx="6" fill="#FFD84D"/>`;
      const c = on ? '#C2410C' : i === 0 ? '#E8573A' : i === 6 ? '#3F8FD6' : '#8FA0B5';
      g += `<text x="${x}" y="6" text-anchor="middle" font-size="${on ? 12 : 10}" fill="${c}" class="h">${t}</text><text x="${x}" y="26" text-anchor="middle" font-size="${on ? 12 : 10}" fill="${on ? '#7A4E00' : '#B6C3D2'}" class="h">${i + 3}</text>`;
    });
    return g + tw(-39 + d * 13 + 9, -16, 0.7, '#FFD84D') ;
  },
  fullmoon: () => `<circle cx="0" cy="-2" r="46" fill="#3E4C8A"/><circle cx="0" cy="-4" r="46" fill="#4A5BA8"/>` + tw(-30, -28, 0.5) + tw(32, -20, 0.4, '#FFFFFF', 0.5) + tw(-34, 6, 0.35, '#FFFFFF', 0.9)
    + `<circle cx="2" cy="-12" r="25" fill="#F2C230"/><circle cx="0" cy="-14" r="25" fill="#FFD84D"/><ellipse cx="-9" cy="-26" rx="8" ry="4.5" fill="#FFFFFF" opacity=".5"/>` + face(0, -12, 0.95)
    + `<circle cx="-14" cy="22" r="8" fill="#B98454"/><circle cx="0" cy="18" r="9" fill="#D9A86C"/><circle cx="14" cy="22" r="8" fill="#C98B5A"/><circle cx="-3" cy="15" r="2.4" fill="#FFFFFF" opacity=".4"/>`
    + `<path d="M-32 22 Q0 52 32 22 Z" fill="#A86F3A"/><path d="M-32 22 Q0 46 32 22" fill="#C98B5A"/><rect x="-22" y="26" width="12" height="3" rx="1.5" fill="#FFFFFF" opacity=".35"/>`,
  eclipse: () => `<circle cx="0" cy="2" r="46" fill="#2E3A6E"/><circle cx="0" cy="0" r="46" fill="#3A4889"/>` + tw(-30, -26, 0.5) + tw(30, 26, 0.45, '#FFFFFF', 0.6) + tw(28, -30, 0.35, '#FFFFFF', 1.1)
    + `<circle cx="-4" cy="2" r="27" fill="#FFD84D"/><ellipse cx="-16" cy="-10" rx="7" ry="4" fill="#FFFFFF" opacity=".5"/><circle cx="12" cy="-4" r="25" fill="#26315F"/><circle cx="12" cy="-4" r="25" fill="none" stroke="#FFFFFF" stroke-opacity=".18" stroke-width="3"/>`
    + `<g transform="translate(-16 6) scale(.62)"><ellipse cx="-7" cy="0" rx="3.4" ry="4" fill="${E}"/><ellipse cx="5" cy="0" rx="3.4" ry="4" fill="${E}"/><path d="M-5 8 Q0 5 4 8" stroke="${E}" stroke-width="1.8" fill="none" stroke-linecap="round"/></g>`,
  hike: () => ISH(44) + `<path d="M-46 40 L-6 -30 L36 40 Z" fill="#6FC27A"/><path d="M-6 -30 L36 40 L8 40 Z" fill="#4FA35E"/><path d="M-6 -30 L-17 -11 L-10 -14 L-5 -8 L1 -14 L6 -10 Z" fill="#FFFFFF"/>`
    + `<path d="M14 40 L32 6 L50 40 Z" fill="#8ED68A"/><path d="M32 6 L50 40 L38 40 Z" fill="#6FC27A"/>`
    + `<path d="M-28 38 Q-6 30 -16 18 Q-2 10 -10 -2 Q-2 -10 -6 -18" stroke="#FFFFFF" stroke-width="3.4" stroke-dasharray="4 5" fill="none" stroke-linecap="round"/>`
    + `<rect x="-7.5" y="-52" width="3" height="24" rx="1.5" fill="#8C6A4A"/><path d="M-4.5 -52 L14 -46 L-4.5 -39 Z" fill="#E8573A"/><path d="M-36 30 L-16 -4" stroke="#FFFFFF" stroke-opacity=".3" stroke-width="5" stroke-linecap="round"/>`,
  volcano: () => ISH(44) + `<circle cx="-4" cy="-38" r="9" fill="#CFD6E0"/><circle cx="8" cy="-46" r="11" fill="#DDE3EB"/><circle cx="21" cy="-56" r="9" fill="#E8ECF2"/><circle cx="5" cy="-49" r="3" fill="#FFFFFF" opacity=".7"/>`
    + `<path d="M-46 40 L-15 -20 H15 L46 40 Z" fill="#B5743F"/><path d="M15 -20 L46 40 H18 Z" fill="#96592A"/>`
    + `<path d="M-15 -20 Q0 -12 15 -20 L11 -27 Q0 -22 -11 -27 Z" fill="#FF7A2E"/><path d="M-11 -24 Q-14 -8 -20 4 Q-14 6 -12 -4 Q-8 -14 -4 -18 Z" fill="#FF8A3D"/><path d="M6 -18 Q9 -6 6 6 Q11 4 12 -8 Z" fill="#FF8A3D"/>`
    + `<path d="M-2 -30 q3 -8 6 0 Z" fill="#FFD84D"/><circle cx="-10" cy="-34" r="2.4" fill="#FFB020"/><circle cx="12" cy="-33" r="2" fill="#FFB020"/><path d="M-36 30 L-20 0" stroke="#FFFFFF" stroke-opacity=".25" stroke-width="5" stroke-linecap="round"/>`,
  sage: () => ISH(36) + `<path d="M-14 44 q0 -8 10 -8 q4 -8 14 -4 q12 -2 12 10 Z" fill="#FFFFFF" opacity=".9"/>`
    + `<rect x="30" y="-40" width="6" height="84" rx="3" fill="#A86F3A"/><rect x="30" y="-40" width="2.5" height="84" rx="1.2" fill="#C98B5A"/><circle cx="33" cy="-44" r="7" fill="#C98B5A"/><circle cx="31" cy="-46" r="2" fill="#FFFFFF" opacity=".5"/>`
    + `<path d="M-30 42 Q-30 -2 0 -4 Q30 -2 30 42 Z" fill="#8FA7DC"/><path d="M0 -4 Q30 -2 30 42 H10 Z" fill="#7891CC"/><rect x="-24" y="18" width="48" height="6" rx="3" fill="#FFC845"/>`
    + `<circle cx="0" cy="-20" r="18" fill="#F2C2A0"/><circle cx="-1" cy="-21" r="17.5" fill="#FFD7B8"/><circle cx="0" cy="-42" r="8" fill="#F1F3F7"/><path d="M-17 -26 q-4 -12 6 -18 M17 -26 q4 -12 -6 -18" stroke="#F1F3F7" stroke-width="5" fill="none" stroke-linecap="round"/>`
    + `<path d="M-10 -27 q4 -4 8 0 M2 -27 q4 -4 8 0" stroke="#FFFFFF" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M-9 -21 q3 3 6 0 M3 -21 q3 3 6 0" stroke="${E}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`
    + `<ellipse cx="-12" cy="-14" rx="3" ry="1.8" fill="#FF8FA3" opacity=".8"/><ellipse cx="12" cy="-14" rx="3" ry="1.8" fill="#FF8FA3" opacity=".8"/>`
    + `<circle cx="-9" cy="-6" r="8" fill="#FFFFFF"/><circle cx="9" cy="-6" r="8" fill="#FFFFFF"/><circle cx="-7" cy="5" r="9" fill="#FFFFFF"/><circle cx="7" cy="5" r="9" fill="#FFFFFF"/><circle cx="0" cy="14" r="9" fill="#FFFFFF"/><circle cx="0" cy="23" r="6" fill="#FFFFFF"/>`
    + `<path d="M-8 -11 q8 -4 16 0" stroke="#E3E7EE" stroke-width="2" fill="none" stroke-linecap="round"/>`,
  stream: () => ISH(44) + `<ellipse cx="0" cy="12" rx="48" ry="34" fill="#6FC27A"/><ellipse cx="0" cy="9" rx="48" ry="34" fill="#8ED68A"/>`
    + `<path d="M-22 -24 C8 -10 -32 10 8 42" stroke="#3FA6D8" stroke-width="20" fill="none" stroke-linecap="round"/><path d="M-22 -24 C8 -10 -32 10 8 42" stroke="#7FD0F0" stroke-width="13" fill="none" stroke-linecap="round"/>`
    + `<path d="M-14 -14 q4 2 6 0 M-10 12 q4 2 6 0 M2 30 q4 2 6 0" stroke="#FFFFFF" stroke-width="2.4" fill="none" stroke-linecap="round"/>`
    + `<g transform="translate(-6 20) rotate(-30)"><ellipse cx="0" cy="0" rx="7" ry="4" fill="#FF8A5B"/><path d="M6 0 l5 -4 v8 Z" fill="#FF8A5B"/><circle cx="-3" cy="-1" r="1.2" fill="${E}"/></g>`
    + `<path d="M28 -6 v-14 M33 -4 v-18 M38 -6 v-12" stroke="#4FA35E" stroke-width="3" stroke-linecap="round"/><ellipse cx="33" cy="-23" rx="2.6" ry="5" fill="#A86F3A"/><ellipse cx="-34" cy="22" rx="8" ry="5" fill="#B5C2D3"/><ellipse cx="-36" cy="20" rx="3" ry="1.6" fill="#FFFFFF" opacity=".6"/>`,
  citystream: () => ISH(46) + `<rect x="-42" y="-34" width="20" height="40" rx="4" fill="#B79CF0"/><rect x="-20" y="-46" width="22" height="52" rx="4" fill="#5AAEF0"/><rect x="4" y="-28" width="18" height="34" rx="4" fill="#FF9DB0"/><rect x="24" y="-40" width="18" height="46" rx="4" fill="#FFC845"/>`
    + [[-37, -26], [-30, -26], [-37, -16], [-30, -16], [-15, -38], [-7, -38], [-15, -26], [-7, -26], [-15, -14], [-7, -14], [9, -20], [9, -10], [29, -32], [36, -32], [29, -20], [36, -20]].map(([x, y]) => `<rect x="${x - 1.5}" y="${y}" width="5" height="6" rx="1.5" fill="#FFFFFF" opacity=".75"/>`).join('')
    + `<rect x="-48" y="2" width="96" height="10" rx="4" fill="#E3D3B8"/><rect x="-48" y="10" width="96" height="32" rx="12" fill="#3FA6D8"/><rect x="-48" y="10" width="96" height="28" rx="12" fill="#7FD0F0"/>`
    + [-28, -8, 12, 32].map((x, i) => `<ellipse cx="${x}" cy="${26 + (i % 2) * 2}" rx="8" ry="5" fill="#B5C2D3"/><ellipse cx="${x}" cy="${24 + (i % 2) * 2}" rx="8" ry="5" fill="#E3E8EE"/>`).join('')
    + `<path d="M-42 16 q4 -3 8 0 M20 16 q4 -3 8 0" stroke="#FFFFFF" stroke-width="2.2" fill="none" stroke-linecap="round"/>`,
  mtstream: () => ISH(44) + `<ellipse cx="0" cy="26" rx="48" ry="18" fill="#8ED68A"/>`
    + `<path d="M-46 20 L-10 -36 L26 20 Z" fill="#6FC27A"/><path d="M-10 -36 L26 20 L2 20 Z" fill="#4FA35E"/><path d="M-10 -36 L-19 -22 L-12 -24 L-6 -18 L-1 -24 Z" fill="#FFFFFF"/>`
    + `<path d="M4 20 L28 -14 L50 20 Z" fill="#A7E3A0"/><path d="M28 -14 L50 20 L36 20 Z" fill="#8ED68A"/>`
    + `<path d="M-14 16 H-4 Q8 26 -4 32 Q20 38 14 46 H-22 Q-10 38 -18 32 Q-28 24 -14 16 Z" fill="#7FD0F0"/><path d="M-10 26 q4 2 7 0 M-4 38 q4 2 7 0" stroke="#FFFFFF" stroke-width="2.2" fill="none" stroke-linecap="round"/>`
    + `<circle cx="34" cy="-36" r="9" fill="#FFB020"/><circle cx="34" cy="-37" r="9" fill="#FFC845"/>`,
  swimring: () => `<path d="M-48 14 q8 -7 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 V44 H-48 Z" fill="#7FD0F0"/>`
    + `<ellipse cx="0" cy="8" rx="26" ry="16" fill="none" stroke="#E56A3C" stroke-width="17"/><ellipse cx="0" cy="4" rx="26" ry="16" fill="none" stroke="#FF8A5B" stroke-width="17"/>`
    + `<ellipse cx="0" cy="4" rx="26" ry="16" fill="none" stroke="#FFFFFF" stroke-width="17" stroke-dasharray="11 22"/><path d="M-22 -8 Q-8 -16 8 -14" stroke="#FFFFFF" stroke-opacity=".6" stroke-width="3" fill="none" stroke-linecap="round"/>`
    + `<path d="M-48 24 q8 -7 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 V44 Q0 50 -48 44 Z" fill="#5BC0EB" opacity=".9"/><path d="M-40 34 q4 -3 8 0 M14 36 q4 -3 8 0" stroke="#FFFFFF" stroke-width="2.4" fill="none" stroke-linecap="round"/>`
    + `<circle cx="34" cy="-18" r="5" fill="none" stroke="#7FD0F0" stroke-width="2.4"/><circle cx="40" cy="-30" r="3" fill="none" stroke="#7FD0F0" stroke-width="2"/><circle cx="-36" cy="-14" r="4" fill="none" stroke="#7FD0F0" stroke-width="2.2"/>`,
  fountain: () => ISH(42) + `<path d="M0 -12 Q-6 -50 -30 12" stroke="#5BC0EB" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M0 -12 Q6 -50 30 12" stroke="#5BC0EB" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M0 -12 V-50" stroke="#7FD0F0" stroke-width="6" stroke-linecap="round"/>`
    + `<circle cx="0" cy="-54" r="4" fill="#BFE6FA"/><circle cx="-26" cy="-26" r="2.6" fill="#7FD0F0"/><circle cx="27" cy="-24" r="2.6" fill="#7FD0F0"/><circle cx="-36" cy="4" r="2.4" fill="#7FD0F0"/><circle cx="37" cy="2" r="2.4" fill="#7FD0F0"/>`
    + `<rect x="-5" y="-12" width="10" height="34" rx="3" fill="#B5C6DC"/><ellipse cx="0" cy="-12" rx="13" ry="4" fill="#C9D8EA"/>`
    + `<path d="M-42 18 Q0 54 42 18 Z" fill="#8EA6C6"/><path d="M-42 18 Q0 48 42 18 Z" fill="#A9BDD8"/><ellipse cx="0" cy="18" rx="42" ry="9" fill="#C9D8EA"/><ellipse cx="0" cy="18" rx="35" ry="6" fill="#7FD0F0"/>`
    + `<path d="M-14 17 q3 -2 6 0 M8 19 q3 -2 6 0" stroke="#FFFFFF" stroke-width="2" fill="none" stroke-linecap="round"/><rect x="-32" y="28" width="12" height="3" rx="1.5" fill="#FFFFFF" opacity=".4"/>`,
  bottle: () => ISH(26) + `<rect x="-9" y="-44" width="18" height="16" rx="4" fill="#A8DDF7"/><rect x="-12" y="-54" width="24" height="13" rx="4" fill="#2F7FC4"/><rect x="-12" y="-56" width="24" height="12" rx="4" fill="#3F8FD6"/><rect x="-8" y="-54" width="8" height="2.6" rx="1.3" fill="#FFFFFF" opacity=".4"/>`
    + `<rect x="-20" y="-32" width="40" height="76" rx="14" fill="#A8DDF7"/><rect x="2" y="-32" width="18" height="76" rx="12" fill="#8DCFF0"/><rect x="-16" y="-14" width="32" height="54" rx="10" fill="#7FD0F0" opacity=".55"/>`
    + `<rect x="-20" y="-6" width="40" height="22" fill="#5AAEF0"/><path d="M0 -2 q6 7 0 13 q-6 -6 0 -13 Z" fill="#FFFFFF"/>`
    + `<rect x="-14" y="-28" width="5" height="62" rx="2.5" fill="#FFFFFF" opacity=".65"/>`,
  extinguisher: () => ISH(30) + `<path d="M6 -36 Q-30 -40 -28 -10 Q-27 10 -22 18" stroke="#3A3F52" stroke-width="5" fill="none" stroke-linecap="round"/><rect x="-27" y="16" width="10" height="12" rx="3" fill="#3A3F52"/>`
    + `<rect x="-6" y="-40" width="14" height="12" rx="3" fill="#4A4F63"/><path d="M-6 -42 H22 l6 -7" stroke="#4A4F63" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
    + `<rect x="-16" y="-30" width="34" height="72" rx="15" fill="#B5473A"/><rect x="-18" y="-32" width="32" height="72" rx="15" fill="#E8573A"/>`
    + `<circle cx="-2" cy="-14" r="8" fill="#FFFFFF"/><path d="M-2 -14 l4 -4" stroke="#4CC36E" stroke-width="2.4" stroke-linecap="round"/>`
    + `<rect x="-13" y="2" width="22" height="20" rx="5" fill="#FFFFFF"/><path d="M-2 6 q6 6 1 12 q-7 -1 -6 -6 q1 3 3 2 q-2 -4 2 -8 Z" fill="#FF8A3D"/>`
    + `<rect x="-14" y="-26" width="5" height="56" rx="2.5" fill="#FFFFFF" opacity=".35"/>`,
  horse: () => ISH(36) + `<path d="M0 -50 V46" stroke="#FFC845" stroke-width="6" stroke-linecap="round"/><path d="M0 -50 V46" stroke="#FF9DB0" stroke-width="6" stroke-dasharray="5 7"/><circle cx="0" cy="-52" r="6" fill="#FFB020"/>`
    + `<ellipse cx="6" cy="10" rx="26" ry="15" fill="#E2E8F0"/><ellipse cx="6" cy="7" rx="26" ry="15" fill="#FFFFFF"/>`
    + `<rect x="-14" y="14" width="7" height="22" rx="3.5" fill="#FFFFFF"/><rect x="-3" y="16" width="7" height="18" rx="3.5" fill="#F1F4F8" transform="rotate(20 0 16)"/><rect x="14" y="16" width="7" height="20" rx="3.5" fill="#F1F4F8"/><rect x="24" y="14" width="7" height="22" rx="3.5" fill="#FFFFFF" transform="rotate(-18 27 14)"/>`
    + `<rect x="-14" y="32" width="7" height="5" rx="2" fill="#8C6A4A"/><rect x="14" y="32" width="7" height="5" rx="2" fill="#8C6A4A"/>`
    + `<path d="M-14 4 L-24 -20 L-10 -26 L2 -2 Z" fill="#FFFFFF"/><ellipse cx="-24" cy="-24" rx="14" ry="10" fill="#FFFFFF" transform="rotate(-24 -24 -24)"/><ellipse cx="-34" cy="-18" rx="7" ry="6" fill="#FBE3EC"/><path d="M-20 -32 l2 -10 l5 8 Z" fill="#FFFFFF"/>`
    + `<circle cx="-24" cy="-26" r="2.4" fill="${E}"/><circle cx="-23.3" cy="-26.8" r=".8" fill="#FFFFFF"/><ellipse cx="-29" cy="-20" rx="2.6" ry="1.6" fill="#FF8FA3" opacity=".8"/><circle cx="-36" cy="-19" r="1.1" fill="#C98BA0"/>`
    + `<circle cx="-14" cy="-32" r="5" fill="#FF9DB0"/><circle cx="-9" cy="-23" r="5" fill="#B79CF0"/><circle cx="-4" cy="-13" r="5" fill="#FF9DB0"/><circle cx="1" cy="-5" r="4.5" fill="#B79CF0"/>`
    + `<circle cx="32" cy="4" r="6" fill="#B79CF0"/><circle cx="36" cy="12" r="5" fill="#FF9DB0"/><circle cx="35" cy="20" r="4" fill="#B79CF0"/>`
    + `<rect x="-4" y="-10" width="22" height="11" rx="5" fill="#FF8FA3"/><rect x="0" y="-8" width="12" height="2.4" rx="1.2" fill="#FFFFFF" opacity=".5"/><path d="M0 -50 V-9" stroke="#FFC845" stroke-width="6"/><path d="M0 -50 V-9" stroke="#FF9DB0" stroke-width="6" stroke-dasharray="5 7"/>`,
  sapling: () => ISH(44) + `<path d="M-42 40 Q0 6 42 40 Z" fill="#A86F3A"/><path d="M-42 40 Q0 10 42 40 Q0 30 -42 40 Z" fill="#C98B5A"/><ellipse cx="-16" cy="26" rx="8" ry="2.6" fill="#FFFFFF" opacity=".3"/>`
    + `<path d="M-2 26 Q-4 4 0 -16" stroke="#4FA35E" stroke-width="4.5" fill="none" stroke-linecap="round"/>`
    + `<ellipse cx="-12" cy="-10" rx="11" ry="6" fill="#6FC27A" transform="rotate(-25 -12 -10)"/><ellipse cx="11" cy="-20" rx="12" ry="6.5" fill="#8ED68A" transform="rotate(-35 11 -20)"/><ellipse cx="-2" cy="-30" rx="6" ry="10" fill="#8ED68A"/><ellipse cx="-4" cy="-33" rx="2" ry="4" fill="#FFFFFF" opacity=".5"/>`
    + `<g transform="translate(28 10) rotate(18)"><rect x="-2.5" y="-36" width="5" height="30" rx="2.5" fill="#C98B5A"/><rect x="-7" y="-40" width="14" height="6" rx="3" fill="#FFB020"/><path d="M-9 -8 H9 L6 10 Q0 16 -6 10 Z" fill="#B5C2D3"/><path d="M-6 -6 L-4 8" stroke="#FFFFFF" stroke-opacity=".6" stroke-width="2" stroke-linecap="round"/></g>`
    + `<path d="M-30 -36 q3 5 0 8 q-3 -3 0 -8 Z" fill="#7FD0F0"/><path d="M-22 -44 q3 5 0 8 q-3 -3 0 -8 Z" fill="#7FD0F0"/>`,
  clay: () => ISH(44) + `<rect x="-46" y="22" width="92" height="20" rx="8" fill="#D9BE96"/><rect x="-46" y="19" width="92" height="19" rx="8" fill="#EBD6B4"/>`
    + `<circle cx="-24" cy="6" r="14" fill="#F07A92"/><circle cx="-25" cy="4" r="13.5" fill="#FF8FA3"/><ellipse cx="-30" cy="-2" rx="4" ry="2.4" fill="#FFFFFF" opacity=".5"/><ellipse cx="-20" cy="8" rx="3" ry="2" fill="#E66F86"/>`
    + `<circle cx="2" cy="-2" r="16" fill="#3F8FD6"/><circle cx="1" cy="-4" r="15.5" fill="#5AAEF0"/><ellipse cx="-5" cy="-12" rx="5" ry="2.8" fill="#FFFFFF" opacity=".5"/>` + face(1, -2, 0.62)
    + `<circle cx="26" cy="8" r="12" fill="#E2A62A"/><circle cx="25" cy="6" r="11.5" fill="#FFD84D"/><ellipse cx="21" cy="1" rx="3.4" ry="2" fill="#FFFFFF" opacity=".55"/><ellipse cx="29" cy="9" rx="2.6" ry="1.8" fill="#E2A62A"/>`
    + `<path d="M-34 30 Q-16 22 2 30 T38 28" stroke="#6FC27A" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M-30 28 Q-16 22 -2 27" stroke="#FFFFFF" stroke-opacity=".45" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
  mound: () => ISH(46) + `<path d="M-46 40 Q-30 -8 0 -10 Q30 -8 46 40 Z" fill="#C98F2E"/><path d="M-46 40 Q-30 -8 0 -10 Q12 -9 22 -2 Q-6 6 -18 40 Z" fill="#E0AC4A"/>`
    + [[-20, 10], [-8, 22], [10, 8], [20, 26], [-30, 30], [4, 32], [28, 14]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2" fill="#A8741E" opacity=".7"/>`).join('')
    + `<path d="M-30 20 Q-22 0 -6 -4" stroke="#FFFFFF" stroke-opacity=".35" stroke-width="4" fill="none" stroke-linecap="round"/>`
    + `<g transform="translate(-2 -14) rotate(-14)"><rect x="-2.5" y="-34" width="5" height="28" rx="2.5" fill="#FFC845"/><path d="M-8 -8 H8 L6 8 Q0 13 -6 8 Z" fill="#E8573A"/></g>`
    + `<path d="M28 18 L46 18 L43 42 L31 42 Z" fill="#5AAEF0"/><path d="M28 18 L37 18 L35 42 L31 42 Z" fill="#7FC3F5"/><path d="M28 19 Q37 4 46 19" stroke="#3F8FD6" stroke-width="2.4" fill="none"/><ellipse cx="37" cy="18" rx="9" ry="2.6" fill="#3F8FD6"/>`,
};

/* ---- 2~5단원 새 그림 ---- */
Object.assign(ICON, {
  // 달력 한 장: 큰 숫자 + 계절 스티커
  month: (m) => {
    const head = { 1: '#7FB6F0', 2: '#FF9DB0', 3: '#8ED68A', 5: '#FFB020', 7: '#5BC0EB', 8: '#FF8A5B', 9: '#E0A04A' }[m] || '#8ED68A';
    const sticker = {
      1: `<circle cx="28" cy="22" r="11" fill="#FFFFFF"/><circle cx="28" cy="10" r="7.5" fill="#FFFFFF"/><circle cx="25.5" cy="9" r="1.2" fill="${E}"/><circle cx="30.5" cy="9" r="1.2" fill="${E}"/><path d="M27 12 l4 1 l-4 1 Z" fill="#FF8A3D"/><circle cx="28" cy="20" r="1.4" fill="#5AAEF0"/><circle cx="28" cy="26" r="1.4" fill="#5AAEF0"/>`,
      2: `<path d="M28 30 c-14 -10 -14 -24 -4 -24 c3 0 4 2 4 4 c0 -2 1 -4 4 -4 c10 0 10 14 -4 24 Z" fill="#FF8FA3"/><ellipse cx="22" cy="12" rx="3" ry="2" fill="#FFFFFF" opacity=".6"/>`,
      3: [0, 72, 144, 216, 288].map((a) => `<ellipse cx="28" cy="10" rx="5" ry="7" fill="#FFB3C6" transform="rotate(${a} 28 18)"/>`).join('') + `<circle cx="28" cy="18" r="4.5" fill="#FFD84D"/>`,
      5: `<ellipse cx="24" cy="12" rx="9" ry="11" fill="#FF8FA3"/><ellipse cx="34" cy="16" rx="8" ry="10" fill="#7FC3F5"/><ellipse cx="21" cy="8" rx="2.4" ry="3.4" fill="#FFFFFF" opacity=".6"/><path d="M24 23 q2 6 4 12 M34 26 q-2 5 -4 9" stroke="#8C9BB0" stroke-width="1.6" fill="none"/>`,
      7: `<circle cx="28" cy="18" r="9" fill="#FFC845"/>` + [0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<rect x="27" y="3" width="2.6" height="5" rx="1.3" fill="#FFB020" transform="rotate(${a} 28.3 18)"/>`).join('') + face(28, 18, 0.45),
      8: `<path d="M14 18 a14 14 0 0 0 28 0 Z" fill="#4FA35E"/><path d="M16.5 18 a11.5 11.5 0 0 0 23 0 Z" fill="#FF6B6B"/><circle cx="23" cy="22" r="1.3" fill="${E}"/><circle cx="29" cy="25" r="1.3" fill="${E}"/><circle cx="34" cy="21" r="1.3" fill="${E}"/>`,
      9: `<path d="M28 6 C40 10 42 26 28 32 C16 26 16 12 28 6 Z" fill="#FF8A3D"/><path d="M28 9 V31" stroke="#C2571F" stroke-width="1.6"/><path d="M28 16 l6 -4 M28 22 l-6 -4" stroke="#C2571F" stroke-width="1.4"/>`,
    }[m] || '';
    return ISH(40) + `<rect x="-40" y="-34" width="80" height="80" rx="13" fill="#CFE0EA"/><rect x="-40" y="-38" width="80" height="80" rx="13" fill="#FFFFFF"/>`
      + `<rect x="-40" y="-38" width="80" height="22" rx="13" fill="${head}"/><rect x="-40" y="-26" width="80" height="10" fill="${head}"/>${hl(-32, -35, 34, 4, 0.45)}`
      + `<rect x="-24" y="-46" width="6" height="15" rx="3" fill="#8C9BB0"/><rect x="18" y="-46" width="6" height="15" rx="3" fill="#8C9BB0"/>`
      + `<text x="${m >= 10 ? -8 : -10}" y="30" text-anchor="middle" font-size="46" fill="#2B3560" class="h">${m}</text><text x="-10" y="42" text-anchor="middle" font-size="0" class="h"> </text>`
      + `<text x="14" y="30" text-anchor="middle" font-size="18" fill="#6F7F99" class="h">월</text>`
      + `<g transform="translate(-4 -40) scale(.8)">${sticker}</g>`;
  },
  // 메달: 1 금, 2 은, 'gold' 별 금메달
  medal: (n) => {
    const silver = n === 2, c = silver ? '#C9D3DE' : '#FFC845', sh = silver ? '#9DAABB' : '#E2A62A';
    const mark = n === 'gold' ? `<path d="M0 -6 l5 10 l11 1.5 l-8 7.5 l2 11 l-10 -5.5 l-10 5.5 l2 -11 l-8 -7.5 l11 -1.5 Z" fill="#FFFFFF" opacity=".9" transform="translate(0 6) scale(.9)"/>`
      : `<text x="0" y="24" text-anchor="middle" font-size="30" fill="${silver ? '#6F7F99' : '#B87A0A'}" class="h">${n}</text>`;
    return ISH(28) + `<path d="M-22 -48 L-6 -10 L6 -10 L-6 -48 Z" fill="#3F8FD6"/><path d="M22 -48 L6 -10 L-6 -10 L6 -48 Z" fill="#E8573A"/><path d="M-18 -48 L-10 -30" stroke="#FFFFFF" stroke-opacity=".4" stroke-width="3"/>`
      + `<circle cx="0" cy="16" r="28" fill="${sh}"/><circle cx="0" cy="13" r="28" fill="${c}"/><circle cx="0" cy="13" r="21" fill="none" stroke="#FFFFFF" stroke-opacity=".55" stroke-width="2.4"/>`
      + mark + `<ellipse cx="-11" cy="-1" rx="7" ry="4" fill="#FFFFFF" opacity=".55"/>` + tw(26, -8, 0.6);
  },
  // 책가방 (n: 이름표 숫자)
  bag: (n = 1) => ISH(34) + `<path d="M-16 -34 q16 -20 32 0" stroke="#E2A62A" stroke-width="6" fill="none" stroke-linecap="round"/>`
    + `<rect x="-34" y="-30" width="68" height="74" rx="20" fill="#E2A62A"/><rect x="-34" y="-33" width="66" height="74" rx="20" fill="#FFC845"/>`
    + `<rect x="-34" y="-33" width="66" height="30" rx="16" fill="#FF8A5B"/><rect x="-34" y="-12" width="66" height="9" fill="#FF8A5B"/><rect x="-8" y="-8" width="16" height="10" rx="3" fill="#FFFFFF"/>`
    + `<rect x="-22" y="10" width="44" height="24" rx="8" fill="#FFFFFF"/><text x="0" y="30" text-anchor="middle" font-size="20" fill="#E56A3C" class="h">${n}학년</text>${hl(-28, -28, 24, 5, 0.5)}`,
  // 2층 집
  house2: () => ISH(42) + `<rect x="-34" y="-14" width="68" height="58" rx="6" fill="#F2C7B0"/><rect x="-34" y="-16" width="66" height="58" rx="6" fill="#FFE3D0"/>`
    + `<path d="M-44 -12 L0 -48 L44 -12 Z" fill="#E56A3C"/><path d="M-40 -14 L0 -46 L10 -38 L-30 -14 Z" fill="#FF8A5B"/>`
    + `<rect x="-36" y="12" width="70" height="5" fill="#F2C7B0"/>`
    + [[-22, -6], [8, -6]].map(([x, y]) => `<rect x="${x}" y="${y}" width="15" height="13" rx="3" fill="#7FD0F0"/><rect x="${x + 2}" y="${y + 2}" width="5" height="4" rx="1" fill="#FFFFFF" opacity=".7"/>`).join('')
    + `<rect x="-24" y="22" width="15" height="13" rx="3" fill="#7FD0F0"/><rect x="6" y="20" width="16" height="24" rx="4" fill="#A86F3A"/><circle cx="18" cy="33" r="1.6" fill="#FFD84D"/>`
    + `<circle cx="26" cy="-30" r="9" fill="#FFFFFF"/><text x="26" y="-24" text-anchor="middle" font-size="15" fill="#E56A3C" class="h">2</text>`,
  // 도형 (3·4·5·6·8각형) + 귀여운 얼굴
  shape: (n) => {
    const col = { 3: ['#5AAEF0', '#3F8FD6'], 4: ['#FFC845', '#E2A62A'], 5: ['#FF8FA3', '#E66F86'], 6: ['#FFB020', '#DE9206'], 8: ['#8ED68A', '#4FA35E'] }[n];
    const R = n === 3 ? 48 : n === 4 ? 44 : 44, rot = n === 4 ? Math.PI / 4 : n === 8 ? Math.PI / 8 : 0;
    const dy = n === 3 ? 8 : 0;
    let g = ISH(36) + `<polygon points="${poly(n, R, dy + 4, rot)}" fill="${col[1]}" stroke="${col[1]}" stroke-width="8" stroke-linejoin="round"/><polygon points="${poly(n, R, dy, rot)}" fill="${col[0]}" stroke="${col[0]}" stroke-width="8" stroke-linejoin="round"/>`;
    if (n === 6) g += [[-14, -10], [14, -10], [0, 14]].map(([x, y]) => `<polygon points="${poly(6, 9, 0)}" transform="translate(${x} ${y})" fill="#FFE58A"/>`).join('') + `<ellipse cx="0" cy="-30" rx="10" ry="3" fill="#FFFFFF" opacity=".5"/>`;
    else g += face(0, dy + 6, 1.4) + `<ellipse cx="-14" cy="${dy - 16}" rx="10" ry="4" fill="#FFFFFF" opacity=".5"/>`;
    return g;
  },
  uncle: () => ISH(36) + `<path d="M-34 44 Q-34 6 0 6 Q34 6 34 44 Z" fill="#3F8FD6"/><path d="M0 6 Q34 6 34 44 H14 Z" fill="#2F7FC4"/><path d="M-8 6 L0 20 L8 6 Z" fill="#FFFFFF"/>`
    + `<circle cx="0" cy="-18" r="22" fill="#F2C2A0"/><circle cx="-1" cy="-19" r="21.5" fill="#FFD7B8"/><path d="M-22 -24 Q-20 -46 0 -44 Q20 -46 22 -24 Q14 -34 0 -32 Q-12 -34 -22 -24 Z" fill="#4A3A2E"/>`
    + `<circle cx="-8" cy="-18" r="6.5" fill="none" stroke="#4A4F63" stroke-width="2.2"/><circle cx="8" cy="-18" r="6.5" fill="none" stroke="#4A4F63" stroke-width="2.2"/><path d="M-1.5 -18 h3" stroke="#4A4F63" stroke-width="2.2"/>`
    + `<circle cx="-8" cy="-18" r="2.4" fill="${E}"/><circle cx="8" cy="-18" r="2.4" fill="${E}"/><path d="M-6 -6 Q0 -1 6 -6" stroke="${E}" stroke-width="2" fill="none" stroke-linecap="round"/><ellipse cx="-14" cy="-10" rx="3" ry="1.8" fill="#FF8FA3" opacity=".8"/><ellipse cx="14" cy="-10" rx="3" ry="1.8" fill="#FF8FA3" opacity=".8"/>`,
  seasons: () => ISH(40) + `<circle cx="0" cy="3" r="44" fill="#D5E3EE"/>`
    + `<path d="M0 0 V-44 A44 44 0 0 0 -44 0 Z" fill="#FFD3E0"/><path d="M0 0 H44 A44 44 0 0 0 0 -44 Z" fill="#C9F0C2"/><path d="M0 0 V44 A44 44 0 0 0 44 0 Z" fill="#FFD9A8"/><path d="M0 0 H-44 A44 44 0 0 0 0 44 Z" fill="#D6ECFF"/>`
    + [0, 72, 144, 216, 288].map((a) => `<ellipse cx="-20" cy="-28" rx="4" ry="6" fill="#FF8FA3" transform="rotate(${a} -20 -20)"/>`).join('') + `<circle cx="-20" cy="-20" r="3.4" fill="#FFD84D"/>`
    + `<circle cx="21" cy="-20" r="9" fill="#FFC845"/>` + [0, 60, 120, 180, 240, 300].map((a) => `<rect x="20" y="-35" width="2.4" height="5" rx="1.2" fill="#FFB020" transform="rotate(${a} 21 -20)"/>`).join('')
    + `<path d="M21 8 C33 12 34 28 21 34 C10 28 10 14 21 8 Z" fill="#FF8A3D"/><path d="M21 11 V33" stroke="#C2571F" stroke-width="1.5"/>`
    + `<g stroke="#5AAEF0" stroke-width="2.6" stroke-linecap="round"><path d="M-21 10 V32 M-31 15 L-11 27 M-31 27 L-11 15"/></g>`
    + `<path d="M0 -44 V44 M-44 0 H44" stroke="#FFFFFF" stroke-width="3"/><circle cx="0" cy="0" r="44" fill="none" stroke="#FFFFFF" stroke-width="3"/>`,
  cross4: () => `<rect x="-46" y="-42" width="92" height="88" rx="16" fill="#8ED68A"/><rect x="-46" y="-46" width="92" height="88" rx="16" fill="#A7E3A0"/>`
    + `<rect x="-14" y="-46" width="28" height="88" fill="#8C9BB0"/><rect x="-46" y="-16" width="92" height="28" fill="#8C9BB0"/>`
    + `<path d="M0 -44 V-20 M0 16 V40 M-44 -2 H-18 M18 -2 H44" stroke="#FFFFFF" stroke-width="2.4" stroke-dasharray="5 5"/>`
    + [-10, -4, 2, 8].map((x) => `<rect x="${x}" y="-23" width="3.4" height="6" fill="#FFFFFF"/><rect x="${x}" y="13" width="3.4" height="6" fill="#FFFFFF"/>`).join('')
    + `<g transform="translate(-30 -30)"><rect x="-4" y="-2" width="8" height="18" rx="3" fill="#4A4F63"/><circle cx="0" cy="2" r="2.6" fill="#E8573A"/><circle cx="0" cy="10" r="2.6" fill="#4CC36E"/></g>`
    + `<rect x="18" y="-38" width="20" height="14" rx="5" fill="#FF8A5B"/><circle cx="23" cy="-23" r="3" fill="#4A4F63"/><circle cx="33" cy="-23" r="3" fill="#4A4F63"/>`,
  palette: () => ISH(40) + `<path d="M-6 -40 C28 -42 48 -18 44 6 C40 30 16 22 14 34 C12 46 -10 46 -26 36 C-48 22 -46 -36 -6 -40 Z" fill="#E3C9A3"/><path d="M-6 -42 C28 -44 48 -20 44 4 C40 28 16 20 14 32 C12 44 -10 44 -26 34 C-48 20 -46 -38 -6 -42 Z" fill="#F7E2C2"/>`
    + `<ellipse cx="0" cy="22" rx="8" ry="6" fill="#E3C9A3"/>` + [['#E8573A', -24, -12], ['#FFC845', -12, -28], ['#4CC36E', 10, -28], ['#5AAEF0', 26, -12], ['#B79CF0', 28, 8]].map(([c, x, y]) => `<circle cx="${x}" cy="${y + 2}" r="9" fill="${c}" opacity=".6"/><circle cx="${x}" cy="${y}" r="9" fill="${c}"/><circle cx="${x - 3}" cy="${y - 3}" r="2.6" fill="#FFFFFF" opacity=".6"/>`).join('')
    + `<g transform="translate(-28 26) rotate(-40)"><rect x="-3" y="-30" width="6" height="34" rx="3" fill="#C98B5A"/><path d="M-4 4 H4 L3 14 Q0 18 -3 14 Z" fill="#E8573A"/></g>`,
  dice: () => ISH(36) + `<path d="M-30 -20 L0 -38 L32 -20 L0 -2 Z" fill="#FFFFFF"/><path d="M-30 -20 L0 -2 V36 L-30 18 Z" fill="#EEF2F6"/><path d="M32 -20 L0 -2 V36 L32 18 Z" fill="#D9E1EA"/>`
    + `<ellipse cx="1" cy="-20" rx="6" ry="3.4" fill="#E8573A"/>` + [[-22, -4], [-8, 4], [-22, 16], [-8, 24]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="3" ry="3.6" fill="#3F8FD6"/>`).join('')
    + [[10, 4], [24, -4], [10, 16], [24, 8], [10, 28], [24, 20]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="3" ry="3.6" fill="#3F8FD6"/>`).join('')
    + `<path d="M-30 -20 L0 -38 L32 -20" stroke="#FFFFFF" stroke-width="2" fill="none" opacity=".8"/>`,
  turkey: () => ISH(32) + [-60, -30, 0, 30, 60].map((a, i) => `<ellipse cx="0" cy="-22" rx="12" ry="28" fill="${['#E8573A', '#FFB020', '#4CC36E', '#FFB020', '#E8573A'][i]}" transform="rotate(${a} 0 10)"/>`).join('')
    + `<ellipse cx="0" cy="18" rx="26" ry="24" fill="#A86F3A"/><ellipse cx="0" cy="16" rx="25" ry="23" fill="#C98B5A"/><ellipse cx="-9" cy="6" rx="7" ry="4" fill="#FFFFFF" opacity=".3"/>`
    + `<circle cx="0" cy="-6" r="14" fill="#5AAEF0"/><circle cx="-1" cy="-7" r="13.5" fill="#7FC3F5"/>` + face(0, -8, 0.7)
    + `<path d="M-3 -1 l3 5 l3 -5 Z" fill="#FFB020"/><path d="M2 1 q3 6 -1 10" stroke="#E8573A" stroke-width="4" fill="none" stroke-linecap="round"/>`
    + `<path d="M-8 40 v6 M8 40 v6" stroke="#FFB020" stroke-width="3" stroke-linecap="round"/>`,
  dipper: () => `<rect x="-48" y="-44" width="96" height="88" rx="18" fill="#2E3A6E"/><rect x="-48" y="-46" width="96" height="88" rx="18" fill="#3A4889"/>`
    + `<path d="M-36 14 L-20 20 L-6 14 L6 4 L10 -18 L34 -24 L36 -2 L10 -18" stroke="#FFE58A" stroke-opacity=".55" stroke-width="2" fill="none" stroke-dasharray="3 4"/>`
    + [[-36, 14], [-20, 20], [-6, 14], [6, 4], [10, -18], [34, -24], [36, -2]].map(([x, y], i) => sparkle(x, y, i === 3 ? 0.9 : 0.75, '#FFD84D', i * 0.2)).join('')
    + tw(-30, -28, 0.35) + tw(22, 28, 0.3, '#FFFFFF', 0.6),
  feet8: () => ISH(40) + [[-1, -18], [1, 18]].map(([d, x]) => `<g transform="translate(${x} 4) rotate(${d * 28})"><ellipse cx="0" cy="8" rx="11" ry="20" fill="#F2B48C"/><ellipse cx="0" cy="6" rx="11" ry="20" fill="#FFD3B0"/>`
    + [[-8, -18, 3.4], [-2, -21, 3.8], [4, -20, 3.4], [9, -16, 3]].map(([fx, fy, fr]) => `<circle cx="${d < 0 ? -fx : fx}" cy="${fy}" r="${fr}" fill="#FFD3B0"/>`).join('') + `<ellipse cx="-3" cy="-2" rx="3" ry="6" fill="#FFFFFF" opacity=".45"/></g>`).join('')
    ,
  times: () => ISH(40) + `<rect x="-44" y="-34" width="88" height="76" rx="14" fill="#3F8FD6"/><rect x="-44" y="-38" width="88" height="76" rx="14" fill="#5AAEF0"/><rect x="-36" y="-30" width="72" height="60" rx="10" fill="#FFFFFF"/>`
    + `<text x="0" y="-6" text-anchor="middle" font-size="20" fill="#2B3560" class="h">9 × 9</text><text x="0" y="20" text-anchor="middle" font-size="22" fill="#E56A3C" class="h">= 81</text>`
    + note(30, -38, 0.7, '#FFB020') + note(-34, -40, 0.6, '#FF8FA3'),
  fox: () => ISH(40) + Array.from({ length: 9 }, (_, i) => { const a = -70 + i * 17.5; return `<ellipse cx="0" cy="-26" rx="7" ry="22" fill="${i % 2 ? '#FF9F43' : '#FFB020'}" transform="rotate(${a} 0 14)"/><ellipse cx="0" cy="-44" rx="4" ry="6" fill="#FFFFFF" transform="rotate(${a} 0 14)"/>`; }).join('')
    + `<path d="M-24 4 L-22 -22 L-8 -8 Z" fill="#FF8A3D"/><path d="M24 4 L22 -22 L8 -8 Z" fill="#FF8A3D"/><path d="M-20 -2 L-19 -15 L-12 -7 Z" fill="#FFD3B0"/><path d="M20 -2 L19 -15 L12 -7 Z" fill="#FFD3B0"/>`
    + `<path d="M-26 0 Q-26 -12 0 -12 Q26 -12 26 0 Q26 22 0 34 Q-26 22 -26 0 Z" fill="#FF8A3D"/><path d="M-14 14 Q0 8 14 14 Q10 30 0 34 Q-10 30 -14 14 Z" fill="#FFFFFF"/>`
    + face(0, 6, 0.9) + `<circle cx="0" cy="22" r="2.6" fill="${E}"/>`,
  coin: () => ISH(34) + `<circle cx="0" cy="6" r="40" fill="#A8622E"/><circle cx="0" cy="2" r="40" fill="#D9874A"/><circle cx="0" cy="2" r="32" fill="none" stroke="#F2B07A" stroke-width="3"/>`
    + `<text x="0" y="16" text-anchor="middle" font-size="38" fill="#FFFFFF" class="h">10</text><ellipse cx="-16" cy="-20" rx="10" ry="5" fill="#FFFFFF" opacity=".45"/>` + tw(30, -30, 0.6),
  aid: () => ISH(40) + `<rect x="-14" y="-44" width="28" height="14" rx="6" fill="none" stroke="#B5C2D3" stroke-width="5"/><rect x="-44" y="-30" width="88" height="70" rx="14" fill="#D9E1EA"/><rect x="-44" y="-34" width="88" height="70" rx="14" fill="#FFFFFF"/>`
    + `<path d="M-8 -22 H8 V-6 H24 V10 H8 V26 H-8 V10 H-24 V-6 H-8 Z" fill="#E8573A"/><path d="M-8 -22 H8 V-14 H-8 Z" fill="#FFFFFF" opacity=".3"/>${hl(-38, -30, 30, 4, 0.6)}`,
  turtle: () => ISH(42) + `<circle cx="30" cy="-30" r="12" fill="#FF8A5B"/><circle cx="29" cy="-31" r="11.5" fill="#FFB020"/>`
    + `<path d="M-40 -26 q6 -8 14 -2 q6 -8 12 0" stroke="#FFFFFF" stroke-width="6" fill="none" stroke-linecap="round"/>`
    + `<ellipse cx="-30" cy="22" rx="9" ry="7" fill="#8ED68A"/><ellipse cx="34" cy="26" rx="10" ry="5" fill="#8ED68A"/><ellipse cx="-14" cy="34" rx="7" ry="4" fill="#8ED68A"/><ellipse cx="12" cy="34" rx="7" ry="4" fill="#8ED68A"/>`
    + `<path d="M-30 28 Q-30 -10 2 -10 Q32 -10 32 28 Z" fill="#4FA35E"/><path d="M-30 26 Q-30 -8 2 -8 Q30 -8 30 26 Z" fill="#6FC27A"/>`
    + `<path d="M-14 -4 L2 6 L18 -4 M2 6 V24 M-22 14 L2 6 L26 14" stroke="#4FA35E" stroke-width="2.4" fill="none"/>` + `<circle cx="-36" cy="16" r="10" fill="#8ED68A"/>` + face(-37, 15, 0.6) + `<ellipse cx="-6" cy="0" rx="8" ry="3" fill="#FFFFFF" opacity=".4"/>`,
  doll: () => ISH(30) + `<path d="M-26 44 Q-26 2 0 2 Q26 2 26 44 Z" fill="#FF8FA3"/><path d="M-26 44 Q-26 2 0 2 Q26 2 26 44" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-dasharray="3 4"/><circle cx="-6" cy="24" r="3" fill="#FFFFFF"/><circle cx="8" cy="30" r="3" fill="#FFFFFF"/>`
    + `<path d="M-26 -16 Q-36 20 -28 26 M26 -16 Q36 20 28 26" stroke="#E2A62A" stroke-width="10" fill="none" stroke-linecap="round"/>`
    + `<circle cx="0" cy="-16" r="22" fill="#FFD7B8"/><path d="M-22 -16 Q-22 -40 0 -40 Q22 -40 22 -16 Q12 -28 0 -26 Q-12 -28 -22 -16 Z" fill="#FFC845"/>`
    + face(0, -14, 1.1) + `<circle cx="16" cy="-34" r="6" fill="#E8573A"/><circle cx="24" cy="-30" r="5" fill="#E8573A"/>`,
  giant: () => ISH(44) + `<rect x="-42" y="22" width="22" height="20" rx="3" fill="#FFE3D0"/><path d="M-46 24 L-31 12 L-16 24 Z" fill="#E56A3C"/><rect x="-35" y="30" width="7" height="12" rx="2" fill="#A86F3A"/>`
    + `<rect x="2" y="10" width="11" height="34" rx="5" fill="#3F8FD6"/><rect x="18" y="10" width="11" height="34" rx="5" fill="#3F8FD6"/><rect x="-2" y="-22" width="36" height="38" rx="12" fill="#4CC36E"/><rect x="-2" y="-22" width="12" height="38" rx="6" fill="#6FD68A"/>`
    + `<rect x="-12" y="-20" width="10" height="28" rx="5" fill="#FFD7B8" transform="rotate(20 -7 -20)"/><circle cx="16" cy="-34" r="15" fill="#FFD7B8"/>` + face(16, -33, 0.8)
    + `<path d="M3 -40 Q16 -54 29 -40" stroke="#4A3A2E" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  mermaid: () => `<path d="M-48 18 q8 -7 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 V46 H-48 Z" fill="#7FD0F0"/>`
    + `<path d="M-4 0 Q-18 20 -4 36 Q8 44 22 34 L30 42 L34 26 L20 24 Q8 30 4 18 Q8 6 4 0 Z" fill="#2FA582"/><path d="M-4 0 Q-14 18 -2 32 Q6 38 18 30 L22 26 Q8 30 4 18 Q8 6 4 0 Z" fill="#4CC3A0"/>`
    + [[-6, 12], [0, 22], [8, 28]].map(([x, y]) => `<path d="M${x - 4} ${y} q4 4 8 0" stroke="#FFFFFF" stroke-opacity=".5" stroke-width="2" fill="none"/>`).join('')
    + `<rect x="-14" y="-22" width="22" height="24" rx="10" fill="#FFD7B8"/><path d="M-14 -12 h22" stroke="#FF8FA3" stroke-width="6"/>`
    + `<circle cx="-2" cy="-34" r="14" fill="#FFD7B8"/><path d="M-16 -34 Q-18 -54 0 -50 Q16 -48 14 -30 Q18 -10 8 0 Q14 -24 6 -40 Q-10 -46 -16 -34 Z" fill="#E8573A"/>` + face(-3, -32, 0.7)
    + `<path d="M-44 28 q4 -3 8 0 M24 38 q4 -3 8 0" stroke="#FFFFFF" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
  doorin: () => ISH(40) + `<rect x="-30" y="-40" width="60" height="84" rx="8" fill="#B5743F"/><rect x="-24" y="-34" width="48" height="76" rx="6" fill="#FFE3B0"/>`
    + `<rect x="-24" y="-34" width="30" height="76" rx="4" fill="#C98B5A"/><circle cx="1" cy="6" r="3" fill="#FFD84D"/><rect x="-20" y="-28" width="4" height="60" rx="2" fill="#FFFFFF" opacity=".25"/>`
    + `<path d="M-48 4 H-14" stroke="#4CC36E" stroke-width="9" stroke-linecap="round"/><path d="M-24 -8 L-10 4 L-24 16" stroke="#4CC36E" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  exit: () => ISH(40) + `<rect x="-44" y="-30" width="88" height="62" rx="12" fill="#2F8F55"/><rect x="-44" y="-34" width="88" height="62" rx="12" fill="#4CC36E"/>`
    + `<rect x="10" y="-26" width="26" height="46" rx="4" fill="#FFFFFF"/><rect x="14" y="-22" width="18" height="38" rx="2" fill="#2F8F55" opacity=".25"/>`
    + `<circle cx="-14" cy="-18" r="6" fill="#FFFFFF"/><path d="M-16 -10 L-20 6 L-30 14 M-20 6 L-10 14 L-8 22 M-17 -6 L-6 -2 M-17 -6 L-28 -4" stroke="#FFFFFF" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
    + `<path d="M-2 -2 H8 M3 -7 L8 -2 L3 3" stroke="#FFFFFF" stroke-width="3" fill="none" stroke-linecap="round"/>${hl(-38, -31, 30, 4, 0.4)}`,
  family: () => ISH(46) + [[-28, '#FFD7B8', '#4A3A2E', 1], [0, '#FFD7B8', '#4A3A2E', 0.8], [28, '#FFD7B8', '#7A5A3E', 1]].map(([x, sk, hair, s]) => `<circle cx="${x}" cy="${-16 + (1 - s) * 20}" r="${14 * s}" fill="${sk}"/><path d="M${x - 14 * s} ${-18 + (1 - s) * 20} Q${x} ${-36 * s + (1 - s) * 20} ${x + 14 * s} ${-18 + (1 - s) * 20}" fill="${hair}"/>` + face(x, -14 + (1 - s) * 20, 0.62 * s)).join('')
    + `<rect x="-46" y="8" width="92" height="12" rx="6" fill="#C98B5A"/><rect x="-46" y="6" width="92" height="9" rx="4.5" fill="#E3A874"/><rect x="-38" y="20" width="6" height="22" rx="3" fill="#A86F3A"/><rect x="32" y="20" width="6" height="22" rx="3" fill="#A86F3A"/>`
    + [-24, 0, 24].map((x) => `<path d="M${x - 9} -2 Q${x} 12 ${x + 9} -2 Z" fill="#FFFFFF"/><ellipse cx="${x}" cy="-3" rx="8" ry="3" fill="#F7F3EA"/>`).join(''),
  dart: () => ISH(38) + [[44, '#E8573A'], [34, '#FFFFFF'], [24, '#E8573A'], [14, '#FFFFFF'], [6, '#FFC845']].map(([rr, c]) => `<circle cx="0" cy="0" r="${rr}" fill="${c}"/>`).join('') + `<circle cx="0" cy="0" r="44" fill="none" stroke="#B5473A" stroke-width="3"/>`
    + `<g transform="rotate(-40)"><rect x="-2" y="-62" width="4" height="60" rx="2" fill="#4A4F63"/><path d="M0 -64 l-9 -12 h18 Z" fill="#4CC36E"/></g><ellipse cx="-18" cy="-26" rx="10" ry="5" fill="#FFFFFF" opacity=".4"/>`,
  spot: () => ISH(40) + `<path d="M-20 -48 L20 -48 L44 40 L-44 40 Z" fill="#FFF3B0" opacity=".7"/>` + sparkle(0, 6, 2.2, '#FFC845') + face(0, 8, 0.7)
    + [[-34, -30], [34, -30], [-40, 2], [40, 2]].map(([x, y]) => `<g transform="translate(${x} ${y})"><path d="M-12 0 Q0 -10 12 0 Q0 10 -12 0 Z" fill="#FFFFFF" stroke="#C9D3DE" stroke-width="1.6"/><circle cx="${x < 0 ? 2 : -2}" cy="0" r="4.6" fill="#6B4A2E"/><circle cx="${x < 0 ? 2 : -2}" cy="0" r="2.2" fill="${E}"/></g>`).join(''),
  face: () => ISH(34) + `<ellipse cx="-40" cy="0" rx="8" ry="12" fill="#FFC9A6"/><ellipse cx="40" cy="0" rx="8" ry="12" fill="#FFC9A6"/>`
    + `<circle cx="0" cy="2" r="40" fill="#F2C2A0"/><circle cx="-1" cy="0" r="39" fill="#FFD7B8"/><path d="M-38 -6 Q-36 -42 0 -42 Q36 -42 38 -6 Q26 -26 0 -28 Q-26 -26 -38 -6 Z" fill="#4A3A2E"/>`
    + `<ellipse cx="-14" cy="-2" rx="6" ry="7" fill="#FFFFFF"/><circle cx="-13" cy="-1" r="4" fill="${E}"/><circle cx="-11.5" cy="-3" r="1.4" fill="#FFFFFF"/><ellipse cx="14" cy="-2" rx="6" ry="7" fill="#FFFFFF"/><circle cx="15" cy="-1" r="4" fill="${E}"/><circle cx="16.5" cy="-3" r="1.4" fill="#FFFFFF"/>`
    + `<path d="M0 4 q-4 8 0 10" stroke="#E89A78" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M-10 22 Q0 32 10 22 Z" fill="#8A2F3A"/><ellipse cx="-24" cy="12" rx="5" ry="3" fill="#FF8FA3" opacity=".8"/><ellipse cx="24" cy="12" rx="5" ry="3" fill="#FF8FA3" opacity=".8"/>`,
  clinic: () => ISH(44) + `<rect x="-44" y="-22" width="88" height="66" rx="8" fill="#D9E1EA"/><rect x="-44" y="-24" width="88" height="66" rx="8" fill="#FFFFFF"/><path d="M-48 -20 L0 -46 L48 -20 Z" fill="#5AAEF0"/>`
    + `<rect x="-10" y="-38" width="20" height="16" rx="4" fill="#FFFFFF"/><path d="M-2 -36 h4 v4 h4 v4 h-4 v4 h-4 v-4 h-4 v-4 h4 Z" fill="#E8573A"/>`
    + `<path d="M-34 6 C-34 -12 -10 -12 -10 4 C-10 14 -20 14 -20 24 C-20 32 -28 32 -30 26" stroke="#FFB79A" stroke-width="7" fill="none" stroke-linecap="round"/>`
    + `<rect x="8" y="2" width="30" height="40" rx="4" fill="#7FD0F0"/><rect x="10" y="4" width="8" height="10" rx="2" fill="#FFFFFF" opacity=".6"/><rect x="20" y="18" width="12" height="24" rx="3" fill="#5AAEF0"/>`,
  earache: () => ISH(30) + `<path d="M-6 44 C-34 40 -38 6 -34 -18 C-30 -44 30 -50 32 -10 C34 16 8 16 6 32 C4 46 -2 48 -6 44 Z" fill="#F2B48C"/><path d="M-6 42 C-32 38 -36 6 -32 -18 C-28 -42 28 -48 30 -10 C32 14 8 14 6 30 C4 44 -2 46 -6 42 Z" fill="#FFC9A6"/>`
    + `<path d="M-14 12 C-18 -18 14 -26 14 -4" stroke="#E89A78" stroke-width="7" fill="none" stroke-linecap="round"/>`
    + `<rect x="-22" y="-26" width="44" height="14" rx="5" fill="#FFF3D6" transform="rotate(-25 0 -19)"/><circle cx="-4" cy="-17" r="1.6" fill="#E3C9A3"/><circle cx="4" cy="-21" r="1.6" fill="#E3C9A3"/>`
    + `<path d="M36 -26 q6 8 0 12 q-6 -4 0 -12 Z" fill="#7FD0F0"/><path d="M40 -6 l6 -2 M40 2 l7 2" stroke="#E8573A" stroke-width="3" stroke-linecap="round"/>`,
  clap: () => ISH(30) + `<g transform="rotate(-18)"><rect x="-26" y="-34" width="22" height="58" rx="11" fill="#FFD3B0"/><rect x="-30" y="-8" width="10" height="22" rx="5" fill="#FFD3B0" transform="rotate(-30 -25 -8)"/></g>`
    + `<g transform="rotate(18)"><rect x="4" y="-34" width="22" height="58" rx="11" fill="#F2B48C"/><rect x="4" y="-34" width="22" height="58" rx="11" fill="#FFC9A6"/><rect x="20" y="-8" width="10" height="22" rx="5" fill="#FFC9A6" transform="rotate(30 25 -8)"/></g>`
    + `<path d="M0 -44 V-56 M-16 -40 L-24 -50 M16 -40 L24 -50" stroke="#FFB020" stroke-width="4" stroke-linecap="round"/>` + tw(-34, -30, 0.6, '#FFD84D') + tw(34, -30, 0.6, '#FFD84D', 0.5),
  mic: () => ISH(24) + `<rect x="-5" y="0" width="10" height="40" rx="5" fill="#4A4F63"/><rect x="-14" y="38" width="28" height="7" rx="3.5" fill="#4A4F63"/>`
    + `<circle cx="0" cy="-16" r="20" fill="#9DAABB"/><circle cx="0" cy="-18" r="20" fill="#C9D3DE"/>` + [-10, 0, 10].map((x) => `<path d="M${x} -36 V0" stroke="#9DAABB" stroke-width="1.6"/>`).join('') + `<path d="M-19 -18 H19" stroke="#9DAABB" stroke-width="1.6"/>`
    + `<rect x="-12" y="0" width="24" height="8" rx="4" fill="#FF8FA3"/><ellipse cx="-8" cy="-28" rx="5" ry="3" fill="#FFFFFF" opacity=".7"/>` + note(30, -16, 0.8, '#5AAEF0') + note(-32, -6, 0.7, '#FF8FA3'),
  towel: () => ISH(40) + `<rect x="-40" y="-36" width="80" height="12" rx="6" fill="#A86F3A"/><rect x="-36" y="-28" width="72" height="68" rx="10" fill="#E66F86"/><rect x="-36" y="-30" width="70" height="68" rx="10" fill="#FF8FA3"/>`
    + `<rect x="-36" y="18" width="70" height="7" fill="#FFFFFF" opacity=".8"/><rect x="-36" y="28" width="70" height="4" fill="#FFFFFF" opacity=".6"/><path d="M-30 40 v5 M-20 40 v5 M-10 40 v5 M0 40 v5 M10 40 v5 M20 40 v5 M30 40 v5" stroke="#FF8FA3" stroke-width="3" stroke-linecap="round"/>`
    + `<rect x="-30" y="-24" width="6" height="36" rx="3" fill="#FFFFFF" opacity=".35"/>` + face(4, -2, 0.9),
  trotter: () => ISH(44) + `<ellipse cx="0" cy="18" rx="46" ry="16" fill="#D5E3EE"/><ellipse cx="0" cy="14" rx="46" ry="16" fill="#FFFFFF"/><ellipse cx="0" cy="14" rx="36" ry="11" fill="#EEF2F6"/>`
    + [[-22, 6, -10], [-4, 2, 6], [14, 6, -4], [26, 12, 10], [-10, 14, 0]].map(([x, y, a]) => `<g transform="translate(${x} ${y}) rotate(${a})"><rect x="-11" y="-10" width="22" height="16" rx="6" fill="#8A4A24"/><rect x="-11" y="-12" width="22" height="15" rx="6" fill="#B8693A"/><path d="M-8 -8 h12" stroke="#FFE3C0" stroke-width="2.4" stroke-linecap="round"/></g>`).join('')
    + `<ellipse cx="34" cy="-14" rx="6" ry="9" fill="#8ED68A"/><ellipse cx="40" cy="-8" rx="5" ry="8" fill="#6FC27A"/>`,
  footvolley: () => ISH(44) + `<rect x="-2" y="-10" width="4" height="54" rx="2" fill="#8C9BB0"/><rect x="-36" y="-14" width="72" height="16" rx="3" fill="#FFFFFF" stroke="#B5C2D3" stroke-width="2"/>`
    + Array.from({ length: 8 }, (_, i) => `<path d="M${-32 + i * 9} -14 V2" stroke="#B5C2D3" stroke-width="1.2"/>`).join('') + `<path d="M-36 -6 H36" stroke="#B5C2D3" stroke-width="1.2"/>`
    + `<circle cx="18" cy="-36" r="12" fill="#FFFFFF"/><path d="M8 -42 Q18 -36 28 -42 M10 -28 Q18 -34 26 -28" stroke="#E8573A" stroke-width="2.4" fill="none"/>`
    + `<path d="M-40 40 Q-30 20 -18 22 L-8 24 Q-4 30 -10 32 L-26 34 Z" fill="#3F8FD6"/><path d="M-34 40 H-12" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round"/>` + `<path d="M-6 30 q4 -10 14 -22" stroke="#FFB020" stroke-width="2.4" stroke-dasharray="3 4" fill="none"/>`,
  prints: () => `<rect x="-48" y="-44" width="96" height="88" rx="18" fill="#FFE9C9"/>` + [[-26, 30, -10], [-6, 6, 10], [12, -14, -8], [30, -34, 12]].map(([x, y, a], i) => `<g transform="translate(${x} ${y}) rotate(${a})" opacity="${0.55 + i * 0.15}"><ellipse cx="0" cy="4" rx="7" ry="11" fill="#C98B5A"/>`
    + [[-5, -9], [-1, -11], [3, -10], [6, -7]].map(([fx, fy]) => `<circle cx="${fx}" cy="${fy}" r="2.2" fill="#C98B5A"/>`).join('') + `</g>`).join('') + tw(34, 24, 0.6, '#FFC845'),
  gate: () => ISH(46) + `<path d="M-50 -18 Q0 -44 50 -18 L44 -10 Q0 -32 -44 -10 Z" fill="#4A4F63"/><path d="M-48 -20 Q0 -46 48 -20" stroke="#6B7183" stroke-width="3" fill="none"/>`
    + `<rect x="-40" y="-12" width="10" height="56" rx="3" fill="#B5473A"/><rect x="30" y="-12" width="10" height="56" rx="3" fill="#B5473A"/><rect x="-30" y="-8" width="60" height="52" fill="#C98B5A"/>`
    + `<path d="M0 -8 V44" stroke="#8C5A2E" stroke-width="2.4"/>` + [-16, 16].map((x) => `<circle cx="${x / 4}" cy="18" r="3" fill="#FFD84D"/>`).join('') + [-22, -10, 10, 22].map((x) => `<path d="M${x} -2 V40" stroke="#B5743F" stroke-width="1.6"/>`).join('')
    + `<rect x="-14" y="-30" width="28" height="12" rx="3" fill="#FFF3D6"/><rect x="-36" y="-8" width="4" height="48" rx="2" fill="#FFFFFF" opacity=".25"/>`,
  crown: () => ISH(40) + `<path d="M-40 30 L-44 -22 L-22 4 L0 -36 L22 4 L44 -22 L40 30 Z" fill="#E2A62A"/><path d="M-40 26 L-44 -26 L-22 0 L0 -40 L22 0 L44 -26 L40 26 Z" fill="#FFC845"/>`
    + `<rect x="-42" y="24" width="84" height="16" rx="6" fill="#E2A62A"/><rect x="-42" y="22" width="84" height="14" rx="6" fill="#FFD84D"/>`
    + [[-44, -26, '#E8573A'], [0, -40, '#5AAEF0'], [44, -26, '#4CC36E']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="6" fill="${c}"/>`).join('') + [[-22, 29, '#E8573A'], [0, 29, '#5AAEF0'], [22, 29, '#E8573A']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="4" fill="${c}"/>`).join('')
    + `<path d="M-30 -4 L-34 18" stroke="#FFFFFF" stroke-opacity=".55" stroke-width="4" stroke-linecap="round"/>` + tw(30, -38, 0.6),
  magnifier: () => ISH(36) + `<g transform="rotate(40 20 20)"><rect x="14" y="20" width="12" height="34" rx="6" fill="#A86F3A"/></g>`
    + `<circle cx="-6" cy="-6" r="32" fill="#9DAABB"/><circle cx="-6" cy="-8" r="32" fill="#C9D3DE"/><circle cx="-6" cy="-8" r="24" fill="#E3F5FF"/>`
    + `<path d="M-6 -24 l4.5 9 l10 1.4 l-7.3 7 l1.8 10 l-9 -4.8 l-9 4.8 l1.8 -10 l-7.3 -7 l10 -1.4 Z" fill="#FFC845"/><ellipse cx="-18" cy="-22" rx="7" ry="4" fill="#FFFFFF" opacity=".7"/>`
    + sparkle(32, -36, 0.4, '#FFC845') + sparkle(38, -24, 0.3, '#FFC845', 0.4),
  middle3: () => ISH(44) + [[-32, '#7FC3F5', '#5AAEF0'], [32, '#7FC3F5', '#5AAEF0'], [0, '#FFD84D', '#E2A62A']].map(([x, c, sh]) => `<circle cx="${x}" cy="${x === 0 ? 8 : 18}" r="${x === 0 ? 20 : 15}" fill="${sh}"/><circle cx="${x}" cy="${x === 0 ? 5 : 15}" r="${x === 0 ? 20 : 15}" fill="${c}"/>` + face(x, x === 0 ? 7 : 17, x === 0 ? 0.8 : 0.6)).join('')
    + `<path d="M0 -24 l3 6 l7 1 l-5 5 l1 7 l-6 -3 l-6 3 l1 -7 l-5 -5 l7 -1 Z" fill="#FF8A5B"/><path d="M-46 40 H46" stroke="#C9D6D0" stroke-width="4" stroke-linecap="round"/><path d="M0 34 V46" stroke="#FF8A5B" stroke-width="4" stroke-linecap="round"/>`,
  balloon: () => `<rect x="-48" y="-46" width="96" height="92" rx="18" fill="#D6EEFF"/>` + `<circle cx="-30" cy="-22" r="7" fill="#FFFFFF"/><circle cx="-22" cy="-20" r="6" fill="#FFFFFF"/><circle cx="30" cy="10" r="6" fill="#FFFFFF"/><circle cx="37" cy="12" r="5" fill="#FFFFFF"/>`
    + `<path d="M0 -40 C-26 -40 -30 -8 -10 12 L10 12 C30 -8 26 -40 0 -40 Z" fill="#FF8A5B"/><path d="M0 -40 C-10 -40 -12 -8 -4 12 L4 12 C12 -8 10 -40 0 -40 Z" fill="#FFC845"/><path d="M0 -40 C-26 -40 -30 -8 -10 12" stroke="#E56A3C" stroke-width="2" fill="none"/>`
    + `<ellipse cx="-12" cy="-28" rx="5" ry="8" fill="#FFFFFF" opacity=".4"/><path d="M-10 12 L-8 26 M10 12 L8 26" stroke="#8C6A4A" stroke-width="1.6"/><rect x="-10" y="24" width="20" height="14" rx="3" fill="#A86F3A"/>`
    + `<path d="M-44 38 Q-20 28 0 40 T44 36 V46 H-44 Z" fill="#8ED68A"/>`,
  school: (kid) => ISH(46) + `<rect x="-42" y="-12" width="84" height="56" rx="6" fill="#F2C7B0"/><rect x="-42" y="-14" width="82" height="56" rx="6" fill="#FFE3D0"/><path d="M-48 -10 L0 -34 L48 -10 Z" fill="#E56A3C"/>`
    + `<rect x="-2" y="-52" width="3" height="20" fill="#8C9BB0"/><path d="M1 -52 L16 -47 L1 -42 Z" fill="#4CC36E"/><circle cx="0" cy="-16" r="7" fill="#FFFFFF"/><path d="M0 -20 V-16 L3 -14" stroke="#4A4F63" stroke-width="1.6" fill="none" stroke-linecap="round"/>`
    + [-32, -18, 10, 24].map((x) => `<rect x="${x}" y="-2" width="10" height="10" rx="2" fill="#7FD0F0"/>`).join('') + `<rect x="-8" y="16" width="16" height="26" rx="3" fill="#A86F3A"/>`
    + (kid ? `<g transform="translate(30 30)"><circle cx="0" cy="-12" r="7" fill="#FFD7B8"/><rect x="-6" y="-5" width="12" height="14" rx="5" fill="#FF8FA3"/><rect x="2" y="-6" width="9" height="12" rx="3" fill="#FFC845"/><path d="M-3 9 v6 M3 9 v6" stroke="#3F8FD6" stroke-width="3" stroke-linecap="round"/></g><path d="M12 40 q-6 -2 -10 -8" stroke="#FFB020" stroke-width="2" stroke-dasharray="2 3" fill="none"/>` : `<rect x="-14" y="-28" width="28" height="0" fill="none"/>`),
  kidclinic: () => ISH(34) + `<circle cx="-22" cy="-26" r="10" fill="#C98B5A"/><circle cx="22" cy="-26" r="10" fill="#C98B5A"/><circle cx="-22" cy="-26" r="5" fill="#FFD3B0"/><circle cx="22" cy="-26" r="5" fill="#FFD3B0"/>`
    + `<ellipse cx="0" cy="26" rx="26" ry="20" fill="#C98B5A"/><circle cx="0" cy="-10" r="26" fill="#A86F3A"/><circle cx="-1" cy="-12" r="25.5" fill="#C98B5A"/><ellipse cx="0" cy="-2" rx="11" ry="8" fill="#FFD3B0"/><circle cx="0" cy="-6" r="3" fill="${E}"/>`
    + `<circle cx="-10" cy="-16" r="3" fill="${E}"/><circle cx="10" cy="-16" r="3" fill="${E}"/><rect x="8" y="-34" width="18" height="8" rx="3" fill="#FFF3D6" transform="rotate(30 17 -30)"/>`
    + `<rect x="-36" y="6" width="22" height="7" rx="3.5" fill="#FFFFFF" transform="rotate(-30 -25 9)"/><circle cx="-34" cy="14" r="3" fill="#E8573A"/>`
    + `<rect x="16" y="20" width="20" height="20" rx="5" fill="#FFFFFF"/><path d="M24 24 h4 v4 h4 v4 h-4 v4 h-4 v-4 h-4 v-4 h4 Z" fill="#E8573A"/>`,
  parcel: () => ISH(40) + `<path d="M-38 -10 L0 -26 L38 -10 L0 6 Z" fill="#E3B884"/><path d="M-38 -10 L0 6 V44 L-38 28 Z" fill="#D9A86C"/><path d="M38 -10 L0 6 V44 L38 28 Z" fill="#C98F55"/>`
    + `<path d="M-19 -18 L19 -2 V14" stroke="#FFFFFF" stroke-opacity=".7" stroke-width="7" fill="none"/><path d="M-19 -18 L19 -2" stroke="#E8573A" stroke-width="3"/>`
    + `<path d="M0 -30 c-12 -14 -22 -2 -6 4 M0 -30 c12 -14 22 -2 6 4" stroke="#E8573A" stroke-width="4" fill="none" stroke-linecap="round"/><rect x="-30" y="14" width="16" height="10" rx="2" fill="#FFFFFF" transform="skewY(22)"/>`,
  smallcar: () => ISH(36) + `<path d="M-34 22 Q-36 0 -18 -4 Q-12 -24 6 -24 Q24 -24 28 -4 Q38 0 36 22 Z" fill="#E66F86"/><path d="M-34 20 Q-36 -2 -18 -6 Q-12 -26 6 -26 Q24 -26 28 -6 Q38 -2 36 20 Z" fill="#FF8FA3"/>`
    + `<path d="M-12 -6 Q-8 -20 4 -20 Q10 -20 10 -6 Z" fill="#BFE9F7"/><path d="M14 -6 Q14 -20 20 -18 Q24 -14 24 -6 Z" fill="#BFE9F7"/>` + face(-24, 6, 0.55)
    + `<circle cx="-18" cy="24" r="10" fill="#4A4F63"/><circle cx="-18" cy="24" r="4" fill="#C9D3DE"/><circle cx="20" cy="24" r="10" fill="#4A4F63"/><circle cx="20" cy="24" r="4" fill="#C9D3DE"/>`
    + `<ellipse cx="-4" cy="-18" rx="7" ry="2.6" fill="#FFFFFF" opacity=".55"/><circle cx="34" cy="8" r="3" fill="#FFE58A"/>`,
  rooftop: () => ISH(40) + `<rect x="-32" y="-8" width="64" height="52" rx="4" fill="#B5C6DC"/><rect x="-32" y="-10" width="62" height="52" rx="4" fill="#C9D8EA"/>`
    + [[-24, 0], [-6, 0], [12, 0], [-24, 18], [12, 18]].map(([x, y]) => `<rect x="${x}" y="${y}" width="12" height="10" rx="2" fill="#7FD0F0"/>`).join('') + `<rect x="-6" y="18" width="12" height="24" rx="2" fill="#8C6A4A"/>`
    + `<rect x="-36" y="-16" width="72" height="8" rx="3" fill="#8C9BB0"/>` + [[-26, '#FF8FA3'], [-12, '#FFC845'], [16, '#FF8FA3']].map(([x, c]) => `<path d="M${x} -16 V-26" stroke="#4FA35E" stroke-width="2.4"/><circle cx="${x}" cy="-30" r="5" fill="${c}"/><circle cx="${x}" cy="-30" r="2" fill="#FFFFFF" opacity=".6"/>`).join('')
    + `<g transform="translate(2 -24)"><circle cx="0" cy="-8" r="6" fill="#FFD7B8"/><rect x="-5" y="-2" width="10" height="10" rx="4" fill="#5AAEF0"/></g>` + `<path d="M28 -40 l3 6 M36 -36 l-2 6" stroke="#FFB020" stroke-width="2.4" stroke-linecap="round"/>`,
  summit: () => ISH(46) + `<path d="M-48 42 L0 -32 L48 42 Z" fill="#6FC27A"/><path d="M0 -32 L48 42 L18 42 Z" fill="#4FA35E"/><path d="M0 -32 L-14 -10 L-6 -14 L0 -6 L6 -14 L12 -10 Z" fill="#FFFFFF"/>`
    + `<rect x="-1.5" y="-56" width="3" height="26" rx="1.5" fill="#8C6A4A"/><path d="M1.5 -56 L22 -49 L1.5 -42 Z" fill="#E8573A"/>` + sparkle(-24, -40, 0.7) + sparkle(28, -26, 0.5, '#FFD84D', 0.5)
    + `<path d="M-30 30 L-12 4" stroke="#FFFFFF" stroke-opacity=".3" stroke-width="5" stroke-linecap="round"/>`,
  waterski: () => `<path d="M-48 18 q8 -7 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 V46 H-48 Z" fill="#5BC0EB"/><path d="M-48 28 q8 -7 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 V46 H-48 Z" fill="#7FD0F0"/>`
    + `<path d="M-30 16 L20 22" stroke="#FFC845" stroke-width="5" stroke-linecap="round"/><path d="M-20 -36 L48 -44" stroke="#8C9BB0" stroke-width="1.6"/>`
    + `<circle cx="-4" cy="-30" r="8" fill="#FFD7B8"/>` + face(-4, -29, 0.4) + `<rect x="-10" y="-22" width="12" height="18" rx="5" fill="#E8573A"/><path d="M-4 -4 L-10 14 M-2 -4 L6 16" stroke="#3F8FD6" stroke-width="5" stroke-linecap="round"/><path d="M0 -18 L16 -38" stroke="#FFD7B8" stroke-width="4" stroke-linecap="round"/>`
    + `<path d="M24 24 q8 -10 16 -2 M-38 20 q-6 -8 -2 -14" stroke="#FFFFFF" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  subway: () => `<rect x="-48" y="-46" width="96" height="92" rx="16" fill="#C9B79C"/><rect x="-48" y="-46" width="96" height="24" rx="12" fill="#8ED68A"/><path d="M-48 -26 H48" stroke="#A88C66" stroke-width="3"/>`
    + `<rect x="-30" y="-16" width="60" height="54" rx="14" fill="#3F8FD6"/><rect x="-30" y="-18" width="60" height="52" rx="14" fill="#5AAEF0"/><rect x="-22" y="-10" width="44" height="18" rx="6" fill="#BFE9F7"/>`
    + `<circle cx="-16" cy="20" r="5" fill="#FFE58A"/><circle cx="16" cy="20" r="5" fill="#FFE58A"/><rect x="-8" y="16" width="16" height="6" rx="3" fill="#FFFFFF" opacity=".8"/><path d="M-36 42 H36" stroke="#6B7183" stroke-width="4"/><path d="M-20 -6 l8 -2" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity=".8"/>`,
  downhill: () => ISH(46) + `<path d="M-48 42 L-4 -36 L42 42 Z" fill="#8ED68A"/><path d="M-4 -36 L42 42 L14 42 Z" fill="#6FC27A"/>`
    + `<path d="M-8 -28 Q8 -12 -6 2 Q-20 14 4 26 L16 34" stroke="#FFFFFF" stroke-width="4" stroke-dasharray="4 5" fill="none" stroke-linecap="round"/><path d="M10 26 L18 36 L6 38" stroke="#E56A3C" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
    + `<g transform="translate(-14 4)"><circle cx="0" cy="-10" r="6" fill="#FFD7B8"/><rect x="-5" y="-4" width="10" height="11" rx="4" fill="#FF8FA3"/><rect x="3" y="-5" width="7" height="10" rx="2" fill="#FFC845"/></g>`,
  goldbar: () => ISH(44) + [[-24, 20], [24, 20], [0, -6]].map(([x, y]) => `<path d="M${x - 24} ${y + 18} L${x - 16} ${y} H${x + 16} L${x + 24} ${y + 18} Z" fill="#E2A62A"/><path d="M${x - 16} ${y} H${x + 16} L${x + 20} ${y + 8} H${x - 20} Z" fill="#FFD84D"/><path d="M${x - 10} ${y + 3} H${x + 4}" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>`).join('')
    + sparkle(30, -26, 0.8, '#FFC845') + sparkle(-32, -14, 0.6, '#FFC845', 0.5),
});
function note(x, y, s, c) { return `<g transform="translate(${r(x)} ${r(y)}) scale(${s})"><ellipse cx="0" cy="0" rx="7" ry="5.5" fill="${c}" transform="rotate(-20)"/><rect x="5" y="-28" width="3" height="28" rx="1.5" fill="${c}"/><path d="M8 -28 q10 4 9 14" stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round"/></g>`; }

/* ---- 낱말 3개씩: [낱말, 한 줄 뜻, 한자 잇는 말, 덧붙임, 그림] ---- */
type W = [string, string, string, string, string | [string, unknown]];
export const WORDS3: Record<string, W[]> = {
  // 1 자연 그림 글자 (시안 확정 24개)
  日: [['생日', '내가 태어난 날', "日은 '날'이라는 뜻!", '그래서 태어난 날이에요', 'cake'], ['日기', '그날 있었던 일을 적는 글', "日은 '날'이라는 뜻!", '날마다 하루를 적어요', 'diary'], ['日요일', '한 주의 첫날, 쉬는 날', '해님 日이 들어간 요일!', '달력의 일요일이에요', ['cal', 0]]],
  月: [['月요일', '한 주를 시작하는 날', '달님 月이 들어간 요일!', '달력의 월요일이에요', ['cal', 1]], ['정月 대보름', '새해 첫 보름달이 뜨는 날', "月은 '달'이라는 뜻!", '한 해의 첫 달에 뜬 보름달', 'fullmoon'], ['月식', '달이 그림자에 쏙 가려지는 일', "月은 '달'이라는 뜻!", '달님이 숨바꼭질해요', 'eclipse']],
  山: [['등山', '산에 올라가는 것', "山은 '산'이라는 뜻!", '산에 오르는 거예요', 'hike'], ['화山', '뜨거운 불을 뿜는 산', "山은 '산'이라는 뜻!", '불을 뿜는 산이에요', 'volcano'], ['山신령', '옛이야기 속 산 할아버지', "山은 '산'이라는 뜻!", '산에 사는 신령님이에요', 'sage']],
  川: [['하川', '흘러가는 냇물과 강', "川은 '내'라는 뜻!", '물이 흐르는 냇물이에요', 'stream'], ['청계川', '서울에 흐르는 맑은 냇물', "川은 '내'라는 뜻!", '맑은 냇물의 이름이에요', 'citystream'], ['산川', '산과 냇물, 우리 자연', "川은 '내'라는 뜻!", '산과 냇물을 함께 말해요', 'mtstream']],
  水: [['水영', '물에서 헤엄치는 것', "水는 '물'이라는 뜻!", '물에서 헤엄쳐요', 'swimring'], ['분水', '물이 위로 퐁퐁 솟는 것', "水는 '물'이라는 뜻!", '물이 솟아올라요', 'fountain'], ['생水', '깨끗해서 바로 마시는 물', "水는 '물'이라는 뜻!", '마시는 물이에요', 'bottle']],
  火: [['火산', '뜨거운 불을 뿜는 산', "火는 '불'이라는 뜻!", '불을 뿜는 산이에요', 'volcano'], ['소火기', '불을 끄는 빨간 통', "火는 '불'이라는 뜻!", '불을 끄는 도구예요', 'extinguisher'], ['火요일', '월요일 다음 날', '불 火가 들어간 요일!', '달력의 화요일이에요', ['cal', 2]]],
  木: [['木요일', '수요일 다음 날', '나무 木이 들어간 요일!', '달력의 목요일이에요', ['cal', 4]], ['회전木마', '빙글빙글 도는 나무 말', "木은 '나무'라는 뜻!", '나무로 만든 말이에요', 'horse'], ['식木일', '나무를 심는 날', "木은 '나무'라는 뜻!", '나무를 심는 날이에요', 'sapling']],
  土: [['土요일', '주말이 시작되는 날', '흙 土가 들어간 요일!', '달력의 토요일이에요', ['cal', 6]], ['점土', '조물조물 모양을 만드는 흙', "土는 '흙'이라는 뜻!", '모양을 빚는 흙이에요', 'clay'], ['황土', '누런 빛깔의 흙', "土는 '흙'이라는 뜻!", '누런 흙이에요', 'mound']],
  // 2 숫자 한자
  一: [['一등', '달리기에서 첫 번째로 온 것', "一은 '하나'라는 뜻!", '첫 번째, 1등이에요', ['medal', 1]], ['一학년', '학교에 처음 들어간 학년', "一은 '하나'라는 뜻!", '첫 번째 학년이에요', ['bag', 1]], ['一월', '한 해의 첫 번째 달', "一은 '하나'라는 뜻!", '1월은 눈 오는 겨울', ['month', 1]]],
  二: [['二층', '계단 올라간 두 번째 층', "二는 '둘'이라는 뜻!", '두 번째 층이에요', 'house2'], ['二등', '1등 다음으로 들어온 것', "二는 '둘'이라는 뜻!", '두 번째, 2등이에요', ['medal', 2]], ['二월', '한 해의 두 번째 달', "二는 '둘'이라는 뜻!", '2월은 아직 추워요', ['month', 2]]],
  三: [['三각형', '꼭짓점이 셋인 세모 모양', "三은 '셋'이라는 뜻!", '변이 세 개예요', ['shape', 3]], ['三촌', '아빠나 엄마의 남자 형제', "三은 '셋'이라는 뜻!", '나와 세 칸 떨어진 가족', 'uncle'], ['三월', '봄이 오는 세 번째 달', "三은 '셋'이라는 뜻!", '3월엔 새 학년이 시작돼요', ['month', 3]]],
  四: [['四각형', '꼭짓점이 넷인 네모 모양', "四는 '넷'이라는 뜻!", '변이 네 개예요', ['shape', 4]], ['四계절', '봄, 여름, 가을, 겨울', "四는 '넷'이라는 뜻!", '계절이 네 개예요', 'seasons'], ['四거리', '길 네 갈래가 만나는 곳', "四는 '넷'이라는 뜻!", '길이 네 갈래예요', 'cross4']],
  五: [['五월', '어린이날이 있는 달', "五는 '다섯'이라는 뜻!", '다섯 번째 달이에요', ['month', 5]], ['五색', '다섯 가지 고운 색', "五는 '다섯'이라는 뜻!", '색이 다섯 가지예요', 'palette'], ['五각형', '꼭짓점이 다섯인 모양', "五는 '다섯'이라는 뜻!", '변이 다섯 개예요', ['shape', 5]]],
  六: [['六각형', '벌집 칸처럼 생긴 모양', "六은 '여섯'이라는 뜻!", '변이 여섯 개예요', ['shape', 6]], ['六학년', '초등학교 맨 위 학년', "六은 '여섯'이라는 뜻!", '여섯 번째 학년이에요', ['bag', 6]], ['六면체', '면이 여섯 개인 상자 모양', "六은 '여섯'이라는 뜻!", '주사위도 면이 여섯 개!', 'dice']],
  七: [['七면조', '얼굴 색이 바뀌는 큰 새', "七은 '일곱'이라는 뜻!", '얼굴빛이 일곱 가지래요', 'turkey'], ['북두七성', '국자 모양으로 늘어선 별', "七은 '일곱'이라는 뜻!", '별이 일곱 개예요', 'dipper'], ['七월', '여름 방학이 오는 달', "七은 '일곱'이라는 뜻!", '일곱 번째 달이에요', ['month', 7]]],
  八: [['八월', '한여름, 여덟 번째 달', "八은 '여덟'이라는 뜻!", '여덟 번째 달이에요', ['month', 8]], ['八각형', '꼭짓점이 여덟인 모양', "八은 '여덟'이라는 뜻!", '변이 여덟 개예요', ['shape', 8]], ['八자 걸음', '발끝을 양쪽으로 벌린 걸음', '발 모양이 八처럼 벌어져요!', '뒤뚱뒤뚱 걸어요', 'feet8']],
  九: [['九九단', '곱셈을 외우는 노래', "九는 '아홉'이라는 뜻!", '9 × 9까지 외워요', 'times'], ['九미호', '꼬리 아홉 개 옛이야기 여우', "九는 '아홉'이라는 뜻!", '꼬리가 아홉 개예요', 'fox'], ['九월', '가을이 오는 아홉 번째 달', "九는 '아홉'이라는 뜻!", '아홉 번째 달이에요', ['month', 9]]],
  十: [['十원', '10원짜리 동전', "十은 '열'이라는 뜻!", '열 원짜리 동전이에요', 'coin'], ['적十자', '다친 사람을 돕는 표시', '十처럼 생긴 빨간 표시!', '열 십 모양이에요', 'aid'], ['十장생', '오래오래 사는 열 가지', "十은 '열'이라는 뜻!", '해·거북·구름처럼 열 가지', 'turtle']],
  // 3 내 몸
  人: [['人형', '사람 모양 장난감', "人은 '사람'이라는 뜻!", '사람 모양이에요', 'doll'], ['거人', '아주아주 큰 사람', "人은 '사람'이라는 뜻!", '키가 엄청 큰 사람!', 'giant'], ['人어', '꼬리가 물고기인 사람', "人은 '사람'이라는 뜻!", '반은 사람, 반은 물고기', 'mermaid']],
  口: [['입口', '안으로 들어가는 곳', "口는 '입'이라는 뜻!", '건물의 입으로 들어가요', 'doorin'], ['출口', '밖으로 나가는 곳', "口는 '입'이라는 뜻!", '건물의 입으로 나가요', 'exit'], ['식口', '한집에서 함께 밥 먹는 가족', "口는 '입'이라는 뜻!", '밥 먹는 입이 모였어요', 'family']],
  目: [['目표', '꼭 이루고 싶은 것', "目은 '눈'이라는 뜻!", '눈으로 콕 겨누는 곳', 'dart'], ['주目', '모두 눈을 모아 보는 것', "目은 '눈'이라는 뜻!", '눈을 모아 봐요', 'spot'], ['이目구비', '귀·눈·입·코, 얼굴 생김새', "目은 '눈'이라는 뜻!", '얼굴의 눈이에요', 'face']],
  耳: [['耳비인후과', '귀·코·목을 보는 병원', "耳는 '귀'라는 뜻!", '귀를 봐 주는 병원', 'clinic'], ['중耳염', '귀 속이 아픈 병', "耳는 '귀'라는 뜻!", '귀가 아파요', 'earache'], ['耳목구비', '귀·눈·입·코, 얼굴 생김새', "耳는 '귀'라는 뜻!", '얼굴의 귀예요', 'face']],
  手: [['박手', '손뼉을 짝짝 치는 것', "手는 '손'이라는 뜻!", '두 손으로 짝짝!', 'clap'], ['가手', '노래하는 사람', "手는 '손'이라는 뜻!", '노래 솜씨가 좋은 사람', 'mic'], ['手건', '손과 몸을 닦는 천', "手는 '손'이라는 뜻!", '손을 닦아요', 'towel']],
  足: [['足발', '돼지 발을 삶은 음식', "足은 '발'이라는 뜻!", '발 足 + 발!', 'trotter'], ['足구', '발로 공을 넘기는 놀이', "足은 '발'이라는 뜻!", '발로 공을 차요', 'footvolley'], ['足적', '걸어간 발자국', "足은 '발'이라는 뜻!", '발이 남긴 자국이에요', 'prints']],
  // 4 크기와 자리
  大: [['大문', '집에 들어가는 큰 문', "大는 '크다'는 뜻!", '큰 문이에요', 'gate'], ['大왕', '아주 훌륭한 임금님', "大는 '크다'는 뜻!", '큰 임금님이에요', 'crown'], ['확大', '크게 보이게 하는 것', "大는 '크다'는 뜻!", '크게, 더 크게!', 'magnifier']],
  中: [['中간', '둘 사이 한가운데', "中은 '가운데'라는 뜻!", '가운데에 있어요', 'middle3'], ['공中', '하늘과 땅 사이 빈 곳', "中은 '가운데'라는 뜻!", '하늘 가운데 둥둥', 'balloon'], ['中학교', '초등학교 다음에 가는 학교', "中은 '가운데'라는 뜻!", '가운데 학교예요', ['school', 0]]],
  小: [['小아과', '어린이를 보는 병원', "小는 '작다'는 뜻!", '작은 아이들의 병원', 'kidclinic'], ['小포', '부치는 작은 짐 상자', "小는 '작다'는 뜻!", '작은 꾸러미예요', 'parcel'], ['小형차', '크기가 작은 자동차', "小는 '작다'는 뜻!", '작은 자동차예요', 'smallcar']],
  上: [['옥上', '건물 맨 위 지붕', "上은 '위'라는 뜻!", '건물 위예요', 'rooftop'], ['정上', '산의 맨 꼭대기', "上은 '위'라는 뜻!", '제일 위예요', 'summit'], ['수上스키', '물 위를 달리는 스키', "上은 '위'라는 뜻!", '물 위를 쌩쌩!', 'waterski']],
  下: [['지下철', '땅 밑을 달리는 기차', "下는 '아래'라는 뜻!", '땅 아래로 달려요', 'subway'], ['下교', '학교 끝나고 집에 가는 것', "下는 '아래'라는 뜻!", '학교에서 내려와요', ['school', 1]], ['下산', '산에서 내려오는 것', "下는 '아래'라는 뜻!", '산 아래로 내려가요', 'downhill']],
  // 5 요일 (金만 새로, 다른 요일 한자는 1단원 낱말)
  金: [['金요일', '목요일 다음 날', '쇠 金이 들어간 요일!', '달력의 금요일이에요', ['cal', 5]], ['황金', '누렇게 반짝이는 금', "金은 '쇠'라는 뜻!", '반짝이는 쇠, 금이에요', 'goldbar'], ['金메달', '1등에게 주는 금 메달', "金은 '쇠'라는 뜻!", '금으로 된 메달이에요', ['medal', 'gold']]],
};

export const icon = (spec, cx, cy, s) => { const [k, a] = Array.isArray(spec) ? spec : [spec]; return IG(cx, cy, s, (ICON[k] || (() => ''))(a)); };
export const iconKeys = () => Object.keys(ICON);

/* ---- 화면 ---- */
const TINT = ['#FFEBDD', '#E3F2FF', '#E6F6E0'], TINT_SH = ['#F6D2BA', '#C6E0F7', '#C8E7BE'];
// 낱말 글자: 배우는 한자만 한자(색·굵게), 나머지는 한글
function wordT(x, y, word, ch, fs, c, anchor = 'middle', ink = INK) {
  const F = getF(), f = fs <= 30 ? fs * F : fs;
  const parts = word.split(ch);
  const body = parts.map((p, i) => (p ? `<tspan fill="${ink}">${p}</tspan>` : '') + (i < parts.length - 1 ? `<tspan class="hj" fill="${c}" font-size="${r(f * 1.06)}">${ch}</tspan>` : '')).join('');
  return `<text x="${r(x)}" y="${r(y)}" text-anchor="${anchor}" font-size="${r(f)}" class="h">${body}</text>`;
}
// 글자 수에 맞춰 줄이기 (폭 maxW 안에)
const fitFs = (t, maxW, fs) => { const F = getF(); const n = [...t].length; return Math.min(fs, maxW / (n * (fs <= 30 ? F : 1) * 1.0)); };
const seenStamp = (cx, cy, R) => `<g transform="rotate(-12 ${r(cx)} ${r(cy)})"><circle cx="${r(cx)}" cy="${r(cy + 2)}" r="${R}" fill="${SEAL_SH}"/><circle cx="${r(cx)}" cy="${r(cy)}" r="${R}" fill="${SEAL}"/><circle cx="${r(cx)}" cy="${r(cy)}" r="${r(R * 0.78)}" fill="none" stroke="#FFFFFF" stroke-opacity=".8" stroke-width="${r(R * 0.08)}"/>`
  + `<path d="M${r(cx - R * 0.4)} ${r(cy)} l${r(R * 0.28)} ${r(R * 0.3)} l${r(R * 0.55)} ${r(-R * 0.58)}" stroke="#FFFFFF" stroke-width="${r(R * 0.2)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;
function wordCard(x, y, cw, chh, ch, w, i, cur, seen, c) {
  const lift = cur ? -14 : 0, yy = y + lift;
  let g = `<ellipse cx="${r(x + cw / 2)}" cy="${r(y + chh + 14)}" rx="${r(cw * 0.36)}" ry="7" fill="#2E2A3A" opacity="${cur ? 0.08 : 0.12}"/>`;
  g += `<g class="${cur ? 'hjump' : ''}">`;
  if (cur) g += `<rect x="${r(x - 7)}" y="${r(yy - 7)}" width="${r(cw + 14)}" height="${r(chh + 14)}" rx="34" fill="#FFE58A" class="hglow"/>`;
  g += `<rect x="${r(x)}" y="${r(yy + 7)}" width="${r(cw)}" height="${r(chh)}" rx="28" fill="${cur ? YEL_SH : '#CFE3DA'}"/><rect x="${r(x)}" y="${r(yy)}" width="${r(cw)}" height="${r(chh)}" rx="28" fill="#FFFFFF"/>`;
  if (cur) g += `<rect x="${r(x)}" y="${r(yy)}" width="${r(cw)}" height="${r(chh)}" rx="28" fill="none" stroke="#FFC845" stroke-width="6"/>`;
  g += `<rect x="${r(x + 7)}" y="${r(yy + 7)}" width="${r(cw - 14)}" height="${r(chh - 14)}" rx="22" fill="none" stroke="${TINT_SH[i]}" stroke-width="2.4" stroke-dasharray="7 6"/>`;
  const ih = chh * 0.62;
  g += `<rect x="${r(x + 14)}" y="${r(yy + 14)}" width="${r(cw - 28)}" height="${r(ih)}" rx="20" fill="${TINT[i]}"/><rect x="${r(x + 26)}" y="${r(yy + 20)}" width="${r(cw * 0.36)}" height="6" rx="3" fill="#FFFFFF" opacity=".7"/>`;
  g += icon(w[4], x + cw / 2, yy + 14 + ih / 2 + 2, Math.min(cw - 40, ih - 14) / 104);
  g += wordT(x + cw / 2, yy + 14 + ih + (chh - 14 - ih) / 2 + 12, w[0], ch, fitFs(w[0], cw - 22, 30), c);
  if (seen) g += seenStamp(x + cw - 14, yy + 18, 19);
  if (cur) g += sparkle(x + cw + 6, yy - 6, 1.3) + sparkle(x - 8, yy + 40, 0.9, '#FFD84D', 0.5) + sparkle(x + cw - 30, yy + chh + 4, 0.7, '#FF9DB0', 0.9);
  g += '</g>';
  hit('w' + i, x - 6, y - 16, cw + 12, chh + 30);
  return g;
}
const lockIcon = (cx, cy, s) => `<path d="M${r(cx - 6 * s)} ${r(cy - 2 * s)} v${r(-5 * s)} a${r(6 * s)} ${r(6 * s)} 0 0 1 ${r(12 * s)} 0 v${r(5 * s)}" stroke="#FFFFFF" stroke-width="${r(2.6 * s)}" fill="none"/><rect x="${r(cx - 9 * s)}" y="${r(cy - 3 * s)}" width="${r(18 * s)}" height="${r(14 * s)}" rx="${r(3.5 * s)}" fill="#FFFFFF"/>`;

/** ③ 낱말 친구 (cur: 지금 누른 카드, seen: 본 카드들) */
export function wordsScreen(P, ch, u, cur: number, seen: number[]) {
  const list = WORDS3[ch] || [], all = list.length > 0 && seen.length >= list.length, n = list.length;
  const c = UC[u][1];
  return problem(P, {
    title: `${UNITS[u].name} · ${ch}`, kind: 'pond', step: 2,
    q: `|${ch}|${josa(ch)} 숨어 있는 낱말 친구들이야! ${n}장 모두 눌러 봐!`, hl: c,
    left: (w) => {
      const F = getF();
      let s = `<rect x="14" y="14" width="${r(w - 28)}" height="447" rx="22" fill="#F2FAF6"/>`;
      s += pad(w / 2, 418, Math.min(190, w * 0.3), '#C9EDC6', '#AEDCAA');
      const cw = Math.min(176, (w - 90) / 3), chh = cw * 1.42, gap = (w - 3 * cw) / 4, y = 58;
      list.forEach((wd, i) => { s += wordCard(gap + i * (cw + gap), y, cw, chh, ch, wd, i, i === cur, seen.includes(i), c); });
      const py = y + chh + 52;
      for (let i = 0; i < n; i++) { const cx = w / 2 - 20 - (n - i) * 40 * F; s += seen.includes(i) ? seenStamp(cx, py, 14 * F) : `<circle cx="${r(cx)}" cy="${py}" r="${r(14 * F)}" fill="none" stroke="#B9D3C7" stroke-width="3" stroke-dasharray="5 4"/>`; }
      s += T(w / 2 + 6, py + 9, `본 낱말 ${seen.length} / ${n}`, 24, all ? MEAN : SUB, 'start');
      return s;
    },
    right: (w) => {
      const F = getF();
      let s = '';
      if (cur < 0) {
        s += `<rect x="30" y="28" width="${r(w - 60)}" height="250" rx="24" fill="#F2FAF6" stroke="#CFE3DA" stroke-width="3" stroke-dasharray="10 8"/>`;
        s += hjCard(w / 2, 118, 104, ch, c, { sh: '#F2C7B0' }) + sparkle(w / 2 + 70, 72, 1.1) + sparkle(w / 2 - 74, 96, 0.8, '#FFD84D', 0.6);
        s += T(w / 2, 222, '낱말을 눌러 봐!', 30, '#2F6F7E') + T(w / 2, 258, '뜻이 여기 나와요', 22, SUB);
        const bw2 = Math.min(w - 170, 290 * F), bx2 = 124 + (F - 1) * 40;
        s += pento(30, 300, 70 * Math.min(F, 1.2), 'hbob') + `<path d="M${r(bx2 + 2)} 336 L${r(bx2 - 16)} 352 L${r(bx2 + 4)} 360 Z" fill="#E3F5EE"/><rect x="${r(bx2)}" y="318" width="${r(bw2)}" height="${r(62 * F)}" rx="${r(31 * F)}" fill="#E3F5EE"/>`
          + `<text x="${r(bx2 + bw2 / 2)}" y="${r(318 + 31 * F + 8 * F)}" text-anchor="middle" font-size="${r(22 * F)}" class="h" fill="${INK}"><tspan class="hj" fill="${c}">${ch}</tspan> 친구 찾으러 가자!</text>`;
      } else {
        const wd = list[cur];
        s += `<rect x="30" y="28" width="${r(w - 60)}" height="250" rx="24" fill="${TINT[cur]}"/><rect x="50" y="40" width="${r((w - 60) * 0.4)}" height="8" rx="4" fill="#FFFFFF" opacity=".6"/>`;
        s += `<g class="hin"><circle cx="${r(30 + (w - 60) * 0.25)}" cy="140" r="86" fill="#FFFFFF" opacity=".7"/>` + icon(wd[4], 30 + (w - 60) * 0.25, 140, 1.45) + '</g>';
        const len = [...wd[0]].length;
        s += wordT(30 + (w - 60) * 0.68, 150, wd[0], ch, Math.min(len > 5 ? 40 : len > 4 ? 46 : 60, (w - 60) * 0.5 / len), c);
        s += `<rect x="50" y="214" width="${r(w - 100)}" height="48" rx="24" fill="#FFFFFF"/>` + T(w / 2, 247, wd[1], fitFs(wd[1], w - 130, 24), INK);
        s += `<rect x="30" y="292" width="${r(w - 60)}" height="88" rx="22" fill="#FFF6D6"/>` + hjCard(84, 336, 64, ch, c, { sh: '#F2C7B0' });
        const lead = wd[2].split(ch), lfs = fitFs(wd[2], w - 190, 24);
        s += `<text x="130" y="${r(330 + (F - 1) * -6)}" font-size="${r(lfs * F)}" class="h">${lead.map((p, i) => `<tspan fill="#A86F3A">${p}</tspan>` + (i < lead.length - 1 ? `<tspan class="hj" fill="${c}">${ch}</tspan>` : '')).join('')}</text>` + T(130, 366 + (F - 1) * 8, wd[3], fitFs(wd[3], w - 190, 22), INK, 'start');
      }
      const bw = 200, bx = w - 30 - bw, by = 398;
      if (all) s += `<g class="hpop">${bigBtn(bx, by, bw, 60, GREEN, GREEN_SH, '다음')}</g>` + sparkle(bx + bw + 6, by - 4, 1.1) + sparkle(bx - 10, by + 10, 0.8, '#FFD84D', 0.6)
        + T(bx - 24, by + 40, `${n}장 다 봤어! 최고!`, 24, MEAN, 'end');
      else s += pill(bx, by, bw, 60, '#C9D6D0', '#AFC0B8', lockIcon(bx + 56, by + 30, 1.3) + T(bx + bw / 2 + 18, by + 40, '다음', 26, '#FFFFFF'))
        + T(bx - 24, by + 40, `${n - seen.length}장 더 눌러 봐!`, 22, SUB, 'end');
      hit('next', bx, by - 6, bw, 72);
      return s;
    },
  });
}

/** 낱말 그림 모음 (시안 보드용, 단원 u) */
export function wordsIconsBoard(P, u) {
  const W = P ? 1180 : 844, H = P ? 820 : 390;
  const chars = UNITS[u].list.filter((ch) => WORDS3[ch] && !(u === 4 && ch !== '金'));
  const c = UC[u][1];
  let g = `<rect width="${W}" height="${H}" fill="#F2FAF6"/>` + T(40, 58, `③ 낱말 친구 · ${UNITS[u].n}단원 ${UNITS[u].name} 그림 ${chars.length * 3}개`, 34, '#2F6F7E', 'start');
  const cols = Math.max(5, chars.length > 6 ? Math.ceil(chars.length / 2) : chars.length), rows = Math.ceil(chars.length / cols);
  const cw = (W - 40) / cols, rh = (H - 90) / rows;
  chars.forEach((ch, k) => {
    const cx = 20 + cw * (k % cols) + cw / 2, top = 80 + rh * Math.floor(k / cols);
    g += `<rect x="${r(cx - cw / 2 + 4)}" y="${r(top)}" width="${r(cw - 8)}" height="${r(rh - 10)}" rx="18" fill="#FFFFFF"/>`;
    const s = Math.min(1, rh / 700);
    g += hjCard(cx, top + 34, 44, ch, c, { sh: '#F2C7B0' }) + T(cx, top + 74, `${HANJA[ch].hun} ${HANJA[ch].eum}`, 16, INK);
    const ih = (rh - 100) / 3;
    WORDS3[ch].forEach((wd, i) => {
      const y = top + 86 + i * ih;
      g += icon(wd[4], cx - cw * 0.2, y + ih / 2 - 4, Math.min(ih - 8, cw * 0.38) / 104) + wordT(cx + cw * 0.14, y + ih / 2 + 4, wd[0], ch, Math.min(20, cw * 0.48 / [...wd[0]].length), c);
    });
    void s;
  });
  return g;
}
