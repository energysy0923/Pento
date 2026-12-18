// 시작 화면 앱 아이콘(주황 네모 안 연필)을 광택 스타일로: 테두리 없이 그라데이션·반짝임, 펜토와 같은 색.
// 움직임 class(ib·leaf·e-open·pupil·mA·mB)는 그대로 둔다.
//   node design/generators/glossicon.js design/screens/SplashDesk.dc.html design/screens/PhoneSplashDesk.dc.html
const fs = require('fs');
const ICON = `<defs>
<linearGradient id="giLeaf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BDEB62"/><stop offset="1" stop-color="#78C23A"/></linearGradient>
<linearGradient id="giCap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFC9C2"/><stop offset="1" stop-color="#F2958C"/></linearGradient>
<linearGradient id="giBand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F4F6FA"/><stop offset="1" stop-color="#BFC7D4"/></linearGradient>
<linearGradient id="giBody" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#86DEAE"/><stop offset=".55" stop-color="#5CC08A"/><stop offset="1" stop-color="#3FA46E"/></linearGradient>
<linearGradient id="giWood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FBE3BA"/><stop offset="1" stop-color="#E8BC80"/></linearGradient>
</defs>
    <g class="ib">
<ellipse cx="60" cy="115" rx="20" ry="3.5" fill="#000000" opacity=".12"/>
<path d="M60 36 V22" stroke="#5DA632" stroke-width="4" stroke-linecap="round"/>
    <g class="leaf">
<path d="M60 28 C50 14 36 16 36 26 C44 32 54 32 60 28 Z" fill="url(#giLeaf)"/>
<path d="M60 24 C70 10 86 12 86 22 C78 28 66 30 60 24 Z" fill="url(#giLeaf)"/>
<path d="M44 22 C47 19 51 19 54 21" stroke="#FFFFFF" stroke-opacity=".6" stroke-width="2.2" fill="none" stroke-linecap="round"/>
</g>
    <rect x="40" y="34" width="40" height="12" rx="5" fill="url(#giCap)"/>
    <rect x="40" y="44" width="40" height="7" fill="url(#giBand)"/>
    <rect x="40" y="50" width="40" height="38" fill="url(#giBody)"/>
    <rect x="44" y="53" width="5" height="30" rx="2.5" fill="#FFFFFF" opacity=".4"/>
    <rect x="44" y="36" width="14" height="3.5" rx="1.75" fill="#FFFFFF" opacity=".6"/>
    <g class="e-open">
<circle cx="51" cy="63" r="7" fill="#FFFFFF"/>
<circle cx="69" cy="63" r="7" fill="#FFFFFF"/>
<g class="pupil">
<circle cx="52" cy="64" r="4.2" fill="#2E2A3A"/>
<circle cx="70" cy="64" r="4.2" fill="#2E2A3A"/>
<circle cx="53.6" cy="62.2" r="1.6" fill="#FFFFFF"/>
<circle cx="71.6" cy="62.2" r="1.6" fill="#FFFFFF"/>
</g>
</g>
    <ellipse cx="45" cy="73" rx="4" ry="2.4" fill="#FF9DB0" opacity=".85"/><ellipse cx="75" cy="73" rx="4" ry="2.4" fill="#FF9DB0" opacity=".85"/>
    <path class="mA" d="M55 74 Q60 79 65 74" stroke="#2E2A3A" stroke-width="2.8" fill="none" stroke-linecap="round"/>
<path class="mB" d="M54 72 Q60 84 66 72 Z" fill="#9E2E3A"/>
    <path d="M40 88 L80 88 L60 112 Z" fill="url(#giWood)"/>
    <path d="M40 88 L80 88 L78 90.5 L42 90.5 Z" fill="#D9A866" opacity=".5"/>
<path d="M54 104.8 L66 104.8 L60 112 Z" fill="#2E2A3A"/>
</g>`;
for (const f of process.argv.slice(2)) {
  let s = fs.readFileSync(f, 'utf8');
  const a = s.indexOf('aria-label="쑥쑥펜 앱 아이콘">');
  if (a < 0) throw new Error('no icon in ' + f);
  const st = s.indexOf('>', a) + 1, en = s.indexOf('</svg>', st);
  s = s.slice(0, st) + '\n' + ICON + '\n  ' + s.slice(en);
  // the orange square: candy gradient, darker bottom band, a shine on top
  s = s.replace(/(<div class="pop" style="[^"]*?)background: #E8573A; border: 4px solid transparent; ([^"]*?)box-shadow: [^;"]*/, (m, p, q) => `${p}position: relative; background: linear-gradient(180deg, #FF8A66, #E8573A 70%, #D94A2E); border: none; ${q}box-shadow: 0 8px 0 #B83A22, 0 16px 26px rgba(184, 58, 34, .28)`);
  if (!s.includes('class="gl-icon"')) s = s.replace(/(<div class="pop" style="[^"]*">)/, '$1<span class="gl-icon" aria-hidden="true" style="position: absolute; left: 10%; top: 6%; width: 80%; height: 34%; border-radius: 999px; background: linear-gradient(180deg, rgba(255, 255, 255, .45), rgba(255, 255, 255, 0)); pointer-events: none"></span>');
  s = s.replace(/(<svg width="\d+" height="\d+" viewBox="0 0 120 120" role="img" aria-label="쑥쑥펜 앱 아이콘")(?! style)/, '$1 style="position: relative"');
  fs.writeFileSync(f, s);
  console.log('ok', f);
}
