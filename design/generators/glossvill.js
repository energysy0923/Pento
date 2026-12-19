// 숫자 마을(홈 도착 장면)의 그림을 광택 스타일로 다시 칠한다.
// 움직임(class)·누르는 곳·기차 도착·걸어 들어가기는 그대로 두고, 그림만 바꾼다:
// 하늘·언덕·해·구름·길·빵집·퍼즐 탑·이름표·표지판·나무·꽃·숫자 친구·기찻길.
//   node design/generators/glossvill.js design/screens/Home.dc.html design/screens/PhoneHome.dc.html
const fs = require('fs');

const hex6 = (h) => (h.length === 4 ? '#' + [...h.slice(1)].map((c) => c + c).join('') : h).toUpperCase();
const mix = (h, t, k) => { const a = hex6(h), b = hex6(t); const c = [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k)); return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase(); };
const light = (h, k = 0.35) => mix(h, '#FFFFFF', k);
const dark = (h, k = 0.2) => mix(h, '#000000', k);

// the village block: <div class="village"> … </div>
function villageRange(s) {
  const i = s.indexOf('<div class="village">');
  if (i < 0) throw new Error('no village');
  const re = /<(\/?)div\b[^>]*>/g; re.lastIndex = i; let d = 0, m;
  while ((m = re.exec(s))) { d += m[1] ? -1 : 1; if (d === 0) return [i, m.index + m[0].length]; }
  throw new Error('unclosed village');
}

// top-level children of the element that starts at `from`
function kids(s, from) {
  const out = []; const re = /<(\/?)([a-zA-Z][\w-]*)([^>]*?)(\/?)>/g; re.lastIndex = s.indexOf('>', from) + 1; let d = 0, cs = -1, m;
  while ((m = re.exec(s))) {
    if (m[1]) { if (d === 0) return out; d--; if (d === 0) out.push([cs, m.index + m[0].length]); }
    else if (m[4] === '/') { if (d === 0) out.push([m.index, m.index + m[0].length]); }
    else { if (d === 0) cs = m.index; d++; }
  }
  return out;
}

const PZC = ['#5BC0EB', '#FF8A6B', '#A6D84A', '#FFC845', '#B79CF0', '#FF9EC4'];
const gid = (c) => 'gvP' + hex6(c).slice(1);
const DEFS = `<linearGradient id="gvSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8FD3FF"/><stop offset=".55" stop-color="#CFEEFF"/><stop offset="1" stop-color="#F0FAFF"/></linearGradient>
<linearGradient id="gvHillB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C6EE8A"/><stop offset="1" stop-color="#97D45C"/></linearGradient>
<linearGradient id="gvHillF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A6E26E"/><stop offset="1" stop-color="#6CC046"/></linearGradient>
<radialGradient id="gvSunHalo"><stop offset=".55" stop-color="#FFF6B8" stop-opacity=".9"/><stop offset="1" stop-color="#FFF6B8" stop-opacity="0"/></radialGradient>
<radialGradient id="gvSun" cx=".38" cy=".32"><stop offset="0" stop-color="#FFF3A6"/><stop offset=".6" stop-color="#FFD94A"/><stop offset="1" stop-color="#FFB82E"/></radialGradient>
<linearGradient id="gvWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFBF0"/><stop offset="1" stop-color="#FBE6C2"/></linearGradient>
<linearGradient id="gvRoof" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F2A86A"/><stop offset="1" stop-color="#D47A3A"/></linearGradient>
<linearGradient id="gvAwn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E9B27A"/><stop offset="1" stop-color="#C9874B"/></linearGradient><linearGradient id="gvAwnW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#EEF4F2"/></linearGradient>
<linearGradient id="gvGlass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D9F2FF"/><stop offset="1" stop-color="#B2E0F7"/></linearGradient>
<linearGradient id="gvDoor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C98A58"/><stop offset="1" stop-color="#9C6238"/></linearGradient>
<linearGradient id="gvWood" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#C98A58"/><stop offset="1" stop-color="#9C6238"/></linearGradient>
<radialGradient id="gvBun" cx=".4" cy=".3"><stop offset="0" stop-color="#FFD08A"/><stop offset=".7" stop-color="#F2A94E"/><stop offset="1" stop-color="#DE8A35"/></radialGradient>
<radialGradient id="gvTree" cx=".38" cy=".3"><stop offset="0" stop-color="#A6E879"/><stop offset="1" stop-color="#4DAA3A"/></radialGradient>
<radialGradient id="gvApple" cx=".35" cy=".3"><stop offset="0" stop-color="#FF8A80"/><stop offset="1" stop-color="#E0403A"/></radialGradient>
<linearGradient id="gvSign" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7FD3FF"/><stop offset="1" stop-color="#2E9BE0"/></linearGradient>
${PZC.map((c) => `<linearGradient id="${gid(c)}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${light(c, 0.3)}"/><stop offset="1" stop-color="${dark(c, 0.06)}"/></linearGradient>`).join('')}`;

// a soft white cloud, drawn in the old cloud's 0..98 × 0..40 box
const CLOUD = `<g transform="translate(48 38) scale(.78)"><ellipse cx="0" cy="6" rx="62" ry="10" fill="#9CCBEA" opacity=".22"/><path d="M-60 0 C-66 -20 -44 -32 -28 -24 C-22 -44 8 -50 18 -30 C30 -40 56 -34 56 -14 C70 -12 70 4 56 4 H-52 C-64 4 -66 2 -60 0 Z" fill="#FFFFFF"/><path d="M-40 -18 C-34 -26 -26 -28 -18 -26" stroke="#E6F3FC" stroke-width="5" fill="none" stroke-linecap="round"/></g>`;

const SUN = `<circle r="84" fill="url(#gvSunHalo)"/><g class="vrays">${Array.from({ length: 10 }, (_, i) => `<rect x="-5.5" y="-82" width="11" height="18" rx="5.5" fill="#FFD44D" transform="rotate(${i * 36})"/>`).join('')}</g>
<circle r="52" fill="url(#gvSun)"/><path d="M-32 -26 C-22 -38 -10 -43 4 -43" stroke="#FFFFFF" stroke-opacity=".75" stroke-width="8" fill="none" stroke-linecap="round"/>
<g class="jeye"><circle cx="-16" cy="-4" r="5.5" fill="#6B3A1E"/><circle cx="-14.3" cy="-6" r="2" fill="#FFFFFF"/></g><g class="jeye"><circle cx="16" cy="-4" r="5.5" fill="#6B3A1E"/><circle cx="17.7" cy="-6" r="2" fill="#FFFFFF"/></g>
<path d="M-10 10 Q0 19 10 10" stroke="#6B3A1E" stroke-width="3.6" fill="none" stroke-linecap="round"/><ellipse cx="-27" cy="9" rx="8" ry="4.5" fill="#FF9A7A" opacity=".6"/><ellipse cx="27" cy="9" rx="8" ry="4.5" fill="#FF9A7A" opacity=".6"/>`;

const TREE = `<ellipse cx="0" cy="3" rx="40" ry="7" fill="#2E6B2A" opacity=".2"/><rect x="-9" y="-60" width="18" height="62" rx="8" fill="url(#gvWood)"/><g class="vtree"><circle cx="0" cy="-96" r="54" fill="url(#gvTree)"/><path d="M-36 -116 C-30 -134 -14 -144 4 -144" stroke="#FFFFFF" stroke-opacity=".45" stroke-width="9" fill="none" stroke-linecap="round"/>${[[-24, -96], [18, -118], [24, -80], [-6, -70]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="8" fill="url(#gvApple)"/><circle cx="${a - 2.5}" cy="${b - 2.5}" r="2.4" fill="#FFFFFF" opacity=".7"/>`).join('')}</g>`;

const flower = (c) => `<path d="M0 0 V-16" stroke="#5DA632" stroke-width="3" stroke-linecap="round"/>${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-26" rx="5.5" ry="7" fill="${c}" transform="rotate(${a} 0 -18)"/>`).join('')}<circle cx="0" cy="-18" r="4.5" fill="#FFE066"/><circle cx="-1.5" cy="-19.5" r="1.5" fill="#FFFFFF" opacity=".7"/>`;

// strip the soft "edge" strokes glossdc left on filled shapes; drop the thin underlays it left under coloured lines
function flatten(t) {
  t = t.replace(/<path[^>]*fill="none"[^>]*stroke="rgba\(160, 110, 60, \.28\)"[^>]*\/>/g, '');
  t = t.replace(/<path[^>]*stroke="rgba\(160, 110, 60, \.28\)"[^>]*fill="none"[^>]*\/>/g, '');
  t = t.replace(/<(rect|circle|ellipse|path|polygon)\b([^>]*)>/g, (tag, el, attrs) => {
    if (/stroke-dasharray/.test(attrs) || /fill="none"/.test(attrs) || !/\sfill="/.test(attrs)) return tag;
    if (!/stroke-width="(2\.6|2\.5|3|4)"/.test(attrs) || /stroke="#3B2A1E"/.test(attrs)) return tag;
    return tag.replace(/\s(stroke|stroke-width|stroke-linejoin|stroke-linecap)="[^"]*"/g, '');
  });
  return t;
}

function glossvill(src) {
  const [a, b] = villageRange(src);
  let v = src.slice(a, b);
  const svgAt = v.indexOf('<svg class="vsvg"');
  const parts = kids(v, svgAt);
  const rep = []; // [start, end, text]
  const piece = (i) => v.slice(parts[i][0], parts[i][1]);
  let hills = 0, flowers = ['#FF9DB0', '#FFE066', '#C49BFF', '#FF9DB0', '#FFFFFF', '#FF9DB0', '#C49BFF'], fl = 0;
  parts.forEach(([s0, e0], i) => {
    let t = piece(i);
    if (/^<defs>/.test(t)) t = t.replace('</defs>', DEFS + '</defs>');
    else if (/^<rect x="0" y="0" width="1180" height="820" fill="url\(#vsky\)"/.test(t)) t = t.replace('url(#vsky)', 'url(#gvSky)');
    else if (/^<g transform="translate\([\d. ]+\) scale\([\d.]+\)"><g class="vrays">/.test(t)) t = t.replace(/^(<g transform="[^"]*">)[\s\S]*<\/g>$/, `$1${SUN}</g>`);
    else if (/^<g class="vcloud/.test(t)) t = t.replace(/(<g transform="translate\([^"]*\) scale\([^"]*\)">)[\s\S]*?(<\/g><\/g>)$/, `$1${CLOUD}$2`);
    else if (/^<path d="M-10 \d+ Q/.test(t) && /V820 H-10 Z/.test(t)) {
      const front = hills++ > 0;
      t = t.replace(/fill="#[0-9A-Fa-f]{6}"[^/]*\/>/, `fill="url(#${front ? 'gvHillF' : 'gvHillB'})"/>`);
      if (front) { const d = /d="([^"]*)"/.exec(t)[1].replace(/ V820 H-10 Z$/, ''); t += `<path d="${d}" stroke="#FFFFFF" stroke-opacity=".35" stroke-width="6" fill="none"/>`; }
    }
    else if (/^<path d="M640 [^"]*" fill="none" stroke="rgba\(160, 110, 60, \.28\)"/.test(t)) {
      const stem = /^<path d="M640 726/.test(t);
      t = t.replace(/stroke="rgba\(160, 110, 60, \.28\)" stroke-width="2\.6"/, `stroke="#E9C886" stroke-width="${stem ? 52 : 40}"`);
    }
    else if (/^<path d="M640 [^"]*" fill="none" stroke="#F3DDA8"/.test(t)) {
      const stem = /stroke-width="34"/.test(t);
      t = t.replace(/stroke="#F3DDA8" stroke-width="\d+"/, `stroke="#FCEBC4" stroke-width="${stem ? 44 : 32}"`);
    }
    else if (/^<ellipse cx="\d+" cy="\d+" rx="4" ry="2\.5" fill="#D9B97A"/.test(t)) t = t.replace('#D9B97A', '#EFD39A');
    else if (/class="vpick vp-op"/.test(t)) {
      t = flatten(t)
        .replace(/(<rect x="0" y="-150" width="236" height="150") fill="#FFF1C9"\/>/, '$1 rx="10" fill="url(#gvWall)"/><rect x="6" y="-146" width="10" height="140" rx="5" fill="#FFFFFF" opacity=".55"/>')
        .replace(/(<path d="M-10 -146 L18 -184 H218 L246 -146 Z") fill="#C98A5A"\/>/, '$1 fill="url(#gvRoof)"/><path d="M4 -156 L22 -177 H90" stroke="#FFFFFF" stroke-opacity=".45" stroke-width="5" fill="none" stroke-linecap="round"/>')
        .replace(/(<path d="M[\d.-]+ -144 h41\.3[^"]*") fill="#FF8FA3"/g, '$1 fill="url(#gvAwn)"')
        // 차양: 셈 빵집 과목 화면과 같은 캐러멜·하양 줄무늬 (2026-12-19)
        .replace(/(<path d="M[\d.-]+ -144 h41\.3[^"]*") fill="#FFFFFF"/g, '$1 fill="url(#gvAwnW)"')
        .replace(/(<rect x="16" y="-104" width="120" height="70" rx=")8(") fill="#DFF3FF"\/>/, '$112$2 fill="url(#gvGlass)"/>')
        .replace('<path d="M22 -52 H130" stroke="#B07A4F" stroke-width="5"/>', '<rect x="22" y="-55" width="108" height="7" rx="3.5" fill="#E8B57A"/>')
        .replace(/(class="vdoor" d="[^"]*") fill="#8B5A3C"/, '$1 fill="url(#gvDoor)"')
        .replace(/<ellipse rx="13" ry="10" fill="#F2B45A"\/>/g, '<ellipse rx="13" ry="10" fill="url(#gvBun)"/><ellipse cx="-4" cy="-4" rx="5" ry="2.4" fill="#FFFFFF" opacity=".55"/>')
        .replace(/<ellipse cx="0" cy="0" rx="22" ry="18" fill="#F2B45A"\/>/, '<ellipse cx="0" cy="0" rx="22" ry="18" fill="url(#gvBun)"/>')
        .replace(/<ellipse rx="13" ry="10" fill="#E9A04B" stroke="#24304A" stroke-width="3"\/>/, '<ellipse rx="13" ry="10" fill="#E9A04B"/>')
        .replace(/(<rect x="-4" y="-242" width="244" height="50" rx="14" fill="#FFFFFF"\/>)/, '<rect x="-4" y="-237" width="244" height="50" rx="14" fill="#2B3560" opacity=".12"/>$1')
        .replace(/(<rect x="-52" y="-26" width="104" height="44" rx="22" fill="#FFFFFF"\/>)/, '<rect x="-52" y="-22" width="104" height="44" rx="22" fill="#2B3560" opacity=".12"/>$1');
    }
    else if (/class="vpick vp2"/.test(t)) {
      t = flatten(t);
      PZC.forEach((c) => { t = t.replace(new RegExp(`(<(?:rect|circle|path)[^>]*?) fill="${c}"`, 'g'), `$1 fill="url(#${gid(c)})"`); });
      // a shine on every whole block
      t = t.replace(/<rect x="(-?\d+)" y="(-?\d+)" width="56" height="56" rx="4" fill="url\(#gvP[0-9A-F]+\)"\/>/g, (m, x, y) => `${m.replace('rx="4"', 'rx="8"')}<rect x="${+x + 7}" y="${+y + 6}" width="26" height="8" rx="4" fill="#FFFFFF" opacity=".45"/>`);
      t = t.replace(/(class="vdoor" d="[^"]*") fill="#8B5A3C"/, '$1 fill="url(#gvDoor)"')
        .replace(/ fill="#8E57C8" stroke="#24304A" stroke-width="4"/, ' fill="#9A63F2"')
        .replace('<path d="M0 -227 V-296" stroke="#3B2A1E" stroke-width="4" stroke-linecap="round"/>', '<path d="M0 -227 V-296" stroke="#C99A62" stroke-width="5" stroke-linecap="round"/>')
        .replace(/(<rect x="-52" y="-26" width="104" height="44" rx="22" fill="#FFFFFF"\/>)/, '<rect x="-52" y="-22" width="104" height="44" rx="22" fill="#2B3560" opacity=".12"/>$1');
    }
    else if (/^<g transform="translate\(\d+ \d+\)"><g class="vptr/.test(t)) {
      t = flatten(t).replace(/(<path d="M0 0 L(-?)22[^"]*") fill="#FFC845"\/>/, (m, p) => `${p} fill="#E39A00" transform="translate(0 3)"/>${p} fill="#FFC845"/>`);
    }
    else if (/^<g transform="translate\(\d+ \d+\)"><g class="vboing/.test(t)) {
      t = flatten(t).replace(/<rect x="(-5\d)" y="-21" width="(\d+)" height="42" rx="21" fill="(#[0-9A-F]{6})"\/>/, (m, x, w, c) => `<rect x="${x}" y="-17" width="${w}" height="42" rx="21" fill="${dark(c, 0.18)}"/><rect x="${x}" y="-21" width="${w}" height="42" rx="21" fill="${c}"/>`)
        .replace(/ stroke="rgba\(120, 60, 20, \.22\)" stroke-width="3" paint-order="stroke" stroke-linejoin="round"/, '');
    }
    else if (/^<g transform="translate\(28 610\)">/.test(t)) {
      t = `<g transform="translate(28 610)"><rect x="36" y="0" width="12" height="80" rx="5" fill="url(#gvWood)"/><rect x="126" y="0" width="12" height="80" rx="5" fill="url(#gvWood)"/>`
        + `<rect x="18" y="-44" width="138" height="62" rx="31" fill="#1C78B8"/><rect x="18" y="-48" width="138" height="62" rx="31" fill="url(#gvSign)"/><rect x="34" y="-43" width="106" height="14" rx="7" fill="#FFFFFF" opacity=".4"/>`
        + `<text x="87" y="-6" text-anchor="middle" font-size="27" fill="#FFFFFF" class="h">숫자 마을</text></g>`;
    }
    else if (/^<g transform="translate\(1098 700\)">/.test(t)) t = `<g transform="translate(1098 704) scale(.8)">${TREE}</g>`;
    else if (/^<g transform="translate\(\d+ \d+\)"><path d="M0 0 V-14" stroke="#3B2A1E" stroke-width="3"\/>/.test(t)) t = t.replace(/^(<g transform="translate\(\d+ \d+\))">[\s\S]*<\/g>$/, `$1 scale(.8)">${flower(flowers[fl++ % flowers.length])}</g>`);
    else if (/^<g class="vplay">/.test(t)) {
      t = flatten(t).replace(/<path d="([^"]*)" stroke="(#[0-9A-Fa-f]{6})" stroke-width="([\d.]+)" fill="none" stroke-linecap="round" stroke-linejoin="round"\/>/g, (m, d, c, w) => {
        w = +w; if (w < 8) return m;
        return `<path d="${d}" stroke="${dark(c, 0.16)}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 1.6)"/>${m.replace(c, light(c, 0.12))}<path d="${d}" stroke="#FFFFFF" stroke-opacity=".4" stroke-width="${(w * 0.26).toFixed(1)}" fill="none" stroke-linecap="round" stroke-linejoin="round" transform="translate(${(-w * 0.14).toFixed(1)} ${(-w * 0.16).toFixed(1)})"/>`;
      });
    }
    else if (/^<rect x="-10" y="722" width="1200" height="110"/.test(t)) t = '<rect x="-10" y="722" width="1200" height="110" fill="#EBC58C"/><rect x="-10" y="722" width="1200" height="6" fill="#F6DCAF"/>';
    else if (/^<rect x="-?\d+" y="736" width="16" height="34" rx="3" fill="#B07A4F"/.test(t)) t = flatten(t).replace('fill="#B07A4F"', 'fill="#C99566"').replace('rx="3"', 'rx="5"');
    else if (/^<path d="M-10 744 H1190 M-10 764 H1190"/.test(t)) t = '<path d="M-10 744 H1190 M-10 764 H1190" stroke="#B9C2D0" stroke-width="6" stroke-linecap="round"/><path d="M-10 742.5 H1190 M-10 762.5 H1190" stroke="#FFFFFF" stroke-opacity=".7" stroke-width="2"/>';
    else if (/^<path class="vtw"/.test(t)) t = flatten(t);
    else if (/^<g class="vw|^<g transform="translate\(262 590\.6\)/.test(t)) t = flatten(t);
    if (t !== piece(i)) rep.push([s0, e0, t]);
  });
  for (const [s0, e0, t] of rep.reverse()) v = v.slice(0, s0) + t + v.slice(e0);
  return { out: src.slice(0, a) + v + src.slice(b), n: rep.length };
}

module.exports = { glossvill };
if (require.main === module) {
  for (const f of process.argv.slice(2)) {
    const { out, n } = glossvill(fs.readFileSync(f, 'utf8'));
    fs.writeFileSync(f, out);
    console.log(f, n, 'parts redrawn');
  }
}
