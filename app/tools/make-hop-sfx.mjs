// 친구 고르기 '다 했어요' 뒤 캐릭터가 가운데로 콩·콩·콩 점프해 가는 소리. node tools/make-hop-sfx.mjs <out.wav> [pop|tada|boing]
// '다 했어요'를 누른 순간(0s)에 틀면 OnboardingBg__heroGo(1.2s 뒤 시작, 2.6s)와 맞음 (아래 시각 + OFF 0.7s):
// 뛰기 0.50 / 착지 1.36 · 뛰기 1.48 (공중제비, 정점 1.80) 착지 2.22 · 뛰기 2.35 / 착지 3.10 / 말풍선 4.10
import fs from 'fs';
// 버튼을 누르고 또로롱이 먼저 들리도록 움직임이 1.2s 뒤 시작(전엔 .5s) → 아래 시각 모두 OFF만큼 늦춤
const OFF = 0.7;
const SR = 44100, DUR = 5.4, N = Math.floor(SR * DUR);
const out = new Float32Array(N);
const add = (t0, fn, len) => { const s = Math.floor((t0 + OFF) * SR), e = Math.min(N, s + Math.floor(len * SR)); for (let i = s; i < e; i++) out[i] += fn((i - s) / SR); };
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
// 뿅(튀어오름): 위로 휘는 사인 + 살짝 스프링 떨림
const spring = (f0, f1, amp) => (t) => { const k = 22; const ph = 2 * Math.PI * (f0 * t + (f1 - f0) * (t - (1 - Math.exp(-t * k)) / k)); const wob = 1 + 0.25 * Math.sin(2 * Math.PI * 28 * t) * Math.exp(-t * 10); return amp * Math.sin(ph * wob) * Math.exp(-t * 9) * Math.min(1, t / 0.004); };
// 통(착지): 낮게 떨어지는 둥근 소리 + 나무 톡
const thud = (amp) => (t) => { const f = 90 + 90 * Math.exp(-t * 30); const ph = 2 * Math.PI * (90 * t + 90 * (1 - Math.exp(-t * 30)) / 30); return amp * Math.min(1, t / 0.002) * (Math.sin(ph) * Math.exp(-t * 18) + 0.4 * Math.sin(2 * Math.PI * hz(67) * t) * Math.exp(-t * 25)) * (f > 0 ? 1 : 0); };
const bell = (f, amp, d = 3.2) => (t) => amp * Math.min(1, t / 0.002) * (Math.sin(2 * Math.PI * f * t) * Math.exp(-t * d) + 0.5 * Math.sin(2 * Math.PI * f * 2.76 * t) * Math.exp(-t * 5) + 0.25 * Math.sin(2 * Math.PI * f * 5.4 * t) * Math.exp(-t * 9));
// 휘릭(공중제비): 바람 소리, 소리 높이가 올라갔다 내려옴
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
const whoosh = (len, amp) => { let lp = 0, bp = 0; return (t) => { const x = t / len; const env = Math.sin(Math.PI * Math.min(1, x)) ** 2; const fc = 500 + 1800 * Math.sin(Math.PI * Math.min(1, x)); const a = 2 * Math.PI * fc / SR; lp += a * (rnd() - lp); bp += a * (lp - bp); return amp * env * (lp - bp) * 6; }; };

const hops = [[0.50, 1.36, 1.0], [1.48, 2.22, 1.12], [2.35, 3.10, 1.26]];
hops.forEach(([up, down, k], i) => {
  add(up, spring(300 * k, 820 * k, 0.5), 0.35);
  add(down, thud(i === 2 ? 0.7 : 0.55), 0.3);
});
add(1.52, whoosh(0.66, 0.35), 0.7);
// 도착 뒤 끝소리 (argv[3]): pop = 착지 뒤 잠깐 쉬고 말풍선이 뜰 때(4.10s) 퐁! / tada = 착지하며 마림바 화음 짠! / boing = 뽀잉~
const end = process.argv[3] || 'pop';
const marimba = (f, amp, d = 6) => (t) => amp * Math.min(1, t / 0.004) * (Math.sin(2 * Math.PI * f * t) * Math.exp(-t * d) + 0.35 * Math.sin(2 * Math.PI * f * 3.98 * t) * Math.exp(-t * 22));
if (end === 'pop') {
  // 물방울 퐁: 짧게 위로 튀는 맑은 소리 두 겹
  const pop = (f0, amp) => (t) => { const f = f0 * (1 + 1.2 * (1 - Math.exp(-t * 60))); return amp * Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 26) * Math.min(1, t / 0.002); };
  add(4.10, pop(520, 0.6), 0.3);
  add(4.10, marimba(hz(84), 0.22, 9), 0.5);
} else if (end === 'tada') {
  [72, 76, 79].forEach((m) => add(3.12, marimba(hz(m), 0.3, 4.5), 1.0));
} else if (end === 'boing') {
  const boing = (amp) => (t) => { const f = 330 * (1 + 0.35 * Math.sin(2 * Math.PI * 9 * t) * Math.exp(-t * 4)); return amp * Math.sin(2 * Math.PI * f * t + 2 * Math.sin(2 * Math.PI * 9 * t)) * Math.exp(-t * 5) * Math.min(1, t / 0.004); };
  add(3.14, boing(0.45), 0.8);
}

let peak = 0; for (let i = 0; i < N; i++) { out[i] *= Math.min(1, (N - i) / (0.2 * SR)); peak = Math.max(peak, Math.abs(out[i])); }
const g = 0.85 / peak;
const buf = Buffer.alloc(44 + N * 2);
buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 2, 4); buf.write('WAVE', 8); buf.write('fmt ', 12);
buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22); buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34);
buf.write('data', 36); buf.writeUInt32LE(N * 2, 40);
for (let i = 0; i < N; i++) buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, out[i] * g)) * 32767), 44 + i * 2);
fs.writeFileSync(process.argv[2], buf);
console.log('ok', process.argv[2]);
