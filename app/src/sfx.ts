// 짧은 효과음. 지금은 첫 로딩 화면 소리 하나(sfx/splash.wav, tools/make-splash-sfx.mjs로 만듦).
// 뿅 = 아이콘이 뜰 때(0s), 도·레·미·솔·도 = 캐릭터 5명이 하나씩 올라올 때(1.30~1.90s), 반짝 = 다 나온 뒤.
// 화면 움직임과 맞춰야 해서, 화면이 그려진 순간에 시작하고 막히면(첫 터치 전 브라우저 정책) 늦게 틀지 않는다.

// hello: 친구 고르기 화면 첫 말풍선 '안녕! 함께할 친구를 골라 줘!' 펜토 목소리 (사용자 녹음, 말/ 폴더 원본)
// 친구 자기소개(친구를 누르면): pento '나는 펜토! 연필이야…', eraser '나는 지우니! 지우개지…', scissors '나는 가위 싹둑이야!…', glue '나는 쫀쫀이! 풀이지…', ruler '내 이름은 재미라고 해!…' (사용자 녹음, 말/ 폴더 원본)
const SRC = { splash: 'sfx/splash.wav', hello: 'voice/hello-pick.mp3', pento: 'voice/pento-intro.mp3', eraser: 'voice/eraser-intro.mp3', scissors: 'voice/scissors-intro.mp3', glue: 'voice/glue-intro.mp3', ruler: 'voice/ruler-intro.mp3' } as const;
export type Sfx = keyof typeof SRC;
export const SFX_VOLUME = 0.7;
const VOL: Partial<Record<Sfx, number>> = { hello: 1, pento: 1, eraser: 1, scissors: 1, glue: 1, ruler: 1 }; // 목소리는 또렷하게

// automated checks run silently
const enabled = () => typeof window !== 'undefined' && !navigator.webdriver;

let ctx: AudioContext | null = null;
const buf: Partial<Record<Sfx, Promise<AudioBuffer | null>>> = {};

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || (window as any).webkitAudioContext;
    ctx = AC ? new AC() : null;
  }
  return ctx;
}

/** 미리 받아 두기 (첫 화면이 뜨기 전에 부르면 바로 소리가 남) */
export function loadSfx(name: Sfx) {
  if (!enabled() || !audio()) return;
  buf[name] ??= fetch(SRC[name])
    .then((r) => r.arrayBuffer())
    .then((a) => new Promise<AudioBuffer>((ok, no) => ctx!.decodeAudioData(a, ok, no)))
    .catch(() => null);
}

let playing: AudioBufferSourceNode | null = null;

/** 울리고 있는 소리 멈춤 (예: 아이가 친구를 고르면 인사말 멈춤) */
export function stopSfx() { try { playing?.stop(); } catch { /* already done */ } playing = null; }

/** 지금 바로 한 번 울림. 소리가 막혀 있으면 조용히 넘어감. */
export async function playSfx(name: Sfx) {
  if (!enabled() || !audio()) return;
  loadSfx(name);
  try { if (ctx!.state !== 'running') await ctx!.resume(); } catch { /* locked */ }
  const t0 = performance.now();
  const b = await buf[name];
  // 소리가 막혔거나 받는 데 오래 걸려 화면과 어긋나면 틀지 않음
  if (!b || ctx!.state !== 'running' || performance.now() - t0 > 400) return;
  const src = ctx!.createBufferSource();
  const g = ctx!.createGain();
  g.gain.value = VOL[name] ?? SFX_VOLUME;
  src.buffer = b;
  src.connect(g).connect(ctx!.destination);
  src.onended = () => { if (playing === src) playing = null; };
  playing = src;
  src.start();
}
