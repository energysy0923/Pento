// Turns an older ink-outline design screen (.dc.html) into the glossy style, in place.
//   node design/generators/glossdc.js design/screens/Home.dc.html [more files…]
// - an outline (#1F2A44) on a coloured shape becomes a soft edge in that shape's own colour (white shapes: pale warm edge)
// - CSS/inline borders in navy become transparent (layout stays the same), navy hard shadows become soft
// - text outlines are softened, Do Hyeon becomes Jua
// - old friend drawings (120×170) are swapped for the glossy friends from chars.js
const fs = require('fs');
const { CH } = require('./chars.js');

const INK = '#1F2A44';
const shade = (hex, f) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * f).toString(16).padStart(2, '0')).join('');
const bright = (hex) => [1, 3, 5].reduce((a, i) => a + parseInt(hex.slice(i, i + 2), 16), 0) / 3;
const hex6 = (c) => (/^#[0-9a-f]{3}$/i.test(c) ? '#' + c.slice(1).split('').map((x) => x + x).join('') : c);

// which friend an old drawing is, by its body colour
const SIGN = [['scissors', '#E8573A" stroke-width="7"'], ['eraser', '#3A6FE0'], ['glue', '#1E9E7A'], ['ruler', '#FF8A6B'], ['pento', '#5CC08A']];
function swapFriends(s) {
  return s.replace(/(<svg class="body"[^>]*viewBox="0 0 120 170"[^>]*>)([\s\S]*?)(<\/svg>)/g, (all, a, inner, c) => {
    if (!inner.includes(INK) || inner.includes('{{')) return all; // already glossy, or filled by the app
    const k = (SIGN.find(([, sig]) => inner.includes(sig)) || [])[0];
    return k ? a + CH[k].art() + c : all;
  });
}

function tagPass(tag) {
  if (!tag.includes(INK) || /^<\/?(style|script)/.test(tag)) return tag;
  const isText = /^<(text|tspan)\b/.test(tag);
  if (isText) return tag.replace(/stroke="#1F2A44"/g, 'stroke="rgba(120, 60, 20, .22)"').replace(/fill="#1F2A44"/g, 'fill="#2B3560"');
  const fm = /\sfill="(#[0-9A-Fa-f]{3,6})"/.exec(tag);
  if (/stroke="#1F2A44"/.test(tag)) {
    let edge;
    if (fm && fm[1] !== INK) { const f = hex6(fm[1]); edge = bright(f) > 225 ? '#EADCC8' : shade(f, 0.74); }
    else {
      const w = +((/stroke-width="([\d.]+)"/.exec(tag) || [])[1] || 1);
      const shape = /^<(rect|circle|ellipse|polygon)\b/.test(tag);
      // a frame around a shape, or a thick underlay drawn under a coloured line: soft warm edge. a thin line (mouth, string): dark brown
      edge = shape || w >= 5 || !/fill="none"|^<(path|line|polyline)\b/.test(tag) ? 'rgba(160, 110, 60, .28)' : '#3B2A1E';
    }
    tag = tag.replace(/stroke="#1F2A44"/, `stroke="${edge}"`);
    if (edge !== '#3B2A1E') tag = tag.replace(/stroke-width="([\d.]+)"/, (_m, w) => `stroke-width="${Math.min(+w, 2.6)}"`);
  }
  return tag.replace(/fill="#1F2A44"/g, 'fill="#2E2A3A"').split(INK).join('#3B2A1E');
}

function cssPass(css) {
  return css
    .replace(/(border(?:-(?:top|bottom|left|right))?\s*:\s*[\d.]+px\s+(?:solid|dashed)\s+)#1F2A44/gi, '$1transparent')
    .replace(/(box-shadow\s*:[^;"]*?)#1F2A44/gi, '$1rgba(43, 53, 96, .16)')
    .replace(/(text-shadow\s*:[^;"]*?)#1F2A44/gi, '$1rgba(43, 53, 96, .2)')
    .replace(/-webkit-text-stroke\s*:\s*[\d.]+px\s+#1F2A44/gi, '-webkit-text-stroke: 0px transparent')
    .replace(/'Do Hyeon'/g, "'Jua'").replace(/family=Do\+Hyeon/g, 'family=Jua')
    .replace(/stroke\s*:\s*#1F2A44/gi, 'stroke:#3B2A1E')
    .replace(/#1F2A44/gi, '#2B3560');
}

function glossdc(src) {
  let s = swapFriends(src);
  // markup: per-tag pass, then inline style attributes and <style> blocks get the CSS pass
  s = s.replace(/<style>([\s\S]*?)<\/style>/g, (_a, css) => `<style>${cssPass(css)}</style>`);
  s = s.replace(/<[a-zA-Z][^>]*>/g, (tag) => tagPass(tag.replace(/style="([^"]*)"/g, (_a, st) => `style="${cssPass(st)}"`)));
  s = s.replace(/'Do Hyeon'/g, "'Jua'").replace(/family=Do\+Hyeon/g, 'family=Jua');
  return s;
}

module.exports = { glossdc, swapFriends, cssPass };
if (require.main === module) {
  for (const f of process.argv.slice(2)) {
    const a = fs.readFileSync(f, 'utf8'), b = glossdc(a);
    fs.writeFileSync(f, b);
    console.log(f, (a.match(/#1F2A44/gi) || []).length, '->', (b.match(/#1F2A44/gi) || []).length, 'navy left');
  }
}
