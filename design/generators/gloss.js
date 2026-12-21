// 새 광택 스타일 공통 그림: 굵은 남색 선 없이 색 면 + 그라데이션 + 반짝임.
// 그라데이션은 화면마다 한 번만 DEFS로 넣고, 그림은 id로 가져다 씀.

const DEFS = `<svg width="0" height="0" style="position: absolute" aria-hidden="true"><defs>
<linearGradient id="gCrust" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F7B866"/><stop offset="1" stop-color="#D98030"/></linearGradient>
<linearGradient id="gCrumb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF8E4"/><stop offset="1" stop-color="#FBE0AA"/></linearGradient>
<linearGradient id="pLeaf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BDEB62"/><stop offset="1" stop-color="#78C23A"/></linearGradient>
<linearGradient id="pCap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFC9C2"/><stop offset="1" stop-color="#F2958C"/></linearGradient>
<linearGradient id="pBand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F4F6FA"/><stop offset="1" stop-color="#BFC7D4"/></linearGradient>
<linearGradient id="pBody" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#86DEAE"/><stop offset=".55" stop-color="#5CC08A"/><stop offset="1" stop-color="#3FA46E"/></linearGradient>
<linearGradient id="pWood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FBE3BA"/><stop offset="1" stop-color="#E8BC80"/></linearGradient>
<linearGradient id="pHat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#E6E9F2"/></linearGradient>
</defs></svg>`;

// ------------------------------------------------------------------ toast friend (bottom centre at 0,0, about 124 × 118)
// 2026-12-21: 식빵 얼굴 = 보상 빵 친구 얼굴 (breadgloss.js face, 펜토 눈 C안 0.85배)
const BG = require('./breadgloss.js');
const SL = 'M-40 0 V-50 C-56 -54 -58 -84 -36 -90 C-22 -102 22 -102 36 -90 C58 -84 56 -54 40 -50 V0 Z';
const SLI = 'M-32 -8 V-55 C-45 -58 -47 -79 -30 -83 C-18 -93 18 -93 30 -83 C47 -79 45 -58 32 -55 V-8 Z';
const toastG = (o = {}) => `<ellipse cx="0" cy="3" rx="46" ry="6" fill="#A0622A" opacity=".18"/>
<path d="${SL}" fill="url(#gCrust)"/><path d="${SLI}" fill="url(#gCrumb)"/>
<path d="M-44 -70 C-46 -82 -36 -90 -26 -93" stroke="#FFFFFF" stroke-opacity=".7" stroke-width="5" fill="none" stroke-linecap="round"/>
<ellipse cx="18" cy="-74" rx="3" ry="2" fill="#F0CC8A"/><ellipse cx="-17" cy="-24" rx="3" ry="2" fill="#F0CC8A"/>
${o.wow ? `<g class="bwow">${BG.face(0, -50)}</g>` : BG.face(0, -50)}`;
/** a toast as an <svg> box of width w (height follows), placed absolutely at x,y (top-left) */
const toast = (x, y, w, o = {}) => `<svg class="${o.cls || 'tb'}" viewBox="-62 -110 124 118" width="${w}" height="${Math.round(w * 118 / 124)}" aria-hidden="true" style="position: absolute; left: ${x}px; top: ${y}px; overflow: visible;${o.style || ''}${o.d != null ? ` --d: ${o.d}s;` : ''}">${toastG(o)}</svg>`;

// ------------------------------------------------------------------ loaf (bottom centre at 0,0, about 150 × 100)
const loafG = () => `<ellipse cx="0" cy="3" rx="70" ry="7" fill="#A0622A" opacity=".18"/>
<path d="M-66 0 V-52 C-66 -82 -40 -92 -22 -84 C-14 -98 14 -98 22 -84 C40 -92 66 -82 66 -52 V0 Z" fill="url(#gCrust)"/>
<path d="M-58 -58 C-58 -76 -42 -82 -30 -78" stroke="#FFFFFF" stroke-opacity=".6" stroke-width="6" fill="none" stroke-linecap="round"/>
<path d="M-30 -60 L-22 -50 M0 -64 L8 -54 M30 -60 L38 -50" stroke="#B86A24" stroke-width="4" stroke-linecap="round" opacity=".5"/>
${BG.face(0, -30)}`;
const loaf = (x, y, w) => `<svg class="tb" viewBox="-76 -100 152 108" width="${w}" height="${Math.round(w * 108 / 152)}" aria-hidden="true" style="position: absolute; left: ${x}px; top: ${y}px; overflow: visible">${loafG()}</svg>`;

// ------------------------------------------------------------------ Pento, glossy (viewBox 0 0 120 170), optional chef hat
const pentoG = (hat) => {
  const E = '#2E2A3A';
  return `<ellipse cx="60" cy="167" rx="26" ry="4" fill="#A0622A" opacity=".16"/>
${hat ? '' : `<path d="M60 34 C60 26 60 20 60 12" stroke="#5DA632" stroke-width="4" fill="none" stroke-linecap="round"/>
<g class="leaf"><path d="M60 20 C50 6 36 8 36 18 C44 24 54 24 60 20 Z" fill="url(#pLeaf)"/><path d="M60 16 C70 2 86 4 86 14 C78 20 66 22 60 16 Z" fill="url(#pLeaf)"/><path d="M44 15 C48 12 52 12 55 15" stroke="#FFFFFF" stroke-opacity=".7" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>`}
<path d="M30 50 V40 Q30 32 38 32 H82 Q90 32 90 40 V50 Z" fill="url(#pCap)"/>
<rect x="30" y="48" width="60" height="11" fill="url(#pBand)"/><path d="M30 52 H90 M30 55.5 H90" stroke="#FFFFFF" stroke-opacity=".8" stroke-width="1.4"/>
<path d="M30 58 H90 V128 H30 Z" fill="url(#pBody)"/>
<rect x="36" y="62" width="7" height="60" rx="3.5" fill="#FFFFFF" opacity=".38"/>
<path d="M34 37 Q36 34 42 34" stroke="#FFFFFF" stroke-opacity=".75" stroke-width="3" fill="none" stroke-linecap="round"/>
<path d="M30 128 L90 128 L60 166 Z" fill="url(#pWood)"/><path d="M30 128 L90 128 L86 133 L34 133 Z" fill="#D9A866" opacity=".45"/>
<path d="M51 155 L69 155 L60 166 Z" fill="${E}"/>
<g class="e-open"><ellipse cx="47" cy="85" rx="9" ry="9.5" fill="#FFFFFF"/><ellipse cx="73" cy="85" rx="9" ry="9.5" fill="#FFFFFF"/><g class="pupil"><circle cx="48" cy="86" r="5.4" fill="${E}"/><circle cx="74" cy="86" r="5.4" fill="${E}"/><circle cx="50" cy="83.6" r="2" fill="#FFFFFF"/><circle cx="76" cy="83.6" r="2" fill="#FFFFFF"/></g></g>
<g class="e-smile" fill="none" stroke="${E}" stroke-width="3.4" stroke-linecap="round"><path d="M40 87 Q47 77 54 87"/><path d="M66 87 Q73 77 80 87"/></g>
<ellipse cx="39" cy="99" rx="6" ry="3.8" fill="#FF9DB0" opacity=".85"/><ellipse cx="81" cy="99" rx="6" ry="3.8" fill="#FF9DB0" opacity=".85"/>
<path class="m-idle" d="M53 98 Q60 105 67 98" stroke="${E}" stroke-width="3" fill="none" stroke-linecap="round"/>
<path class="m-open" d="M51 96 Q60 111 69 96 Z" fill="#8A2F3A"/>
<ellipse class="m-o" cx="60" cy="102" rx="4.3" ry="5.2" fill="${E}"/>
<g class="m-tng"><path d="M49 96 Q60 113 71 96 Z" fill="#8A2F3A"/><ellipse cx="61" cy="105" rx="5" ry="3.2" fill="#FF9DB0"/></g>
<path class="m-oops" d="M53 102 Q57 98 60 102 Q63 106 67 102" stroke="${E}" stroke-width="3" fill="none" stroke-linecap="round"/>
${hat ? `<path d="M34 40 V24 C20 24 18 4 36 6 C40 -10 80 -10 84 6 C102 4 100 24 86 24 V40 Z" fill="url(#pHat)"/><path d="M34 32 H86" stroke="#D5DAE6" stroke-width="2.5"/><path d="M42 10 C46 4 52 2 58 3" stroke="#FFFFFF" stroke-width="3.4" fill="none" stroke-linecap="round"/>` : ''}`;
};
const pento = (x, y, w, o = {}) => `<div class="${o.cls || 'talk'}" style="position: absolute; left: ${x}px; top: ${y}px; width: ${w}px; height: ${Math.round(w * 182 / 120)}px"><svg class="body" width="${w}" height="${Math.round(w * 182 / 120)}" viewBox="0 -12 120 182" aria-hidden="true" style="overflow: visible">${pentoG(o.hat)}</svg></div>`;

// ------------------------------------------------------------------ backgrounds and bits
const paperBg = (pad) => `background-color: #FFF5E2; background-image: linear-gradient(rgba(214, 170, 110, .16) 2px, transparent 2px), linear-gradient(90deg, rgba(214, 170, 110, .16) 2px, transparent 2px); background-size: ${pad ? 44 : 26}px ${pad ? 44 : 26}px`;
const doodle = (x, y, s, rot, kind, col) => {
  const body = {
    whisk: '<path d="M0 0 V70"/><path d="M0 0 C-30 -40 -24 -110 0 -120 C24 -110 30 -40 0 0"/><path d="M0 0 C-12 -40 -10 -100 0 -120 C10 -100 12 -40 0 0"/>',
    wheat: '<path d="M0 60 V-90"/>' + [-60, -30, 0, 30].map((y) => `<path d="M0 ${y} C-22 ${y - 10} -26 ${y - 30} -20 ${y - 38} C-6 ${y - 30} -2 ${y - 14} 0 ${y}"/><path d="M0 ${y} C22 ${y - 10} 26 ${y - 30} 20 ${y - 38} C6 ${y - 30} 2 ${y - 14} 0 ${y}"/>`).join(''),
    crois: '<path d="M-70 10 C-60 -30 -20 -50 0 -50 C20 -50 60 -30 70 10 C40 -6 -40 -6 -70 10 Z"/><path d="M-30 -42 L-22 -6 M0 -50 V-8 M30 -42 L22 -6"/>',
  }[kind];
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" fill="none" stroke="${col}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" opacity=".55">${body}</g>`;
};
/** a glossy candy block button look (inline style) */
const candy = (a, b, d, pad, r = 0.27, h = 100) => `border: none; border-radius: ${Math.round(h * r)}px; background: linear-gradient(180deg, ${a}, ${b}); box-shadow: 0 ${pad ? 8 : 5}px 0 ${d}, 0 ${pad ? 14 : 8}px ${pad ? 22 : 12}px rgba(120, 70, 20, .22); color: #FFFFFF; text-shadow: 0 ${pad ? 3 : 2}px 0 ${d}`;
/** an operator bubble (+ − ×) */
const opBadge = (x, y, s, sym, a, b) => `<span aria-hidden="true" style="position: absolute; left: ${x}px; top: ${y}px; width: ${s}px; height: ${s}px; border-radius: 50%; background: linear-gradient(180deg, ${a}, ${b}); box-shadow: 0 ${Math.max(2, s * 0.08)}px 0 rgba(0, 0, 0, .15); display: flex; align-items: center; justify-content: center; color: #FFFFFF; font: ${Math.round(s * 0.8)}px/1 'Jua', sans-serif">${sym}</span>`;

const CSS = `
.tb{transform-origin:50% 100%;animation:tbbob 2.6s ease-in-out infinite;animation-delay:var(--d,0s)}
@keyframes tbbob{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
.eye{transform-box:fill-box;transform-origin:center;animation:tbblink 4s infinite}
@keyframes tbblink{0%,93%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}
.gl{position:absolute;left:12%;top:8%;width:76%;height:40%;border-radius:999px;background:linear-gradient(180deg,rgba(255,255,255,.55),rgba(255,255,255,0));pointer-events:none}
.gl::before{content:'';position:absolute;left:4%;top:14%;width:14%;height:22%;border-radius:50%;background:#FFFFFF;opacity:.9}
.bub{animation:bubw 2.4s ease-in-out infinite}
@keyframes bubw{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
.bfe{transform-box:fill-box;transform-origin:center;animation:bfblink 4.2s infinite;animation-delay:var(--bd,0s)}
@keyframes bfblink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}
.bfp{animation:bflook 5s ease-in-out infinite;animation-delay:var(--bd,0s)}
@keyframes bflook{0%,18%{transform:translate(0,0)}24%,40%{transform:translate(-2.5px,0)}46%,62%{transform:translate(2.5px,-1px)}68%,84%{transform:translate(0,1.5px)}90%,100%{transform:translate(0,0)}}
.bfm1{animation:bfq1 4.6s infinite;animation-delay:var(--bd,0s)}
.bfm2{opacity:0;animation:bfq2 4.6s infinite;animation-delay:var(--bd,0s)}
.bfm3{opacity:0;animation:bfq3 4.6s infinite;animation-delay:var(--bd,0s)}
@keyframes bfq1{0%,55%{opacity:1}57%,86%{opacity:0}88%,100%{opacity:1}}
@keyframes bfq2{0%,55%{opacity:0}57%,70%{opacity:1}72%,100%{opacity:0}}
@keyframes bfq3{0%,70%{opacity:0}72%,86%{opacity:1}88%,100%{opacity:0}}
.bwow .bfm1{animation:none!important;opacity:0}
.bwow .bfm2{animation:none!important;opacity:1}
.bwow .bfm3{animation:none!important;opacity:0}
@media (prefers-reduced-motion: reduce){.tb,.eye,.bub,.bfe,.bfp,.bfm1,.bfm2,.bfm3{animation:none!important}.bfm2,.bfm3{opacity:0}.bfm1{opacity:1}.bwow .bfm1{opacity:0}.bwow .bfm2{opacity:1}}`;

module.exports = { BG, DEFS, toastG, toast, loafG, loaf, pentoG, pento, paperBg, doodle, candy, opBadge, CSS };
