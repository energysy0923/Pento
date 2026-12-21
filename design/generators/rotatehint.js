// 휴대폰 세로 안내 시안: "가로로 돌려 줘!" (앱 app/src/RotateHint.tsx + rotate.css 그대로)
// node rotatehint.js → ../screens/PhoneRotateHint.dc.html
const fs = require('fs');
const CHR = require('./chars.js');
const APP = __dirname + '/../../app/src/';
const css = fs.readFileSync(APP + 'rotate.css', 'utf8').replace('position: fixed;', 'position: absolute;');
const tsx = fs.readFileSync(APP + 'RotateHint.tsx', 'utf8');
const phone = tsx.match(/const PHONE_SVG = `([\s\S]*?)`;/)[1];
const pento = CHR.svg('pento', 150, 212).replace('class="body"', 'class="rot-pento"');

const html = `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<title>휴대폰 세로 안내</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<style>@import url('https://fonts.googleapis.com/css2?family=Jua&family=Gowun+Dodum&display=swap');body{margin:0}${css}</style>
</helmet>
<div style="position: relative; width: 390px; height: 844px; overflow: hidden">
<div class="rot">
<div class="rot-dots"></div>
<div class="rot-scene">
${pento}
<svg class="rot-arc" viewBox="-80 -80 160 160" width="190" height="190"><path d="M-58 -30 A66 66 0 0 1 30 -60" fill="none" stroke="#FF9A2E" stroke-width="7" stroke-linecap="round" stroke-dasharray="2 14"/><path d="M22 -72 L36 -58 L16 -50" fill="none" stroke="#FF9A2E" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>
<svg class="rot-phone" viewBox="-70 -70 140 140" width="150" height="150">${phone}</svg>
<span class="rot-spark s1"></span><span class="rot-spark s2"></span><span class="rot-spark s3"></span>
</div>
<p class="rot-t">가로로 돌려 줘!</p>
<p class="rot-p">휴대폰을 옆으로 눕히면 바로 이어서 할 수 있어</p>
</div>
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":390,"height":844}}'>
class Component extends DCLogic {
renderVals() { return {}; }
}
</script>
</body>
</html>
`;
fs.writeFileSync(__dirname + '/../screens/PhoneRotateHint.dc.html', html);
console.log('ok');
