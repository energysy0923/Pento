// 숫자 마을(Home / PhoneHome 앱 시안)에 글씨 공방을 넣는다: 갈림길 + 작은 공방 건물(누르면 입구로) + "쓰기" 이름표,
// 8·9·10 친구들은 왼쪽 아래로, 공방으로 걸어가는 친구들(셈 빵집 걸음을 갈림길에서 공방 쪽으로 꺾음).
// 이미 넣었으면(id="vpWr") 건너뜀. 그다음: node tools/dc2tsx.mjs Home PhoneHome
const fs = require('fs');
const path = require('path');
const { workshop, wsLabel, move7, move8 } = require('./writing.js');
const OUT = path.join(__dirname, '..', 'screens');

function closeG(s, b) { const re = /<(\/?)g\b[^>]*>/g; re.lastIndex = b; let d = 0, m; while ((m = re.exec(s))) { d += m[1] ? -1 : 1; if (d === 0) return m.index + m[0].length; } return -1; }

function patch(file, phone) {
  const fp = path.join(OUT, file);
  let s = fs.readFileSync(fp, 'utf8');
  if (s.includes('id="vpWr"')) { console.log('skip (already has workshop)', file); return; }
  const gx = 588, gy = phone ? 512 : 500;
  const C = [[640, 652], [628, 606], [gx + 6, gy + 66], [gx, gy + 4]];
  const road = (c, w) => `<path d="M640 652 C628 606 ${gx + 6} ${gy + 66} ${gx} ${gy + 4}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  const v0 = s.indexOf('<div class="village">');
  const firstOut = s.indexOf('<path d="M640 652', v0);
  if (firstOut < 0) throw new Error('no road in ' + file);
  s = s.slice(0, firstOut) + road('#E9C886', 32) + s.slice(firstOut);
  const firstFill = s.indexOf('stroke="#FCEBC4"', firstOut + 200), fillStart = s.lastIndexOf('<path', firstFill);
  s = s.slice(0, fillStart) + road('#FCEBC4', 24) + s.slice(fillStart);
  // 8·9·10 친구들(두 번째 vplay)
  s = move7(s);
  { const a = s.indexOf('<g class="vplay">', v0), b = s.indexOf('<g class="vplay">', a + 5); if (b > 0) { const e = closeG(s, b); s = s.slice(0, b) + '<g transform="translate(-48 46)">' + move8(s.slice(b, e)) + '</g>' + s.slice(e); } }
  // 공방 (누르는 건물) + 반짝이 + 이름표
  const tw = (x, y, dl) => `<path class="vtw" style="animation-delay: ${dl}s" d="M${x} ${y - 10} Q${x + 2} ${y - 2} ${x + 10} ${y} Q${x + 2} ${y + 2} ${x} ${y + 10} Q${x - 2} ${y + 2} ${x - 10} ${y} Q${x - 2} ${y - 2} ${x} ${y - 10} Z" fill="#FFE14D"/>`;
  const ws = workshop().replace('<path d="M12 0 V-38', '<path class="vdoor" d="M12 0 V-38');
  const add = `<g transform="translate(${gx} ${gy})"><g id="vpWr" class="vpick vp-wr" tabindex="0" role="button" aria-label="쓰기 글씨 공방" onClick="{{pickWr}}"><g class="vbob">${ws}</g></g></g>`
    + tw(gx - 78, gy - 120, 0.5) + tw(gx + 82, gy - 136, 1.4) + `<g transform="translate(${gx + 122} ${gy - 80})">${wsLabel()}</g>`;
  const at1 = s.indexOf('<g class="vplay">', v0);
  s = s.slice(0, at1) + add + s.slice(at1);
  // 걷는 친구들: 셈 빵집 걸음을 복사해 갈림길(640, ~653) 뒤부터 공방 길로
  const a = s.indexOf('<g class="vw vw-op">'), e = closeG(s, a);
  let w = s.slice(a, e).replace('class="vw vw-op"', 'class="vw vw-wr"').replace(/begin="vpOp\.click"/g, 'begin="vpWr.click"');
  const bez = (t) => { const u = 1 - t; return [0, 1].map((k) => u * u * u * C[0][k] + 3 * u * u * t * C[1][k] + 3 * u * t * t * C[2][k] + t * t * t * C[3][k]); };
  w = w.replace(/<g class="vwk w(\d)"([\s\S]*?)(?=<g class="vwk w\d"|$)/g, (blk) => {
    let j = -1;
    blk = blk.replace(/type="translate" values="([^"]*)"/, (m0, vals) => {
      const V = vals.split(';').map((x) => x.split(' ').map(Number));
      j = V.findIndex((p, i) => i > 5 && Math.abs(p[0] - 640) < 0.5 && p[1] < 660);
      if (j < 0) throw new Error('no junction');
      const n = V.length - 1 - j; // 남은 칸 (마지막 하나는 멈춤)
      const end = 0.97;
      for (let i = 1; i <= n; i++) { const t = Math.min(end, (i / (n - 1)) * end); const [x, y] = bez(t); V[j + i] = [Math.round((x + (i % 2 ? 1.5 : -1.5)) * 10) / 10, Math.round((y - (i % 2 ? 3 : 0)) * 10) / 10]; }
      V[V.length - 1] = V[V.length - 2].slice();
      V[V.length - 2] = [V[V.length - 2][0], V[V.length - 2][1]];
      return `type="translate" values="${V.map((p) => p.join(' ')).join(';')}"`;
    });
    blk = blk.replace(/type="scale" additive="sum" values="([^"]*)"/, (m0, vals) => {
      const S = vals.split(';').map(Number), s0 = S[j], n = S.length - 1 - j, z = 0.5;
      for (let i = 1; i <= n; i++) S[j + i] = s0 + (z - s0) * Math.min(1, i / (n - 1));
      return `type="scale" additive="sum" values="${S.map((x) => x.toFixed(3)).join(';')}"`;
    });
    return blk;
  });
  w = w.replace('빵집으로 셈하러 가자!', '쓰기 공방으로 가자!');
  s = s.slice(0, e) + w + s.slice(e);
  // CSS: 셈 빵집(vp-op) 규칙에 공방(vp-wr) 짝 붙이기
  const st = s.indexOf('<style'), se = s.indexOf('</style>', st);
  let css = s.slice(st, se);
  css = css.replace(/([^{}]+)\{/g, (m0, sel) => {
    if (!/vp-op:focus|\.go-op/.test(sel)) return m0;
    const parts = sel.split(',');
    const extra = parts.filter((p) => /vp-op:focus|\.go-op/.test(p)).map((p) => p.replace(/vp-op:focus/g, 'vp-wr:focus').replace(/\.go-op/g, '.go-wr').replace(/\.vw-op/g, '.vw-wr'));
    return sel + ',' + extra.join(',') + '{';
  });
  css = css.replace('.arrive .vp2 .vbob{animation-delay:9.1s}', '.arrive .vp2 .vbob{animation-delay:9.1s}\n.arrive .vp-wr .vbob{animation-delay:8.5s}');
  s = s.slice(0, st) + css + s.slice(se);
  // 누르면: 걸어가는 9.1초 뒤 입구로
  s = s.replace("v.pickTh = () => next(9100, 'go-next-th');", "v.pickTh = () => next(9100, 'go-next-th');\n    v.pickWr = () => next(9100, 'go-next-wr');");
  s = s.replace(/(<a id="go-next-th"[^>]*><\/a>)/, '$1<a id="go-next-wr" href="WritingSubject.dc.html" aria-hidden="true" tabindex="-1" style="display: none"></a>');
  if (!s.includes('go-next-wr') || !s.includes('pickWr = ')) throw new Error('logic anchors missing in ' + file);
  fs.writeFileSync(fp, s);
  console.log('patched', file);
}

patch('Home.dc.html', false);
patch('PhoneHome.dc.html', true);
