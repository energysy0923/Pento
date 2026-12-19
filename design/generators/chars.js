const fs = require('fs');
const path = require('path');

const INK = '#1F2A44';

// Glossy style (2026-12-18): no navy outline. Flat colour faces, a darker shade on the right, white shine on the left.
// Flat fills only (no gradient ids), so a friend can appear many times on one page and inside hidden blocks.
const E = '#2E2A3A'; // eyes and mouth
const sprout = (b) => `<path d="M60 ${b} C60 ${b - 8} 60 ${b - 14} 60 ${b - 22}" stroke="#5DA632" stroke-width="4" fill="none" stroke-linecap="round"/><g class="leaf"><path d="M60 ${b - 14} C50 ${b - 28} 36 ${b - 26} 36 ${b - 16} C44 ${b - 10} 54 ${b - 10} 60 ${b - 14} Z" fill="#9BD94A"/><path d="M60 ${b - 18} C70 ${b - 32} 86 ${b - 30} 86 ${b - 20} C78 ${b - 14} 66 ${b - 12} 60 ${b - 18} Z" fill="#8ACF3C"/><path d="M43 ${b - 19} C47 ${b - 23} 52 ${b - 23} 55 ${b - 19}" stroke="#FFFFFF" stroke-opacity=".75" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>`;
const face = (cx, cy, ch = 21) => `<g class="e-open"><ellipse cx="${cx - 13}" cy="${cy + 1}" rx="9.6" ry="10" fill="${E}" opacity=".1"/><ellipse cx="${cx + 13}" cy="${cy + 1}" rx="9.6" ry="10" fill="${E}" opacity=".1"/><ellipse cx="${cx - 13}" cy="${cy}" rx="9" ry="9.5" fill="#FFFFFF"/><ellipse cx="${cx + 13}" cy="${cy}" rx="9" ry="9.5" fill="#FFFFFF"/><g class="pupil"><circle cx="${cx - 12}" cy="${cy + 1}" r="5.6" fill="${E}"/><circle cx="${cx + 14}" cy="${cy + 1}" r="5.6" fill="${E}"/><circle cx="${cx - 10}" cy="${cy - 1.4}" r="2.1" fill="#FFFFFF"/><circle cx="${cx + 16}" cy="${cy - 1.4}" r="2.1" fill="#FFFFFF"/></g></g>`
  + `<g class="e-smile" fill="none" stroke="${E}" stroke-width="3.4" stroke-linecap="round"><path d="M${cx - 20} ${cy + 3} Q${cx - 13} ${cy - 7} ${cx - 6} ${cy + 3}"/><path d="M${cx + 6} ${cy + 3} Q${cx + 13} ${cy - 7} ${cx + 20} ${cy + 3}"/></g>`
  + `<ellipse cx="${cx - ch}" cy="${cy + 14}" rx="6" ry="3.8" fill="#FF9DB0" opacity=".85"/><ellipse cx="${cx + ch}" cy="${cy + 14}" rx="6" ry="3.8" fill="#FF9DB0" opacity=".85"/>`
  + `<path class="m-idle" d="M${cx - 7} ${cy + 14} Q${cx} ${cy + 21} ${cx + 7} ${cy + 14}" stroke="${E}" stroke-width="3" fill="none" stroke-linecap="round"/>`
  + `<path class="m-open" d="M${cx - 9} ${cy + 12} Q${cx} ${cy + 27} ${cx + 9} ${cy + 12} Z" fill="#8A2F3A"/>`
  + `<ellipse class="m-o" cx="${cx}" cy="${cy + 18}" rx="4.3" ry="5.2" fill="${E}"/>`
  + `<g class="m-tng"><path d="M${cx - 11} ${cy + 12} Q${cx} ${cy + 29} ${cx + 11} ${cy + 12} Z" fill="#8A2F3A"/><ellipse cx="${cx + 1}" cy="${cy + 21}" rx="5" ry="3.2" fill="#FF9DB0"/></g>`
  + `<path class="m-oops" d="M${cx - 7} ${cy + 18} Q${cx - 3} ${cy + 14} ${cx} ${cy + 18} Q${cx + 3} ${cy + 22} ${cx + 7} ${cy + 18}" stroke="${E}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
const shine = (x, y, h, w = 7) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w / 2}" fill="#FFFFFF" opacity=".42"/>`;
const S = ''; // kept for older generators that still append it

const CH = {
  pento: { name: '펜토', item: '연필', color: '#5CC08A', line: '맞힐 때마다 머리 위 새싹이 쑥 자라요.',
    art: () => sprout(34) + `<path d="M30 50 V40 Q30 32 38 32 H82 Q90 32 90 40 V50 Z" fill="#F7A9A2"/><path d="M80 32 H82 Q90 32 90 40 V50 H80 Z" fill="#E88A82"/><path d="M34 38 Q36 35 42 35" stroke="#FFFFFF" stroke-opacity=".75" stroke-width="3" fill="none" stroke-linecap="round"/>`
      + `<rect x="30" y="48" width="60" height="11" fill="#DCE1EA"/><rect x="80" y="48" width="10" height="11" fill="#BFC7D4"/><path d="M30 52 H90 M30 55.5 H90" stroke="#FFFFFF" stroke-opacity=".85" stroke-width="1.4"/>`
      + `<rect x="30" y="58" width="60" height="70" fill="#5CC08A"/><rect x="78" y="58" width="12" height="70" fill="#45A874"/>` + shine(36, 63, 58)
      + face(60, 84)
      + `<path d="M30 128 L90 128 L60 166 Z" fill="#F2CF9B"/><path d="M60 128 L90 128 L60 166 Z" fill="#E4B97E"/><path d="M51 155 L69 155 L60 166 Z" fill="${E}"/>` },
  eraser: { name: '지우니', item: '지우개', color: '#3A6FE0', line: '틀려도 괜찮아! 쓱싹 지우고 다시 해요.',
    art: () => sprout(46) + `<rect x="22" y="44" width="76" height="112" rx="18" fill="#FBE3E0"/><path d="M84 44 Q98 44 98 62 V138 Q98 156 84 156 Z" fill="#F2CBC6"/>`
      + `<rect x="22" y="106" width="76" height="40" fill="#3A6FE0"/><rect x="84" y="106" width="14" height="40" fill="#2C58C0"/><rect x="22" y="120" width="76" height="8" fill="#FFFFFF" opacity=".9"/>` + shine(29, 54, 44) + shine(29, 110, 8)
      + face(60, 74, 24) },
  scissors: { name: '싹둑이', item: '가위', color: '#FFC845', line: '어려운 문제를 작게 잘라 하나씩 같이 풀어요.',
    art: () => `<g transform="translate(86 73) rotate(55) scale(.85) translate(-60 0)">${sprout(0)}</g>`
      + `<path d="M50 74 L30 14 L44 10 L60 64 Z" fill="#DCE1EA"/><path d="M34 16 L42 13 L50 40 Z" fill="#FFFFFF" opacity=".7"/><path d="M70 74 L90 14 L76 10 L60 64 Z" fill="#C3CAD6"/><path d="M86 16 L78 13 L76 22 Z" fill="#FFFFFF" opacity=".6"/>`
      + `<path d="M50 106 L42 128 M70 106 L78 128" stroke="#E04F8E" stroke-width="7" stroke-linecap="round"/>`
      + `<circle cx="40" cy="144" r="16" fill="none" stroke="#FF6FAE" stroke-width="10"/><circle cx="80" cy="144" r="16" fill="none" stroke="#FF6FAE" stroke-width="10"/><path d="M28 136 A14 14 0 0 1 40 129" stroke="#FFFFFF" stroke-opacity=".6" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M68 136 A14 14 0 0 1 80 129" stroke="#FFFFFF" stroke-opacity=".6" stroke-width="3" fill="none" stroke-linecap="round"/>`
      + `<circle cx="60" cy="88" r="30" fill="#FFC845"/><path d="M60 58 A30 30 0 0 1 60 118 A26 30 0 0 0 60 58 Z" fill="#F0A92A" opacity=".8"/><path d="M38 76 Q42 66 52 62" stroke="#FFFFFF" stroke-opacity=".7" stroke-width="4" fill="none" stroke-linecap="round"/>`
      + face(60, 84, 20) },
  glue: { name: '쫀쫀이', item: '풀', color: '#1E9E7A', line: '끈기 대장. 끝까지 딱 붙어서 응원해요.',
    art: () => sprout(52) + `<path d="M36 68 C36 46 84 46 84 68 Z" fill="#F4F6FA"/><path d="M70 52 C78 55 84 60 84 68 H72 Z" fill="#DCE1EA"/><path d="M42 60 Q46 54 54 52" stroke="#FFFFFF" stroke-width="3" fill="none" stroke-linecap="round"/>`
      + `<rect x="32" y="64" width="56" height="94" rx="10" fill="#1E9E7A"/><path d="M76 64 H78 Q88 64 88 74 V148 Q88 158 78 158 H76 Z" fill="#17876A"/>`
      + `<rect x="32" y="78" width="56" height="48" fill="#FFFFFF"/><rect x="76" y="78" width="12" height="48" fill="#E8ECF2"/>` + shine(37, 130, 10, 6) + shine(37, 68, 7, 6)
      + `<rect x="28" y="142" width="64" height="18" rx="6" fill="#17806A"/><rect x="33" y="145" width="30" height="4" rx="2" fill="#FFFFFF" opacity=".35"/>`
      + face(60, 96, 19) },
  ruler: { name: '재미', item: '자', color: '#E8573A', line: '길이 재기, 크기 비교라면 나한테 맡겨요.',
    art: () => sprout(38) + `<rect x="38" y="36" width="48" height="128" rx="8" fill="#FF8A6B"/><path d="M76 36 H78 Q86 36 86 44 V156 Q86 164 78 164 H76 Z" fill="#EE6F50"/>`
      + `<path d="${[50, 60, 70, 80, 90, 100, 110, 120, 130, 140, 150].map((y, i) => `M38 ${y} H${i % 5 === 0 ? 52 : 46}`).join(' ')}" stroke="#C9583C" stroke-width="2.5" stroke-linecap="round"/>`
      + `<rect x="54" y="42" width="6" height="34" rx="3" fill="#FFFFFF" opacity=".42"/>`
      + face(63, 84, 15) },
};
const order = ['pento', 'eraser', 'scissors', 'glue', 'ruler'];
const svg = (k, w, h) => `<svg class="body" width="${w}" height="${h}" viewBox="0 0 120 170" aria-hidden="true">${CH[k].art()}</svg>`;

const css = `body{margin:0}
.paper{background-color:#F6F3EA;background-image:linear-gradient(rgba(31,42,68,.07) 1px,transparent 1px),linear-gradient(90deg,rgba(31,42,68,.07) 1px,transparent 1px);background-size:28px 28px}
.h{font-family:'Do Hyeon',sans-serif;font-weight:400}
.e-smile,.m-open,.m-oops,.m-o,.m-tng{display:none}
.x-smile .e-open,.x-smile .m-idle,.x-happy .m-idle,.x-oops .m-idle{display:none}
.x-smile .e-smile,.x-smile .m-open,.x-happy .m-open,.x-oops .m-oops{display:inline}
.body{overflow:visible;animation:bob 2.4s ease-in-out infinite;animation-delay:var(--d,0s)}
.e-open{transform-box:fill-box;transform-origin:center;animation:blink 4.2s infinite;animation-delay:var(--d,0s)}
.leaf{transform-box:fill-box;transform-origin:50% 100%;animation:sway 2.4s ease-in-out infinite;animation-delay:var(--d,0s)}
.x-happy .body{animation:jump .7s cubic-bezier(.3,1.6,.5,1) infinite}
.x-happy .leaf{animation:grow .7s ease-out infinite}
.x-oops .body{transform-origin:50% 100%;animation:tilt 2.2s ease-in-out infinite}
.cheer .body{animation:jump .7s cubic-bezier(.3,1.6,.5,1) 2}
.cheer .leaf{animation:grow .7s ease-out 2}
@keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
@keyframes blink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}
@keyframes sway{0%,100%{transform:rotate(-20deg) scale(1)}25%{transform:rotate(0deg) scale(1.12,.92)}50%{transform:rotate(20deg) scale(1)}75%{transform:rotate(0deg) scale(.94,1.1)}}
@keyframes jump{0%,100%{transform:translateY(0) scale(1,1)}20%{transform:translateY(0) scale(1.08,.92)}55%{transform:translateY(-26px) scale(.96,1.05)}}
@keyframes grow{0%,100%{transform:scale(1)}50%{transform:scale(1.45)}}
@keyframes tilt{0%,100%{transform:rotate(0)}30%,60%{transform:rotate(-8deg)}}
.talk .body{transform-origin:50% 100%;animation:wobble 2.4s ease-in-out infinite;animation-delay:var(--d,0s)}
.talk .m-idle{animation:q1 3.2s infinite;animation-delay:var(--d,0s)}
.talk .m-open,.talk .m-o,.talk .m-tng{display:inline;opacity:0}
.talk .m-open{animation:q2 3.2s infinite;animation-delay:var(--d,0s)}
.talk .m-o{animation:q3 3.2s infinite;animation-delay:var(--d,0s)}
.talk .m-tng{animation:q4 3.2s infinite;animation-delay:var(--d,0s)}
.pupil{animation:look 5s ease-in-out infinite;animation-delay:var(--d,0s)}
@keyframes look{0%,18%{transform:translate(0,0)}24%,40%{transform:translate(-3px,0)}46%,62%{transform:translate(3px,-1px)}68%,84%{transform:translate(0,2px)}90%,100%{transform:translate(0,0)}}
@keyframes q1{0%,23%{opacity:1}25%,98%{opacity:0}100%{opacity:1}}
@keyframes q2{0%,23%{opacity:0}25%,48%{opacity:1}50%,100%{opacity:0}}
@keyframes q3{0%,48%{opacity:0}50%,73%{opacity:1}75%,100%{opacity:0}}
@keyframes q4{0%,73%{opacity:0}75%,98%{opacity:1}100%{opacity:0}}
@keyframes wobble{0%,100%{transform:translateY(0) rotate(0)}25%{transform:translateY(-6px) rotate(-4deg)}50%{transform:translateY(0) rotate(0)}75%{transform:translateY(-6px) rotate(4deg)}}
@keyframes mA{0%,20%,45%,70%,100%{opacity:1}22%,43%,72%,95%{opacity:0}}
@keyframes mB{0%,20%,45%,70%,100%{opacity:0}22%,43%,72%,95%{opacity:1}}
@media (prefers-reduced-motion: reduce){.body,.e-open,.leaf,.m-idle,.m-open,.m-o,.m-tng,.pupil{animation:none!important}.talk .m-open,.talk .m-o,.talk .m-tng{opacity:0}.talk .m-idle{opacity:1}}`;

module.exports = { INK, CH, order, svg, css, face, sprout };
