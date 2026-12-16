const fs = require('fs'); const TO = require('./toast.js'); const INK = '#1F2A44';
let cards = '';
TO.VARIANTS.forEach(([id, name, desc, art], i) => {
  const x = 40 + (i % 3) * 372, y = 130 + Math.floor(i / 3) * 336;
  cards += `<g transform="translate(${x} ${y})"><rect width="348" height="312" rx="28" fill="#FFFFFF" stroke="${INK}" stroke-width="3.5"/><circle cx="40" cy="40" r="22" fill="#FF8FA3" stroke="${INK}" stroke-width="3"/><text x="40" y="49" text-anchor="middle" font-size="26" class="h" fill="#FFFFFF">${id}</text><g transform="translate(174 214)">${art()}</g><text x="174" y="262" text-anchor="middle" font-size="28" class="h" fill="${INK}">${name}</text><text x="174" y="292" text-anchor="middle" font-size="18" fill="#5B6478">${desc}</text></g>`;
});
const html = `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<title>식빵 모양 시안</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Do+Hyeon&family=Gowun+Dodum&display=swap">
<style>body{margin:0}.h{font-family:'Do Hyeon',sans-serif;font-weight:400}${require('./toast.js').CSS}</style>
</helmet>
<div style="position: relative; width: 1180px; height: 820px; overflow: hidden; background: #FFF4E2; font-family: 'Gowun Dodum', sans-serif">
<svg width="1180" height="820" viewBox="0 0 1180 820" style="position: absolute; left: 0; top: 0"><text x="40" y="78" font-size="40" class="h" fill="${INK}">식빵 모양 시안</text><text x="330" y="76" font-size="20" fill="#5B6478">참고 사진처럼 두께·속 구멍·통식빵을 살려 다시 그렸어요</text>${cards}</svg>
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":1180,"height":820}}'>
class Component extends DCLogic { renderVals() { return {}; } }
</script>
</body>
</html>
`;
fs.writeFileSync('out/BreadShapes.dc.html', html); console.log('ok');
