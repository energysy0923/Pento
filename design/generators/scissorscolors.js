// 싹둑이 손잡이 색 비교 시안 (2026-12-21) — node scissorscolors.js → ../screens/ScissorsColors.dc.html
// chars.js 싹둑이 그림에서 손잡이·다리 색만 바꿔 다시 씀. 2026-12-21 사용자가 귤 선택 → chars.js 기본색이 귤(#FF9A2E/#E0741A).
const fs = require('fs');
const CHR = require('./chars.js');
const base = CHR.CH.scissors.art();
const recolor = (h, l) => base.split('#FF9A2E').join(h).split('#E0741A').join(l);

const C = [
  ['pink', '분홍', '#FF6FAE', '#E04F8E'],
  ['sky', '하늘', '#4FC3F7', '#2A9FD6'],
  ['now', '귤', '#FF9A2E', '#E0741A'],
  ['lime', '연두', '#8ACF3C', '#5FA824'],
  ['lav', '라벤더', '#B48CFF', '#8C62E8'],
  ['navy', '남색', '#46558C', '#2F3A66'],
];
// 첫 화면 과목 카드 4색 + 흰 바탕
const BG = [['한글', '#1E9E7A'], ['숫자', '#E8573A'], ['영어', '#3A6FE0'], ['한자', '#8E57C8'], ['흰 바탕', '#FFFFFF']];

const COLW = 186, X0 = 32;
let g = '';
C.forEach(([id, name, h, l], i) => {
  const x = X0 + i * COLW, art = recolor(h, l), cur = id === 'now';
  g += `<rect x="${x}" y="140" width="${COLW - 14}" height="656" rx="24" fill="#FFFFFF" stroke="${cur ? '#D9CFC2' : '#EADBC8'}" stroke-width="2"${cur ? ' stroke-dasharray="8 6"' : ''}/>`;
  if (cur) g += `<rect x="${x + 12}" y="126" width="52" height="28" rx="14" fill="#8A7663"/><text x="${x + 38}" y="146" text-anchor="middle" font-size="17" class="h" fill="#FFFFFF">지금</text>`;
  g += `<svg x="${x + (COLW - 14 - 138) / 2}" y="150" width="138" height="196" viewBox="0 0 120 170">${art}</svg>`;
  g += `<circle cx="${x + 34}" cy="372" r="11" fill="${h}"/><circle cx="${x + 56}" cy="372" r="11" fill="${l}"/>`;
  g += `<text x="${x + 74}" y="380" font-size="24" class="h" fill="#3B2A1E">${name}</text>`;
  g += `<text x="${x + (COLW - 14) / 2}" y="406" text-anchor="middle" font-size="14" fill="#8A7663">${h} · ${l}</text>`;
  BG.forEach(([bn, bc], j) => {
    const ty = 422 + j * 74, tx = x + 10, tw = COLW - 34;
    g += `<rect x="${tx}" y="${ty}" width="${tw}" height="66" rx="14" fill="${bc}"${bc === '#FFFFFF' ? ' stroke="#E6DCCD" stroke-width="2"' : ''}/>`;
    g += `<text x="${tx + 12}" y="${ty + 40}" font-size="17" class="h" fill="${bc === '#FFFFFF' ? '#8A7663' : '#FFFFFF'}">${bn}</text>`;
    g += `<svg x="${tx + tw - 58}" y="${ty + 3}" width="42" height="60" viewBox="0 0 120 170">${art}</svg>`;
  });
});

const html = `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<title>싹둑이 손잡이 색 비교</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<style>@import url('https://fonts.googleapis.com/css2?family=Jua&display=swap');body{margin:0}.h{font-family:'Jua',sans-serif;font-weight:400}${CHR.css}</style>
</helmet>
<div style="position: relative; width: 1180px; height: 820px; overflow: hidden; background: #FFF6E8; font-family: 'Jua', sans-serif">
<svg width="1180" height="820" viewBox="0 0 1180 820" style="position: absolute; left: 0; top: 0"><text x="40" y="80" font-size="42" class="h" fill="#3B2A1E">싹둑이 손잡이 색 비교</text><text x="40" y="118" font-size="20" fill="#8A7663">손잡이·다리 색만 바꿨어요. 아래는 첫 화면 과목 카드 4색과 흰 바탕 위에 놓은 모습이에요.</text>${g}</svg>
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":1180,"height":820}}'>
class Component extends DCLogic {
renderVals() { return {}; }
}
</script>
</body>
</html>
`;
fs.writeFileSync(__dirname + '/../screens/ScissorsColors.dc.html', html);
console.log('ok');
