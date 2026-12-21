// 식빵 눈 비교 시안: 지금 광택 식빵 눈 vs 펜토(캐릭터) 눈 스타일
// node breadeyes.js → ../screens/BreadEyes.dc.html
const fs = require('fs');
const CHR = require('./chars.js');
const SL = 'M-40 0 V-50 C-56 -54 -58 -84 -36 -90 C-22 -102 22 -102 36 -90 C58 -84 56 -54 40 -50 V0 Z';
const SLI = 'M-32 -8 V-55 C-45 -58 -47 -79 -30 -83 C-18 -93 18 -93 30 -83 C47 -79 45 -58 32 -55 V-8 Z';
const shine = '<path d="M-44 -70 C-46 -82 -36 -90 -26 -93" stroke="#FFFFFF" stroke-opacity=".7" stroke-width="5" fill="none" stroke-linecap="round"/>';
// 지금 얼굴 (점 눈)
const NOW = '<g class="e-open"><circle cx="-13" cy="-50" r="5.5" fill="#3B2A1E"/><circle cx="13" cy="-50" r="5.5" fill="#3B2A1E"/><circle cx="-11.3" cy="-52" r="2" fill="#FFFFFF"/><circle cx="14.7" cy="-52" r="2" fill="#FFFFFF"/></g><path d="M-6 -40 Q0 -34 6 -40" stroke="#3B2A1E" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="-22" cy="-40" rx="6" ry="3.6" fill="#FF8FA3" opacity=".7"/><ellipse cx="22" cy="-40" rx="6" ry="3.6" fill="#FF8FA3" opacity=".7"/>';
// 펜토 얼굴: chars.js face() 그대로 (흰자 + 눈동자 + 반짝 + 볼 + 입)
const PENTO = (k = 1) => `<g transform="translate(0 -54) scale(${k})">${CHR.face(0, 0, 22)}</g>`;
const slice = (faceSvg) => `<ellipse cx="0" cy="3" rx="46" ry="6" fill="#A0622A" opacity=".18"/><path d="${SL}" fill="#E99A45"/><path d="M40 -50 C56 -54 58 -84 36 -90 C40 -80 44 -64 32 -55 V-8 H40 Z" fill="#D9822F"/><path d="${SLI}" fill="#FFF5DC"/><path d="M-32 -30 V-8 H32 V-30 Z" fill="#FBE6B8" opacity=".6"/>${shine}<ellipse cx="18" cy="-76" rx="3" ry="2" fill="#F0CC8A"/><ellipse cx="-17" cy="-20" rx="3" ry="2" fill="#F0CC8A"/>${faceSvg}`;

const OPTS = [
  ['A', '지금 눈', '점 눈 + 반짝', NOW],
  ['B', '펜토 눈 그대로', '흰자·눈동자·반짝, 캐릭터와 같은 크기', PENTO(1)],
  ['C', '펜토 눈 조금 작게', '같은 모양을 식빵에 맞춰 0.85배', PENTO(0.85)],
];
let cards = '';
OPTS.forEach(([id, name, desc, f], i) => {
  const x = 40 + i * 372, y = 150;
  const hi = id !== 'A';
  cards += `<g transform="translate(${x} ${y})"><rect width="348" height="440" rx="32" fill="#FFFFFF"/><rect width="348" height="440" rx="32" fill="none" stroke="${hi ? '#FFB36B' : '#EADBC8'}" stroke-width="3"/>`
    + `<circle cx="44" cy="44" r="24" fill="${hi ? '#FF8A5B' : '#C9B8A3'}"/><text x="44" y="53" text-anchor="middle" font-size="27" class="h" fill="#FFFFFF">${id}</text>`
    + `<g transform="translate(174 330) scale(2.3)">${slice(f)}</g>`
    + `<text x="174" y="390" text-anchor="middle" font-size="30" class="h" fill="#3B2A1E">${name}</text><text x="174" y="422" text-anchor="middle" font-size="18" fill="#8A7663">${desc}</text></g>`;
});
// 작은 크기 (진열장·문제 화면 크기)에서 보기
let small = `<text x="40" y="660" font-size="24" class="h" fill="#3B2A1E">작게 보면 (진열장·문제 화면 크기)</text>`;
OPTS.forEach(([id, , , f], i) => {
  const bx = 70 + i * 300;
  small += `<text x="${bx - 20}" y="740" font-size="24" class="h" fill="#8A7663">${id}</text>`;
  [0.6, 0.85].forEach((s, j) => { small += `<g transform="translate(${bx + 50 + j * 110} ${770}) scale(${s})">${slice(f)}</g>`; });
});
// 펜토 참고
const pento = `<g transform="translate(1000 600)"><rect x="0" y="0" width="140" height="200" rx="24" fill="#FFFFFF" stroke="#EADBC8" stroke-width="3"/><text x="70" y="186" text-anchor="middle" font-size="18" class="h" fill="#8A7663">펜토 (참고)</text></g>`;
const pentoSvg = `<div style="position:absolute;left:1015px;top:612px;width:110px;height:155px">${CHR.svg('pento', 110, 155)}</div>`;

const html = `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<title>식빵 눈 비교 시안</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<style>@import url('https://fonts.googleapis.com/css2?family=Jua&display=swap');body{margin:0}.h{font-family:'Jua',sans-serif;font-weight:400}${CHR.css}</style>
</helmet>
<div style="position: relative; width: 1180px; height: 820px; overflow: hidden; background: #FFF6E8; font-family: 'Jua', sans-serif">
<svg width="1180" height="820" viewBox="0 0 1180 820" style="position: absolute; left: 0; top: 0"><text x="40" y="80" font-size="42" class="h" fill="#3B2A1E">식빵 눈 비교 시안</text><text x="40" y="120" font-size="21" fill="#8A7663">펜토 친구들과 같은 눈(흰자 + 눈동자 + 반짝)을 식빵에 달아 봤어요</text>${cards}${small}${pento}</svg>
${pentoSvg}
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
fs.writeFileSync(__dirname + '/../screens/BreadEyes.dc.html', html);
console.log('ok');
