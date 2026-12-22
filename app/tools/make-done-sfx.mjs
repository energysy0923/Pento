// 친구 고르기 '다 했어요' 효과음. 앱은 j(또로롱! 유리 종): node tools/make-done-sfx.mjs public/sfx/done.wav j
// a: 빠르게 올라가는 마림바(솔·도·미·솔) + 밝은 화음 '따-단!' + 반짝 가루
// b: 통통 두 번 뛰어오르는 소리 + 종 화음 '띠링~'
import fs from 'fs';
const kind = process.argv[3] || 'a';
const SR = 44100, DUR = { a: 1.9, b: 1.7, c: 1.9, d: 1.8, e: 1.8, f: 1.6, g: 1.0, h: 1.6, i: 1.2, j: 1.4, k: 1.3 }[kind], N = Math.floor(SR * DUR);
const out = new Float32Array(N);
const add = (t0, fn, len) => { const s = Math.floor(t0 * SR), e = Math.min(N, s + Math.floor(len * SR)); for (let i = s; i < e; i++) out[i] += fn((i - s) / SR); };
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
const marimba = (f, amp, d = 7) => (t) => amp * Math.min(1, t / 0.004) * (Math.sin(2 * Math.PI * f * t) * Math.exp(-t * d) + 0.35 * Math.sin(2 * Math.PI * f * 3.98 * t) * Math.exp(-t * 22));
const bell = (f, amp, d = 3.2) => (t) => amp * Math.min(1, t / 0.002) * (Math.sin(2 * Math.PI * f * t) * Math.exp(-t * d) + 0.5 * Math.sin(2 * Math.PI * f * 2.76 * t) * Math.exp(-t * 5) + 0.25 * Math.sin(2 * Math.PI * f * 5.4 * t) * Math.exp(-t * 9));
// 부드러운 오르간 같은 화음 소리(살짝 떨림)
const pad = (f, amp) => (t) => { const env = Math.min(1, t / 0.02) * Math.exp(-t * 2.2); const v = 1 + 0.004 * Math.sin(2 * Math.PI * 5.5 * t); return amp * env * (Math.sin(2 * Math.PI * f * v * t) + 0.3 * Math.sin(2 * Math.PI * 2 * f * v * t) + 0.12 * Math.sin(2 * Math.PI * 3 * f * v * t)); };
// 작은 나팔(배음 많은 소리, 살짝 떨림)
const brass = (f, amp, len) => (t) => { const env = Math.min(1, t / 0.025) * (t < len ? 1 : Math.exp(-(t - len) * 14)); const v = 1 + (t > 0.15 ? 0.006 * Math.sin(2 * Math.PI * 6 * t) : 0); let x = 0; for (let h = 1; h <= 8; h++) x += Math.sin(2 * Math.PI * f * v * h * t) / h * (h < 4 ? 1 : 0.6); return amp * env * x * 0.6; };
// 통 튀어오르기(짧게 위로 휘는 소리)
const hop = (f0, f1, amp) => (t) => { const k = 30; const ph = 2 * Math.PI * (f0 * t + (f1 - f0) * (t - (1 - Math.exp(-t * k)) / k)); return amp * Math.sin(ph) * Math.exp(-t * 16) * Math.min(1, t / 0.003); };

if (kind === 'a') {
  [67, 72, 76, 79].forEach((m, i) => add(0.02 + i * 0.075, marimba(hz(m), 0.5, 9), 0.6));
  const t1 = 0.36; // 따-단!
  [72, 76, 79, 84].forEach((m) => add(t1, pad(hz(m), 0.16), 1.4));
  add(t1, marimba(hz(84), 0.5, 5), 1.2);
  add(t1 + 0.02, bell(hz(96), 0.18), 1.2);
  for (let k = 0; k < 6; k++) add(t1 + 0.1 + k * 0.06, bell(hz(100 + (k % 3) * 3), 0.05), 0.4);
} else if (kind === 'c') {
  // c: 빰빠밤~! 작은 나팔 팡파레
  [[0, 67, 0.09], [0.11, 67, 0.09], [0.22, 72, 0.7]].forEach(([t, m, l]) => { add(0.02 + t, brass(hz(m), 0.32, l), l + 0.3); add(0.02 + t, brass(hz(m + 4), 0.14, l), l + 0.3); });
  add(0.24, bell(hz(96), 0.12), 1.2);
  for (let k = 0; k < 6; k++) add(0.34 + k * 0.06, bell(hz(100 + (k % 3) * 3), 0.05), 0.4);
} else if (kind === 'd') {
  // d: 뾰로로롱~ 마법 하프가 쭉 올라가고 반짝
  const sc = [60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84, 86, 88, 91];
  sc.forEach((m, i) => add(0.02 + i * 0.035, bell(hz(m), 0.16, 6), 0.7));
  add(0.55, bell(hz(96), 0.22, 2.4), 1.2);
  add(0.6, bell(hz(91), 0.14, 2.4), 1.2);
} else if (kind === 'e') {
  // e: 뽁! 하고 도장 찍듯 + 딩동댕 실로폰
  add(0.02, (t) => 0.6 * Math.sin(2 * Math.PI * (180 * t - 900 * t * t)) * Math.exp(-t * 40), 0.12);
  [[0.16, 72], [0.32, 76], [0.48, 79]].forEach(([t, m]) => add(t, marimba(hz(m + 12), 0.45, 6), 0.9));
  [84, 88, 91].forEach((m) => add(0.48, pad(hz(m - 12), 0.08), 1.2));
  for (let k = 0; k < 5; k++) add(0.55 + k * 0.07, bell(hz(100 + (k % 2) * 4), 0.05), 0.4);
} else if (kind === 'f') {
  // f: 한 음 종소리 딩~
  add(0.01, bell(hz(84), 0.5, 2.2), 1.6);
} else if (kind === 'g') {
  // g: 한 음 마림바 통!
  add(0.01, marimba(hz(79), 0.6, 6), 1.0);
} else if (kind === 'h') {
  // h: 한 음 칼림바 띵~ (부드럽고 맑게)
  add(0.01, (t) => 0.55 * Math.min(1, t / 0.003) * (Math.sin(2 * Math.PI * hz(81) * t) * Math.exp(-t * 3) + 0.18 * Math.sin(2 * Math.PI * hz(81) * 5.9 * t) * Math.exp(-t * 18)), 1.6);
} else if (kind === 'i') {
  // i: 또로롱! 마림바 세 음 빠르게(미·솔·도), 마지막 음을 또렷하게
  [[0, 76, 0.4], [0.06, 79, 0.4], [0.12, 84, 0.6]].forEach(([t, m, a]) => add(0.01 + t, marimba(hz(m), a, t < 0.1 ? 10 : 5), 1.0));
} else if (kind === 'j') {
  // j: 또로롱! 유리 종 세 음 빠르게
  [[0, 79, 0.22], [0.055, 84, 0.22], [0.11, 88, 0.34]].forEach(([t, m, a]) => add(0.01 + t, bell(hz(m), a, t < 0.1 ? 5 : 2.6), 1.3));
} else if (kind === 'k') {
  // k: 또로로롱! 칼림바 네 음 빠르게
  const kal = (f, amp, d) => (t) => amp * Math.min(1, t / 0.003) * (Math.sin(2 * Math.PI * f * t) * Math.exp(-t * d) + 0.18 * Math.sin(2 * Math.PI * f * 5.9 * t) * Math.exp(-t * 18));
  [[0, 72], [0.05, 76], [0.1, 79], [0.15, 84]].forEach(([t, m], i) => add(0.01 + t, kal(hz(m), i < 3 ? 0.35 : 0.55, i < 3 ? 8 : 3.5), 1.2));
} else {
  add(0.02, hop(380, 760, 0.45), 0.25);
  add(0.17, hop(520, 1040, 0.45), 0.25);
  const t1 = 0.34;
  [84, 88, 91].forEach((m, i) => add(t1 + i * 0.03, bell(hz(m), 0.22, 2.6), 1.3));
  add(t1, marimba(hz(72), 0.35, 4), 1.2);
  for (let k = 0; k < 5; k++) add(t1 + 0.15 + k * 0.07, bell(hz(98 + (k % 2) * 4), 0.05), 0.4);
}

for (let i = N - 1; i >= 0; i--) { const d = i - Math.floor(0.09 * SR); if (d >= 0) out[i] += out[d] * 0.2; }
let peak = 0; for (let i = 0; i < N; i++) { out[i] *= Math.min(1, (N - i) / (0.2 * SR)); peak = Math.max(peak, Math.abs(out[i])); }
const g = 0.85 / peak;
const buf = Buffer.alloc(44 + N * 2);
buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 2, 4); buf.write('WAVE', 8); buf.write('fmt ', 12);
buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22); buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34);
buf.write('data', 36); buf.writeUInt32LE(N * 2, 40);
for (let i = 0; i < N; i++) buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, out[i] * g)) * 32767), 44 + i * 2);
fs.writeFileSync(process.argv[2], buf);
console.log('ok', process.argv[2]);
