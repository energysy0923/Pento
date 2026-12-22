// 쑥쑥펜 첫 로딩 효과음: 통통 마림바 4음 올라가기 + 반짝 종소리 + 뿅
import fs from 'fs';
const SR = 44100, DUR = 3.7, N = Math.floor(SR * DUR);
const out = new Float32Array(N);
const add = (t0, fn, len) => { const s = Math.floor(t0 * SR), e = Math.min(N, s + Math.floor(len * SR)); for (let i = s; i < e; i++) out[i] += fn((i - s) / SR); };
const hz = (m) => 440 * 2 ** ((m - 69) / 12);

// 마림바 같은 통통 음 (사인 + 4배 배음, 빠른 감쇠)
const marimba = (f, amp) => (t) => {
  const a = Math.min(1, t / 0.004);
  return amp * a * (Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 7) + 0.35 * Math.sin(2 * Math.PI * f * 3.98 * t) * Math.exp(-t * 22));
};
// 반짝 종 (비정수 배음)
const bell = (f, amp) => (t) => {
  const a = Math.min(1, t / 0.002);
  return amp * a * (Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 3.2) + 0.5 * Math.sin(2 * Math.PI * f * 2.76 * t) * Math.exp(-t * 5) + 0.25 * Math.sin(2 * Math.PI * f * 5.4 * t) * Math.exp(-t * 9));
};
// 뿅 (위로 휘는 소리)
const boing = (amp) => (t) => {
  const f = 300 + 900 * (1 - Math.exp(-t * 18));
  return amp * Math.sin(2 * Math.PI * (300 * t + 900 * (t - (1 - Math.exp(-t * 18)) / 18))) * Math.exp(-t * 14) * Math.min(1, t / 0.003) * (f > 0 ? 1 : 0);
};

// 로딩 화면에 맞춤: 아이콘 등장(0s, pop .7s) = 뿅 / 캐릭터 5명 등장(1.30·1.45·1.60·1.75·1.90s) = 도 레 미 솔 도
add(0.04, boing(0.45), 0.35);
[72, 74, 76, 79, 84].forEach((m, i) => add(1.38 + i * 0.15, marimba(hz(m), 0.55), 1.2));
add(2.60, bell(hz(91), 0.28), 1.1);  // 다 나오면 반짝
add(2.68, bell(hz(96), 0.18), 1.0);
// 작은 반짝이 가루
for (let k = 0; k < 7; k++) add(2.64 + k * 0.07, bell(hz(98 + (k % 3) * 2), 0.06), 0.4);

// 살짝 울림(짧은 딜레이)
for (let i = N - 1; i >= 0; i--) { const d = i - Math.floor(0.11 * SR); if (d >= 0) out[i] += out[d] * 0.22; }
// 끝 페이드 + 정규화
let peak = 0; for (let i = 0; i < N; i++) { const fade = Math.min(1, (N - i) / (0.25 * SR)); out[i] *= fade; peak = Math.max(peak, Math.abs(out[i])); }
const g = 0.85 / peak;

const buf = Buffer.alloc(44 + N * 2);
buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 2, 4); buf.write('WAVE', 8); buf.write('fmt ', 12);
buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22); buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34);
buf.write('data', 36); buf.writeUInt32LE(N * 2, 40);
for (let i = 0; i < N; i++) buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, out[i] * g)) * 32767), 44 + i * 2);
fs.writeFileSync(process.argv[2], buf);
console.log('ok', process.argv[2]);
