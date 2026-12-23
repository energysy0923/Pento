// 오븐 '땡!' 효과음 후보 만들기 (코드로 합성, 외부 소리 없음)
//   node tools/make-oven-sfx.mjs   → 말/효과음후보/오븐땡/*.wav + 들어보기.html
// 고른 것(PICK, 2026-12-23 사용자 선택 6번 '또로롱 땡!')은 앱 public/sfx/oven.wav로도 저장. 땡은 0.3초에 울림 (BakeClearScreen OVEN_DING_MS와 맞춤).
// 땡! 뒤 1.8초에 '오븐을 눌러 봐!' 목소리가 나오므로 모두 1.7초 안에 끝남.
import fs from 'node:fs';
import path from 'node:path';

const PICK = '6-또로롱땡', SR = 44100, OUT = path.resolve(import.meta.dirname, '../../말/효과음후보/오븐땡');
// 종소리 한 번: 배음마다 [주파수 배수, 크기, 줄어드는 시간(초)], tap = 두드리는 '딱' 크기
const BELL = [[1, 1, 0.5], [2.0, 0.35, 0.34], [2.76, 0.45, 0.26], [5.4, 0.22, 0.12], [8.93, 0.1, 0.05]];
const GLASS = [[1, 1, 0.42], [2.0, 0.18, 0.25], [3.0, 0.1, 0.14], [4.2, 0.07, 0.07]];
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
function hit(b, t, f, { v = 1, set = BELL, len = 1, tap = 0.15, warble = 0 } = {}) {
  const s = Math.round(t * SR);
  for (let i = 0; s + i < b.length; i++) {
    const x = i / SR; let y = 0;
    for (const [m, a, d] of set) y += a * Math.exp(-x / (d * len)) * Math.sin(2 * Math.PI * f * m * x);
    if (warble) y *= 1 + warble * Math.sin(2 * Math.PI * 6 * x);
    y *= Math.min(1, x / 0.002);
    y += tap * rnd() * Math.exp(-x / 0.004);
    b[s + i] += v * y;
  }
}
const LIST = [
  ['1-땡-주방타이머', '땡! 주방 타이머', '작은 쇠종을 한 번 톡. 지금 화면의 “땡!”과 가장 비슷해요.', 1.5, (b) => hit(b, 0, 1318.5, { tap: 0.3 })],
  ['2-띵-맑은종', '띵~ 맑은 종', '높고 맑은 유리 종 한 번. 가장 부드럽고 조용한 느낌이에요.', 1.6, (b) => hit(b, 0, 1568, { set: GLASS, len: 1.2, tap: 0.05, warble: 0.08 })],
  ['3-땡땡-두번', '땡땡! 두 번', '쇠종을 빠르게 두 번. “다 됐어요!” 하고 알려 주는 느낌이에요.', 1.6, (b) => { hit(b, 0, 1318.5, { v: 0.85, len: 0.55, tap: 0.3 }); hit(b, 0.2, 1318.5, { tap: 0.3 }); }],
  ['4-띵동-두음', '띵동~ 두 음', '높은 음에서 낮은 음으로. 초인종처럼 따뜻한 느낌이에요.', 1.7, (b) => { hit(b, 0, 1318.5, { v: 0.9, set: GLASS, len: 0.8, tap: 0.08 }); hit(b, 0.28, 1046.5, { set: GLASS, len: 1.1, tap: 0.08 }); }],
  ['5-따르릉땡', '따르릉 땡!', '타이머가 짧게 돌다가 마지막에 땡! 가장 오븐 같고 신나요.', 1.7, (b) => { for (let i = 0; i < 9; i++) hit(b, i * 0.045, 1760, { v: 0.32 + i * 0.02, len: 0.12, tap: 0.3 }); hit(b, 0.5, 1318.5, { v: 1.1, tap: 0.3 }); }],
  ['6-또로롱땡', '또로롱 땡!', '음이 세 번 올라간 뒤 땡! 새 빵 친구를 기대하게 하는 느낌이에요.', 1.7, (b) => { [784, 988, 1175].forEach((f, i) => hit(b, i * 0.09, f, { v: 0.5, set: GLASS, len: 0.5, tap: 0.05 })); hit(b, 0.3, 1568, { len: 1.05, tap: 0.2 }); }],
];
function wav(b) {
  const o = Buffer.alloc(44 + b.length * 2);
  o.write('RIFF', 0); o.writeUInt32LE(36 + b.length * 2, 4); o.write('WAVEfmt ', 8); o.writeUInt32LE(16, 16); o.writeUInt16LE(1, 20); o.writeUInt16LE(1, 22);
  o.writeUInt32LE(SR, 24); o.writeUInt32LE(SR * 2, 28); o.writeUInt16LE(2, 32); o.writeUInt16LE(16, 34); o.write('data', 36); o.writeUInt32LE(b.length * 2, 40);
  b.forEach((x, i) => o.writeInt16LE(Math.round(x * 32767), 44 + i * 2));
  return o;
}
fs.mkdirSync(OUT, { recursive: true });
const cards = [];
for (const [file, name, desc, sec, make] of LIST) {
  const b = new Float64Array(Math.round(sec * SR)); make(b);
  const fade = Math.round(0.25 * SR); for (let i = 0; i < fade; i++) b[b.length - 1 - i] *= i / fade; // 끝을 부드럽게
  // 후보끼리 크기가 비슷하게 들리도록: 가장 큰 0.2초의 평균 크기를 맞추고, 깨지지 않게 최고 0.85
  const w = Math.round(0.2 * SR); let e = 0, top = 0;
  for (let i = 0; i < b.length; i++) { e += b[i] ** 2 - (i >= w ? b[i - w] ** 2 : 0); top = Math.max(top, e); }
  const pk = b.reduce((m, x) => Math.max(m, Math.abs(x)), 0), g = Math.min(0.2 / Math.sqrt(top / w), 0.85 / pk);
  for (let i = 0; i < b.length; i++) b[i] *= g;
  const data = wav(b); fs.writeFileSync(path.join(OUT, file + '.wav'), data);
  if (file === PICK) fs.writeFileSync(path.resolve(import.meta.dirname, '../public/sfx/oven.wav'), data);
  console.log(file, sec + 's', 'peak', (pk * g).toFixed(2), 'rms', (Math.sqrt(top / w) * g).toFixed(3), 'end', Math.abs(b[b.length - 1]).toFixed(4));
  cards.push(`<button><b>${name}</b><span>${desc}</span><audio preload="auto" src="data:audio/wav;base64,${data.toString('base64')}"></audio></button>`);
}
fs.writeFileSync(path.join(OUT, '들어보기.html'), `<!DOCTYPE html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>오븐 땡! 효과음 고르기</title>
<style>body{font-family:'Malgun Gothic',sans-serif;background:#FFF6E6;color:#4A3322;max-width:640px;margin:40px auto;padding:0 20px}h1{font-size:26px}
button{display:block;width:100%;text-align:left;font:inherit;color:inherit;background:#fff;border:2px solid #E9C79A;border-radius:18px;padding:18px 22px;margin:12px 0;cursor:pointer}
button:hover{background:#FFFBF3}button.on{border-color:#E5492A;background:#FFEFE6}b{display:block;font-size:21px;margin-bottom:4px}span{font-size:16px}</style>
<h1>오븐 “땡!” 효과음 고르기</h1><p>칸을 누르면 소리가 나요.</p>${cards.map((c, i) => c.replace('<b>', `<b>${i + 1}. `)).join('\n')}
<script>const B=[...document.querySelectorAll('button')];B.forEach(b=>b.onclick=()=>{B.forEach(x=>{const a=x.querySelector('audio');a.pause();a.currentTime=0;x.classList.remove('on')});b.classList.add('on');b.querySelector('audio').play()})</script></html>`);
