// 한자 마을 지도: 배 뒤쪽 선착장에서 시작하는 길 + 배에서 내려 그 길을 따라 고른 곳(연못/만두 가게)으로 걸어 들어가기.
// HanjaVillage.dc.html / PhoneHanjaVillage.dc.html 에 덧붙인다 (villages.body.js 의 hanjaVillage 보드 위에).
// usage: node design/generators/hanjawalk.js design/screens   (다시 돌려도 한 번만 들어감) → app: node tools/dc2tsx.mjs HanjaVillage PhoneHanjaVillage
// 끝나면 연출 길이(ms)를 출력: app/src/flow.tsx 의 HanjaVillage walkMs 와 맞출 것.
const fs = require('fs'), path = require('path');
const DIR = process.argv[2];
const r = (x) => Math.round(x * 10) / 10;
const INK = '#2E2A3A';
const HV = JSON.parse(fs.readFileSync(path.join(DIR, '../generators/homeveh.json'), 'utf8'));
const bz = (P, t) => { const u = 1 - t; return [0, 1].map((k) => u * u * u * P[0][k] + 3 * u * u * t * P[1][k] + 3 * u * t * t * P[2][k] + t * t * t * P[3][k]); };
const bzPts = (P, t0, t1, n) => Array.from({ length: n + 1 }, (_, i) => bz(P, t0 + (t1 - t0) * i / n));
const len = (pts) => pts.slice(1).reduce((a, p, j) => a + Math.hypot(p[0] - pts[j][0], p[1] - pts[j][1]), 0);

/** <g class="rid" ...> 의 안쪽을 꺼냄 (균형 맞는 <g> 찾기) */
function ridInners(html) {
  const out = []; const re = /<g class="rid"[^>]*>/g; let m;
  while ((m = re.exec(html))) {
    let depth = 1; const start = m.index + m[0].length; const tag = /<(\/?)g[\s>]/g; tag.lastIndex = start; let t;
    while ((t = tag.exec(html))) { if (t[1]) depth--; else depth++; if (!depth) { out.push(html.slice(start, t.index)); break; } }
  }
  return out;
}

const timing = {};
for (const dev of ['pad', 'phone']) {
  const W = dev === 'pad' ? 1180 : 844, H = dev === 'pad' ? 820 : 390, s = H / 820, X = (f) => r(f * W), Y = (v) => r(v * s);
  const file = path.join(DIR, (dev === 'pad' ? '' : 'Phone') + 'HanjaVillage.dc.html');
  let html = fs.readFileSync(file, 'utf8');
  // 지난번에 넣은 것 지우기
  html = html.replace(/<g class="wkr[\s\S]*?class="vfadeW"[^>]*\/><style>[\s\S]*?<\/style>/, '').replace(/<g class="wkpath">[\s\S]*?<\/g>/g, '').replace(/<g class="wkdock">[\s\S]*?<\/g>/g, '');
  const bodies = ridInners(html);
  const v = { x: X(0.2), y: Y(806), k: s * 0.9 };

  // ---- 길: 배 뒤쪽 선착장 → 가운데 길(다리 위) → 갈림길(원래 길과 같은 곡선)
  const D0 = [r(v.x + 150 * s), Y(722)];
  const dockPath = [D0, [r(D0[0] + 90 * s), Y(722)], [X(0.5), Y(716)], [X(0.5), Y(664)]]; // 끝에서 위로 곧게 → 갈림길과 매끄럽게 이어짐
  const forkA = [[X(0.5), Y(660)], [X(0.5), Y(600)], [X(0.28), Y(560)], [X(0.22), Y(480)]];
  const forkB = [[X(0.5), Y(660)], [X(0.5), Y(600)], [X(0.72), Y(560)], [X(0.78), Y(480)]];
  const d = `M${D0[0]} ${D0[1]} C${dockPath[1].join(' ')} ${dockPath[2].join(' ')} ${dockPath[3].join(' ')} V${Y(660)}`;
  // 광택 스타일: 원래 길처럼 테두리 없이 같은 색
  const pathFill = `<g class="wkpath"><path d="${d}" stroke="#EADBC0" stroke-width="${r(27 * s)}" fill="none" stroke-linecap="round"/></g>`;
  // 원래 갈림길 바로 뒤에 (그 위 물건들 아래로)
  // 강가 가운데(다리 밑)에서 올라오던 줄기는 없앰: 갈림길은 선착장 길이 닿는 곳에서 시작
  html = html.replace(`<path d="M${X(0.5)} ${H} V${Y(660)} C`, `<path d="M${X(0.5)} ${Y(660)} C`);
  const forkFill = new RegExp(`(<path d="M${X(0.5)} ${Y(660)} C[^>]*stroke="#EADBC0"[^>]*/>)`);
  if (!forkFill.test(html)) throw new Error('fork path not found ' + file);
  html = html.replace(forkFill, `$1${pathFill}`);
  // 선착장(나무 발판): 배 뒤쪽 물가, 배보다 뒤에
  const dk = `<g class="wkdock"><rect x="${r(D0[0] - 30 * s)}" y="${Y(738)}" width="${r(9 * s)}" height="${r(24 * s)}" rx="${r(3 * s)}" fill="#A86F42"/><rect x="${r(D0[0] + 21 * s)}" y="${Y(738)}" width="${r(9 * s)}" height="${r(24 * s)}" rx="${r(3 * s)}" fill="#A86F42"/><rect x="${r(D0[0] - 36 * s)}" y="${Y(716)}" width="${r(72 * s)}" height="${r(26 * s)}" rx="${r(6 * s)}" fill="#D49A66"/><rect x="${r(D0[0] - 36 * s)}" y="${Y(733)}" width="${r(72 * s)}" height="${r(9 * s)}" rx="${r(4 * s)}" fill="#B77B4A"/><path d="M${r(D0[0] - 12 * s)} ${Y(718)} V${Y(733)} M${r(D0[0] + 12 * s)} ${Y(718)} V${Y(733)}" stroke="#B77B4A" stroke-width="${r(2.4 * s)}"/><path d="M${r(D0[0] - 30 * s)} ${Y(721)} H${r(D0[0] - 18 * s)}" stroke="#FFFFFF" stroke-opacity=".7" stroke-width="${r(3 * s)}" stroke-linecap="round"/></g>`;
  html = html.replace('<g class="veh"', dk + '<g class="veh"');
  // 꽃은 새 길 위에 있으니 왼쪽 풀밭으로
  html = html.replace(`<g transform="translate(${X(0.42)} ${Y(700)}) scale(${r(s * 1000) / 1000})">`, `<g transform="translate(${X(0.13)} ${Y(565)}) scale(${r(s * 1000) / 1000})">`).replace(`<g transform="translate(${X(0.13)} ${Y(640)}) scale(${r(s * 1000) / 1000})">`, `<g transform="translate(${X(0.13)} ${Y(565)}) scale(${r(s * 1000) / 1000})">`);

  // ---- 걸을 길 점들
  const trunk = [...bzPts(dockPath, 0, 1, 10), [X(0.5), Y(660)]];
  const pondFront = Y(470) + 50 * s; // 연못 앞 가장자리에서 멈춤 (길이 연못 밑으로 들어가는 곳)
  let tA = 0; while (tA < 1 && bz(forkA, tA)[1] > pondFront) tA += 0.01;
  const routes = {
    a: { pts: [...trunk, ...bzPts(forkA, 0.05, tA, 14)], endK: 0.72 },
    b: { pts: [...trunk, ...bzPts(forkB, 0.05, 1, 16), [r(X(0.78) - 62 * s), Y(484)]], endK: 0.52 },
  };
  const speed = 230 * Math.max(s, W / 1180), hopT = 0.5, start0 = 0.5, gap = 0.4, fadeT = 0.45;
  let svg = '', css = '';
  const total = {};
  ['a', 'b'].forEach((pk) => {
    const { pts, endK } = routes[pk]; const pathL = len(pts); let last = 0;
    HV.ha.riders.forEach((rd, i) => {
      const w = rd.w * rd.sc, h = rd.h * rd.sc, cx = rd.x + w / 2, by = rd.y + h;
      const sx = v.x + v.k * (cx - 210), sy = v.y + v.k * (by - 192);
      const stern = v.x + 112 * s; // 배 뒤쪽 끝에서 폴짝
      const deckL = Math.max(0, stern - sx), tDeck = deckL / speed, tPath = pathL / speed;
      const dur = tDeck + hopT + tPath + fadeT; const P = (t) => (t / dur) * 100;
      const kf = [[0, sx, sy, 1, 1]];
      // 갑판 위를 걸어 배 뒤쪽으로 (통통)
      const nSteps = Math.max(1, Math.round(deckL / (26 * s)));
      for (let k = 1; k <= nSteps; k++) kf.push([P(tDeck * k / nSteps), sx + (stern - sx) * k / nSteps, sy - (k % 2 ? 5 * s : 0), 1, 1]);
      // 폴짝: 선착장(길 시작)으로
      kf.push([P(tDeck + hopT * 0.5), (stern + D0[0]) / 2, Math.min(sy, D0[1]) - 50 * s, 1, 1], [P(tDeck + hopT), D0[0], D0[1], 1, 1]);
      // 길을 그대로 따라 걷기 (멀어질수록 작게)
      let acc = 0;
      for (let j = 1; j < pts.length; j++) {
        acc += Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1]); const f = acc / pathL;
        kf.push([P(tDeck + hopT + tPath * f), pts[j][0], pts[j][1] - (j % 2 ? 4 * s : 0), 1 + (endK - 1) * f, 1]);
      }
      const e = pts[pts.length - 1];
      kf.push([100, e[0], e[1] - 4 * s, endK * 0.8, 0]);
      const nm = `wkJ${pk}${i}`, delay = start0 + i * gap;
      css += `@keyframes ${nm}{${kf.map(([p, x, y, sc, o]) => `${p.toFixed(2)}%{transform:translate(${r(x)}px,${r(y)}px) scale(${(sc * v.k).toFixed(3)});opacity:${o}}`).join('')}}.go-${pk} .${nm}{animation:${nm} ${dur.toFixed(2)}s linear ${delay.toFixed(2)}s both}`;
      svg += `<g class="wkr ${nm}"><g transform="translate(${r(-cx)} ${r(-by)})">${bodies[i]}</g></g>`;
      last = Math.max(last, delay + dur);
    });
    total[pk] = last;
    // 마지막 친구가 들어갈 때 하얗게
    const fd = last + 0.3;
    css += `.go-${pk} .vfadeW{animation:vfadego${pk} ${fd.toFixed(2)}s ease both}@keyframes vfadego${pk}{0%,${(((last - 0.6) / fd) * 100).toFixed(1)}%{opacity:0}100%{opacity:1}}`;
  });
  // 배는 떠나지 않고 그대로, 말풍선은 친구들이 내리면 사라짐
  css += `.wkr{opacity:0;pointer-events:none}.go .veh .rid{visibility:hidden}.go .veh{animation:none!important;transform:none}`
    + `.go-a .ab3a,.go-b .ab3b{animation:bin .4s cubic-bezier(.3,1.6,.5,1) both,bout .3s ease 1.8s forwards}.vfadeW{opacity:0;pointer-events:none}`;
  const block = svg + `<rect class="vfadeW" x="0" y="0" width="${W}" height="${H}" fill="#FFFFFF"/><style>${css}</style>`;
  const root = html.indexOf('class="{{rootCls}}"'); const end = html.indexOf('</svg><div role="button"', root);
  if (root < 0 || end < 0) throw new Error('root svg not found ' + file);
  html = html.slice(0, end) + block + html.slice(end);
  fs.writeFileSync(file, html);
  timing[dev] = total;
  console.log(dev, 'riders', bodies.length, 'a', total.a.toFixed(2) + 's', 'b', total.b.toFixed(2) + 's');
}
