// crayon doodles per subject, drawn in a 40x40 box
const D = {
  plus: 'M20 6 V34 M6 20 H34', minus: 'M6 20 H34', eq: 'M6 14 H34 M6 26 H34',
  one: 'M14 10 L22 4 V36', two: 'M8 12 C8 2 32 2 32 12 C32 22 8 28 8 36 H32',
  three: 'M8 6 H30 L19 17 C29 16 33 22 33 27 C33 38 17 40 8 33',
  star: 'M20 3 L24.5 14 L36 14.5 L27 22 L30 34 L20 27 L10 34 L13 22 L4 14.5 L15.5 14 Z',
  g: 'M6 8 H32 V36', n: 'M8 6 V32 H34', o: 'M8 20 a12 12 0 1 0 24 0 a12 12 0 1 0 -24 0',
  h: 'M15 4 H25 M8 12 H32 M10 27 a10 8 0 1 0 20 0 a10 8 0 1 0 -20 0',
  ga: 'M4 8 H19 C19 20 14 30 5 36 M28 4 V38 M28 20 H36',
  a: 'M30 14 V34 M30 24 a9 9 0 1 1 -18 0 a9 9 0 1 1 18 0', b: 'M10 4 V34 M10 25 a9 9 0 1 1 18 0 a9 9 0 1 1 -18 0',
  c: 'M30 16 C24 8 8 10 8 24 C8 38 24 40 30 32', A: 'M6 36 L20 4 L34 36 M11 24 H29',
  ren: 'M20 4 C18 20 12 30 4 36 M20 18 C24 26 30 32 36 36', shan: 'M20 4 V34 M6 14 V34 H34 V14',
  mu: 'M4 14 H36 M20 4 V38 M20 14 C16 24 10 30 4 34 M20 14 C24 24 30 30 36 34', yi: 'M4 20 H36',
  four: 'M26 36 V4 L6 26 H34', five: 'M30 5 H12 L10 18 C22 14 32 20 32 27 C32 38 16 40 9 33', times: 'M8 8 L32 32 M32 8 L8 32', div: 'M6 20 H34 M20 9 h0.1 M20 31 h0.1',
  dg: 'M32 6 H8 V34 H32', rieul: 'M7 5 H31 V16 H9 V30 H33', mieum: 'M8 6 H32 V34 H8 Z', na: 'M6 6 V32 H20 M28 4 V38 M28 20 H36',
  B: 'M10 4 V36 H22 C32 36 32 20 22 20 H10 M10 4 H20 C29 4 29 20 20 20', e: 'M10 24 H30 C30 14 22 10 18 10 C12 10 8 16 8 24 C8 32 14 36 20 36 C25 36 28 34 30 31', dl: 'M28 4 V34 M28 25 a9 9 0 1 0 -18 0 a9 9 0 1 0 18 0',
  ri: 'M10 4 V36 M10 4 H30 V36 M10 20 H30 M10 36 H30', yue: 'M12 4 V28 C12 34 10 36 6 38 M12 4 H30 V38 L26 36 M12 15 H30 M12 26 H30', da: 'M4 14 H36 M20 4 C20 20 14 30 4 38 M20 16 C24 28 30 34 36 38', kou: 'M8 8 V34 M8 8 H32 V34 M8 34 H32',
  spiral: 'M20 20 m-2 0 a2 2 0 1 1 4 0 a6 6 0 1 1 -10 0 a10 10 0 1 1 18 0', heart: 'M20 34 C4 22 6 8 14 8 C18 8 20 12 20 14 C20 12 22 8 26 8 C34 8 36 22 20 34 Z',
};
const SETS = { ma: ['plus', 'two', 'eq', 'three', 'four', 'one', 'minus', 'five', 'times', 'div', 'one', 'plus'], ko: ['g', 'ga', 'o', 'h', 'dg', 'n', 'rieul', 'mieum', 'na', 'g', 'o', 'n'], en: ['A', 'b', 'c', 'a', 'B', 'e', 'dl', 'c', 'A', 'a', 'b', 'e'], ha: ['ren', 'shan', 'mu', 'yi', 'ri', 'yue', 'da', 'kou', 'ren', 'mu', 'yi', 'shan'] };
// spots: [x, y, scale, rotate] in card coordinates
function doodleSvg(W, H, spots) {
  const groups = Object.entries(SETS).map(([k, names]) => `<g class="{{dd_${k}}}">` + spots.map(([x, y, sc, r], i) => `<g class="dz dz${i % 3}" style="animation-delay: -${((i * 0.73) % 3).toFixed(2)}s"><path transform="translate(${x} ${y}) rotate(${r}) scale(${sc}) translate(-20 -20)" d="${D[names[i % names.length]]}"/></g>`).join('') + '</g>').join('');
  return `<svg class="doodles" aria-hidden="true" style="position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 0" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><defs><filter id="crayon" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3.2" xChannelSelector="R" yChannelSelector="G"/></filter></defs><g filter="url(#crayon)" fill="none" stroke="#FFFFFF" stroke-opacity=".45" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke">${groups}</g></svg>`;
}
const CSS = `.dz{transform-box:fill-box;transform-origin:50% 50%;animation-timing-function:ease-in-out;animation-iteration-count:infinite}.dz0{animation-name:dzFloat;animation-duration:3.2s}.dz1{animation-name:dzWig;animation-duration:2.6s}.dz2{animation-name:dzPuff;animation-duration:3.6s}@keyframes dzFloat{0%,100%{transform:translate(0,0) rotate(-4deg)}50%{transform:translate(0,-8px) rotate(4deg)}}@keyframes dzWig{0%,100%{transform:rotate(-10deg)}50%{transform:rotate(10deg)}}@keyframes dzPuff{0%,100%{transform:scale(1)}50%{transform:scale(1.15) translate(3px,-3px)}}@media (prefers-reduced-motion: reduce){.dz{animation:none}}.dd{display:none}.dd.on{display:inline;animation:ddIn .7s ease both}@keyframes ddIn{from{opacity:0}to{opacity:1}}`;
module.exports = { doodleSvg, CSS };
