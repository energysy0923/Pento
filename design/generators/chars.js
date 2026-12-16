const fs = require('fs');
const path = require('path');

const INK = '#1F2A44';
const S = `stroke="${INK}" stroke-width="3"`;

const sprout = (b) => `<path d="M60 ${b} C60 ${b - 8} 60 ${b - 14} 60 ${b - 22}" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/><g class="leaf"><path d="M60 ${b - 14} C50 ${b - 28} 36 ${b - 26} 36 ${b - 16} C44 ${b - 10} 54 ${b - 10} 60 ${b - 14} Z" fill="#A6D84A" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M60 ${b - 18} C70 ${b - 32} 86 ${b - 30} 86 ${b - 20} C78 ${b - 14} 66 ${b - 12} 60 ${b - 18} Z" fill="#A6D84A" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/></g>`;
const face = (cx, cy, ch = 21) => `<g class="e-open"><circle cx="${cx - 13}" cy="${cy}" r="8.5" fill="#FFFFFF" stroke="${INK}" stroke-width="2.5"/><circle cx="${cx + 13}" cy="${cy}" r="8.5" fill="#FFFFFF" stroke="${INK}" stroke-width="2.5"/><g class="pupil"><circle cx="${cx - 12}" cy="${cy + 1}" r="5" fill="${INK}"/><circle cx="${cx + 14}" cy="${cy + 1}" r="5" fill="${INK}"/><circle cx="${cx - 10.2}" cy="${cy - 0.8}" r="1.8" fill="#FFFFFF"/><circle cx="${cx + 15.8}" cy="${cy - 0.8}" r="1.8" fill="#FFFFFF"/></g></g>`
  + `<g class="e-smile" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"><path d="M${cx - 20} ${cy + 3} Q${cx - 13} ${cy - 7} ${cx - 6} ${cy + 3}"/><path d="M${cx + 6} ${cy + 3} Q${cx + 13} ${cy - 7} ${cx + 20} ${cy + 3}"/></g>`
  + `<ellipse cx="${cx - ch}" cy="${cy + 14}" rx="6" ry="4" fill="#F7A9A2"/><ellipse cx="${cx + ch}" cy="${cy + 14}" rx="6" ry="4" fill="#F7A9A2"/>`
  + `<path class="m-idle" d="M${cx - 8} ${cy + 14} Q${cx} ${cy + 22} ${cx + 8} ${cy + 14}" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`
  + `<path class="m-open" d="M${cx - 10} ${cy + 12} Q${cx} ${cy + 28} ${cx + 10} ${cy + 12} Z" stroke="${INK}" stroke-width="3" fill="#FFFFFF" stroke-linejoin="round"/>`
  + `<ellipse class="m-o" cx="${cx}" cy="${cy + 18}" rx="4.5" ry="5.5" fill="${INK}"/>`
  + `<g class="m-tng"><path d="M${cx - 12} ${cy + 12} Q${cx} ${cy + 30} ${cx + 12} ${cy + 12} Z" fill="#8A2F3A" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><ellipse cx="${cx + 1}" cy="${cy + 21}" rx="5" ry="3.2" fill="#F7A9A2"/></g>`
  + `<path class="m-oops" d="M${cx - 7} ${cy + 18} Q${cx - 3} ${cy + 14} ${cx} ${cy + 18} Q${cx + 3} ${cy + 22} ${cx + 7} ${cy + 18}" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`;

const CH = {
  pento: { name: '펜토', item: '연필', color: '#5CC08A', line: '맞힐 때마다 머리 위 새싹이 쑥 자라요.',
    art: () => sprout(34) + `<rect x="30" y="32" width="60" height="18" rx="7" fill="#F7A9A2" ${S}/><rect x="30" y="48" width="60" height="10" fill="#D5DAE2" ${S}/><rect x="30" y="58" width="60" height="70" fill="#5CC08A" ${S}/>` + face(60, 84) + `<path d="M30 128 L90 128 L60 166 Z" fill="#F2CF9B" ${S} stroke-linejoin="round"/><path d="M51 155 L69 155 L60 166 Z" fill="${INK}"/>` },
  eraser: { name: '지우니', item: '지우개', color: '#3A6FE0', line: '틀려도 괜찮아! 쓱싹 지우고 다시 해요.',
    art: () => sprout(46) + `<rect x="22" y="44" width="76" height="112" rx="18" fill="#FBE3E0" ${S}/><rect x="22" y="106" width="76" height="40" fill="#3A6FE0" ${S}/><rect x="22" y="120" width="76" height="8" fill="#FFFFFF"/>` + face(60, 74, 24) },
  scissors: { name: '싹둑이', item: '가위', color: '#FFC845', line: '어려운 문제를 작게 잘라 하나씩 같이 풀어요.',
    art: () => `<g transform="translate(86 73) rotate(55) scale(.85) translate(-60 0)">${sprout(0)}</g>` + `<path d="M50 74 L30 14 L44 10 L60 64 Z" fill="#D5DAE2" ${S} stroke-linejoin="round"/><path d="M70 74 L90 14 L76 10 L60 64 Z" fill="#D5DAE2" ${S} stroke-linejoin="round"/><path d="M50 106 L42 128 M70 106 L78 128" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><circle cx="40" cy="144" r="16" fill="none" stroke="${INK}" stroke-width="13"/><circle cx="40" cy="144" r="16" fill="none" stroke="#E8573A" stroke-width="7"/><circle cx="80" cy="144" r="16" fill="none" stroke="${INK}" stroke-width="13"/><circle cx="80" cy="144" r="16" fill="none" stroke="#E8573A" stroke-width="7"/><circle cx="60" cy="88" r="30" fill="#FFC845" ${S}/>` + face(60, 84, 20) },
  glue: { name: '쫀쫀이', item: '풀', color: '#1E9E7A', line: '끈기 대장. 끝까지 딱 붙어서 응원해요.',
    art: () => sprout(52) + `<path d="M36 68 C36 46 84 46 84 68 Z" fill="#FFFFFF" ${S} stroke-linejoin="round"/><rect x="32" y="64" width="56" height="94" rx="10" fill="#1E9E7A" ${S}/><rect x="32" y="78" width="56" height="48" fill="#FFFFFF" ${S}/><rect x="28" y="142" width="64" height="18" rx="6" fill="#17806A" ${S}/>` + face(60, 96, 19) },
  ruler: { name: '재미', item: '자', color: '#E8573A', line: '길이 재기, 크기 비교라면 나한테 맡겨요.',
    art: () => sprout(38) + `<rect x="38" y="36" width="48" height="128" rx="8" fill="#FF8A6B" ${S}/><path d="${[50, 60, 70, 80, 90, 100, 110, 120, 130, 140, 150].map((y, i) => `M38 ${y} H${i % 5 === 0 ? 52 : 46}`).join(' ')}" stroke="${INK}" stroke-width="2.5"/>` + face(63, 84, 15) },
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
