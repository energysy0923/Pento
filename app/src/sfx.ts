// 짧은 효과음. 지금은 첫 로딩 화면 소리 하나(sfx/splash.wav, tools/make-splash-sfx.mjs로 만듦).
// 뿅 = 아이콘이 뜰 때(0s), 도·레·미·솔·도 = 캐릭터 5명이 하나씩 올라올 때(1.30~1.90s), 반짝 = 다 나온 뒤.
// 화면 움직임과 맞춰야 해서, 화면이 그려진 순간에 시작하고 막히면(첫 터치 전 브라우저 정책) 늦게 틀지 않는다.

// done: 친구 고르기 '다 했어요'(이름 쓰고 누르면) 또로롱! 유리 종 세 음 (tools/make-done-sfx.mjs j)
// hop: '다 했어요' 뒤 캐릭터가 가운데로 콩·콩(공중제비)·콩 뛰어가는 소리, 누른 순간부터 heroGo 움직임과 맞춤 (tools/make-hop-sfx.mjs)
// oven: 레벨 통과 오븐에서 빵이 다 구워진 순간 또로롱 땡! (tools/make-oven-sfx.mjs)
// <친구>Go: 가운데 도착해 말풍선 '이제 나와 함께 쑥쑥나라로 떠나볼까~? 출발!'이 뜰 때 고른 친구 목소리 (사용자 녹음 '<이름>고고', 말/ 폴더 원본)
// hello: 친구 고르기 화면 첫 말풍선 '안녕! 함께할 친구를 골라 줘!' 펜토 목소리 (사용자 녹음, 말/ 폴더 원본)
// 친구 자기소개(친구를 누르면): pento '나는 펜토! 연필이야…', eraser '나는 지우니! 지우개지…', scissors '나는 가위 싹둑이야!…', glue '나는 쫀쫀이! 풀이지…', ruler '내 이름은 재미라고 해!…' (사용자 녹음, 말/ 폴더 원본)
const BASE = { splash: 'sfx/splash.wav', done: 'sfx/done.wav', hop: 'sfx/hop.wav', oven: 'sfx/oven.wav', hello: 'voice/hello-pick.mp3', pento: 'voice/pento-intro.mp3', eraser: 'voice/eraser-intro.mp3', scissors: 'voice/scissors-intro.mp3', glue: 'voice/glue-intro.mp3', ruler: 'voice/ruler-intro.mp3', pentoGo: 'voice/pento-go.mp3', eraserGo: 'voice/eraser-go.mp3', scissorsGo: 'voice/scissors-go.mp3', glueGo: 'voice/glue-go.mp3', rulerGo: 'voice/ruler-go.mp3' } as const;
// 홈에서 마을을 고르면 내 친구가 그 마을 말풍선을 읽어 줌: village-<친구>-<ko 한글|ma 숫자|en 영어|ha 한자>.mp3 (사용자 녹음, 말/마을선택 원본)
const VCH = ['pento', 'eraser', 'scissors', 'glue', 'ruler'] as const;
const VSUB = ['ko', 'ma', 'en', 'ha'] as const;
// 출발~도착: trip-<친구>-<ready 좋아 준비! | go 숫자 마을로 출발~! | arrive 도착했어! | where 어디로 갈까?>.mp3, trip-together '우리도 같이가!'(모두 같은 목소리) (사용자 녹음, 말/출발준비 원본)
const TKIND = ['ready', 'go', 'goKo', 'goEn', 'goHa', 'arrive', 'where'] as const; // go 숫자, goKo 한글, goEn 영어, goHa 한자 마을로 출발~! (goKo·goEn·goHa: 말/출발준비2 원본)
export type TripSfx = `t_${(typeof VCH)[number]}_${(typeof TKIND)[number]}`;
export type VillageSfx = `v_${(typeof VCH)[number]}_${(typeof VSUB)[number]}`;
export type Sfx = keyof typeof BASE | VillageSfx | TripSfx | 'together';
const SRC = { ...BASE } as Record<Sfx, string>;
for (const c of VCH) for (const k of VSUB) SRC[`v_${c}_${k}` as VillageSfx] = `voice/village-${c}-${k}.mp3`;
for (const c of VCH) for (const k of TKIND) SRC[`t_${c}_${k}` as TripSfx] = `voice/trip-${c}-${k}.mp3`;
SRC.together = 'voice/trip-together.mp3';
export const SFX_VOLUME = 0.7;
const VOL: Partial<Record<string, number>> = { hello: 1, pento: 1, eraser: 1, scissors: 1, glue: 1, ruler: 1, pentoGo: 1, eraserGo: 1, scissorsGo: 1, glueGo: 1, rulerGo: 1 }; // 목소리는 또렷하게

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

// 지금 울리는 소리들. 목소리(voice/)는 한 번에 하나만: 새 목소리가 나오거나 버튼을 누르면 하던 말은 멈춤.
const live = new Set<{ src: AudioBufferSourceNode; voice: boolean }>();
let gen = 0; // 멈춤 신호. 받는 중이던(아직 안 울린) 소리도 이 값이 바뀌면 틀지 않음
let voiceGen = 0;
const isVoice = (name: Sfx) => SRC[name].startsWith('voice/');

function stopWhere(pick: (v: boolean) => boolean) {
  for (const x of [...live]) if (pick(x.voice)) { try { x.src.stop(); } catch { /* already done */ } live.delete(x); }
}

/** 울리고 있는 소리 모두 멈춤 (예: 화면을 넘기면) */
export function stopSfx() { gen++; voiceGen++; stopWhere(() => true); }

/** 하던 말(목소리)만 멈춤 */
/** 지금 목소리가 나오는 중인가 (앞 말이 끝난 뒤에 말하려고) */
export const voiceBusy = () => [...live].some((x) => x.voice);
export function stopVoice() { voiceGen++; stopWhere((v) => v); }

// 말하는 도중에 버튼(친구 카드, 큰 캐릭터, 다 했어요 등)을 누르면 그 말은 멈춤. 이름 칸에 글씨를 쓰려고 누를 때는 계속 말함.
// 화면 쪽 누르기 처리보다 먼저 돌도록 모듈을 불러올 때 등록함(그 처리에서 새 목소리를 틀면 그건 그대로 나옴).
if (typeof window !== 'undefined') {
  window.addEventListener('pointerdown', (e) => {
    const el = e.target as Element | null;
    if (el?.closest?.('button, a, select, [role=button], .pk, .acro')) stopVoice();
  }, true);
}

// 파일을 기다려 주는 시간. 효과음은 화면 움직임과 맞아야 해서 짧게, 목소리는 조금 늦어도 빠지는 것보다 나아서 길게.
// 기다리는 사이 다른 버튼을 누르거나 새 목소리가 나오면 (voiceGen) 늦은 말은 하지 않음.
const WAIT_SFX = 400, WAIT_VOICE = 1500;

/** 지금 바로 한 번 울림. 소리가 막혀 있으면 조용히 넘어감. */
export async function playSfx(name: Sfx) {
  if (!enabled() || !audio()) return;
  loadSfx(name);
  const voice = isVoice(name);
  const g0 = gen, v0 = voiceGen;
  try { if (ctx!.state !== 'running') await ctx!.resume(); } catch { /* locked */ }
  const t0 = performance.now();
  const b = await buf[name];
  // 소리가 막혔거나 받는 데 오래 걸려 화면과 어긋나면 틀지 않음. 기다리는 사이 멈춤 신호가 왔어도 틀지 않음.
  if (!b || ctx!.state !== 'running' || performance.now() - t0 > (voice ? WAIT_VOICE : WAIT_SFX)) return;
  if (gen !== g0 || (voice && voiceGen !== v0)) return;
  if (voice) stopVoice(); // 목소리는 겹치지 않게
  const src = ctx!.createBufferSource();
  const g = ctx!.createGain();
  g.gain.value = VOL[name] ?? (voice ? 1 : SFX_VOLUME); // 목소리는 또렷하게
  src.buffer = b;
  src.connect(g).connect(ctx!.destination);
  const me = { src, voice };
  src.onended = () => live.delete(me);
  live.add(me);
  src.start();
}

// ---- 한글 마을 녹음 (사용자가 나중에 넣음): public/voice/hangul/
//   word-<낱말>.mp3 (예: word-나비.mp3) · name-<자음>.mp3 (기역) · sound-<자음>.mp3 (그) · syl-<글자>.mp3 (가)
//   파일이 없으면 조용히 넘어감 (loadSfx가 null로 둠)
export function playPath(path: string) {
  (SRC as Record<string, string>)[path] ??= path;
  return playSfx(path as Sfx);
}
export function preloadPaths(paths: string[]) {
  for (const p of paths) { (SRC as Record<string, string>)[p] ??= p; loadSfx(p as Sfx); }
}

/** 목소리 여러 개를 차례로: 앞 말이 끝나면 gapMs 쉬고 다음 말 (예: 친구 '레벨 통과!' → 해설 '식빵 친구가 나왔어!').
 *  버튼을 누르거나 다른 목소리가 나오면 남은 말은 하지 않음. 첫 말은 playSfx처럼 늦게 받아지면(WAIT_VOICE) 통째로 건너뜀. */
export async function playVoiceSeq(paths: string[], gapMs = 150) {
  if (!enabled() || !audio() || !paths.length) return;
  for (const p of paths) { (SRC as Record<string, string>)[p] ??= p; loadSfx(p as Sfx); }
  const g0 = gen, v0 = voiceGen;
  try { if (ctx!.state !== 'running') await ctx!.resume(); } catch { /* locked */ }
  const t0 = performance.now();
  const first = await buf[paths[0] as Sfx];
  if (!first || ctx!.state !== 'running' || performance.now() - t0 > WAIT_VOICE) return;
  if (gen !== g0 || voiceGen !== v0) return;
  stopVoice(); // 하던 말은 멈추고
  const mine = voiceGen;
  for (let i = 0; i < paths.length; i++) {
    const b = i === 0 ? first : await buf[paths[i] as Sfx];
    if (gen !== g0 || voiceGen !== mine) return;
    if (!b) continue;
    const src = ctx!.createBufferSource();
    const g = ctx!.createGain();
    g.gain.value = 1;
    src.buffer = b;
    src.connect(g).connect(ctx!.destination);
    const me = { src, voice: true };
    const ended = new Promise<void>((ok) => { src.onended = () => { live.delete(me); ok(); }; });
    live.add(me);
    src.start();
    await ended;
    if (gen !== g0 || voiceGen !== mine) return;
    if (i < paths.length - 1) await new Promise((ok) => setTimeout(ok, gapMs));
  }
}
