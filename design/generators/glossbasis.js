// 새 광택 스타일의 디자인 기준 보드: 친구들, 색, 사탕 버튼, 글꼴, 그리는 규칙.
//   node design/generators/glossbasis.js -> design/screens/GlossBasis.dc.html
const fs = require('fs');
const path = require('path');
const { css: charCss, svg: charSvg, order } = require('./chars.js');
const K = require('./gloss.js');

const DARK = '#2B3560';
const NAMES = { pento: '펜토', eraser: '지우니', scissors: '싹둑이', glue: '쫀쫀이', ruler: '재미' };

const card = (x, y, w, h, inner) => `<section style="position: absolute; left: ${x}px; top: ${y}px; width: ${w}px; height: ${h}px; box-sizing: border-box; padding: 26px 30px; border-radius: 30px; background: #FFFFFF; box-shadow: 0 8px 0 rgba(43, 53, 96, .07), 0 16px 30px rgba(120, 70, 20, .1)">${inner}</section>`;
const h2 = (t) => `<h2 style="margin: 0 0 16px; font: 26px/1 'Jua', sans-serif; color: ${DARK}">${t}</h2>`;

const SWATCH = [
  ['숫자 · 셈 빵집', '#FF9A7A', '#F2663F', '#D9502F'],
  ['퍼즐 탑 · 사고력', '#B9A6FF', '#8E7CF0', '#6F5CD6'],
  ['정답 · 새싹', '#7EDB6A', '#45B83A', '#2F9A2A'],
  ['고르기 · 해', '#FFD45C', '#FFB81F', '#E39A00'],
  ['하늘 · 표지판', '#7FD3FF', '#2E9BE0', '#1C78B8'],
  ['한글', '#6FDDB0', '#1E9E7A', '#167A5E'],
];

function board() {
  const W = 1180, H = 940;
  // friends
  const fr = order.map((k, i) => `<div style="display: flex; flex-direction: column; align-items: center; gap: 6px"><div class="tb" style="--d: ${i * 0.3}s">${charSvg(k, 92, 130)}</div><span style="font: 22px/1 'Jua', sans-serif; color: ${DARK}">${NAMES[k]}</span></div>`).join('');
  const friends = card(40, 150, 640, 280, h2('친구들 · 선 없이 색 면과 반짝임') + `<div style="display: flex; justify-content: space-between; padding: 0 6px">${fr}</div>`);
  // colours
  const sw = SWATCH.map(([n, a, b, d]) => `<div><div style="height: 40px; border-radius: 16px; background: linear-gradient(180deg, ${a}, ${b}); box-shadow: 0 5px 0 ${d}; position: relative; overflow: hidden"><span class="gl" style="height: 36%"></span></div><div style="margin-top: 9px; font: 17px/1.2 'Jua', sans-serif; color: ${DARK}">${n}</div><div style="font-size: 13px; color: #8A90A8">${b}</div></div>`).join('');
  const colours = card(700, 150, 440, 280, h2('색 · 위는 밝게, 아래는 진하게') + `<div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px 14px">${sw}</div>`);
  // buttons
  const btn = (t, a, b, d, w) => `<button type="button" style="position: relative; width: ${w}px; height: 74px; ${K.candy(a, b, d, true, 0.5, 74)}; font: 30px/1 'Jua', sans-serif; cursor: pointer"><span class="gl"></span><span style="position: relative">${t}</span></button>`;
  const buttons = card(40, 452, 520, 250, h2('사탕 버튼 · 누르면 내려앉아요') + `<div style="display: flex; gap: 18px; flex-wrap: wrap">${btn('레벨 1 굽기', '#FF9A7A', '#F2663F', '#D9502F', 220)}${btn('레벨 3 시작', '#7EDB6A', '#45B83A', '#2F9A2A', 220)}</div>
<div style="display: flex; gap: 14px; margin-top: 22px">${[['#FFC93C', '#E39A00', '3'], ['#4F8EF7', '#2C63D2', '5'], ['#FF7A5C', '#D9502F', '7'], ['#5CCB5F', '#36A23A', '9']].map(([a, d, n]) => `<span style="position: relative; width: 58px; height: 58px; border-radius: 18px; background: ${a}; box-shadow: 0 5px 0 ${d}; display: flex; align-items: center; justify-content: center; font: 32px/1 'Jua', sans-serif; color: #FFFFFF; overflow: hidden"><span class="gl"></span><span style="position: relative">${n}</span></span>`).join('')}<span style="align-self: center; font-size: 15px; color: #6A7090; line-height: 1.4">보기 버튼 · 고르면<br>금색 테두리</span></div>`);
  // fonts
  const fonts = card(580, 452, 560, 250, h2('글꼴') + `<div style="font: 48px/1.1 'Jua', sans-serif; color: ${DARK}">오늘도 쑥쑥!</div><div style="margin: 6px 0 18px; font-size: 14px; color: #8A90A8">제목 · 버튼 · 숫자 — Jua</div><div style="font: 24px/1.3 'Gowun Dodum', sans-serif; color: ${DARK}">식빵이 모두 몇 개일까요?</div><div style="margin-top: 6px; font-size: 14px; color: #8A90A8">설명 · 작은 글 — 고운돋움 · 글자색 ${DARK}</div>`);
  // rules
  const rules = [
    ['선', '굵은 남색 테두리를 쓰지 않아요. 같은 색의 조금 진한 면으로 모양을 나눠요.'],
    ['면', '위는 밝고 아래는 진한 그라데이션 + 왼쪽 위 흰 반짝임.'],
    ['그림자', '아래로 떨어지는 진한 색 띠(버튼) 또는 연한 그림자(카드).'],
    ['캐릭터', '눈은 흰자 + 큰 눈동자 + 반짝 점, 볼은 분홍. 머리에 새싹.'],
  ];
  const rl = card(40, 722, 1100, 196, h2('그리는 규칙') + `<div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 18px">${rules.map(([t, d]) => `<div style="padding: 14px 16px; border-radius: 20px; background: #F6F8FF"><div style="font: 20px/1 'Jua', sans-serif; color: #8E7CF0; margin-bottom: 8px">${t}</div><div style="font-size: 15px; line-height: 1.45; color: #4A5070">${d}</div></div>`).join('')}</div>`);

  const head = `<div style="position: absolute; left: 44px; top: 40px"><div style="font: 20px/1 'Jua', sans-serif; color: #8E7CF0">디자인 기준 v0.2 · 광택 스타일</div><h1 style="margin: 10px 0 0; font: 56px/1 'Jua', sans-serif; color: ${DARK}">쑥쑥펜</h1></div>
<p style="position: absolute; left: 560px; top: 46px; width: 580px; margin: 0; font-size: 17px; line-height: 1.6; color: #4A5070">말랑한 사탕처럼 반짝이는 그림. 테두리 선 대신 색 면과 그라데이션, 흰 반짝임으로 모양을 만들고, 그림자는 아래로 부드럽게 떨어져요.</p>`;

  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<title>디자인 기준 · 광택 스타일</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jua&family=Gowun+Dodum&display=swap">
<style>
body{margin:0}
${charCss.replace(/^body\{margin:0\}\s*/, '')}
${K.CSS}
button:active{transform:translateY(5px);box-shadow:none !important}
</style>
</helmet>
<div style="position: relative; width: ${W}px; height: ${H}px; overflow: hidden; font-family: 'Gowun Dodum', sans-serif; color: ${DARK}; background: radial-gradient(circle at 20% 10%, #FFFFFF, #FFF6E6 60%, #FDEBD2)">
${K.DEFS}
${head}${friends}${colours}${buttons}${fonts}${rl}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":${W},"height":${H}}}'>
class Component extends DCLogic {
  renderVals() { return {}; }
}
</script>
</body>
</html>
`;
}

fs.writeFileSync(path.resolve(__dirname, '../screens/GlossBasis.dc.html'), board());
console.log('ok');
