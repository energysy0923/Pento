// Background music: basic.mp3 at home (from the end of the start screen until the trip fades out),
// math.mp3 in the number village (bakery shelf, problems, rewards — one unbroken loop).
// Separate from speech.ts SOUND (the read-aloud voice), which is off for now.
//
// Volume goes through Web Audio gain nodes, because iPad/iPhone Safari ignores audio.volume.
// Browsers block sound until the first touch, so a blocked start waits for the first tap.

export type Track = 'basic' | 'math';

/** how loud the music is (0–1). Kept low so it stays in the background. */
export const MUSIC_VOLUME = 0.4;
export const FADE_IN_MS = 1200;
export const FADE_OUT_MS = 1000;

const SRC: Record<Track, string> = { basic: 'music/basic.mp3', math: 'music/math.mp3' };

type Ch = { el: HTMLAudioElement; gain: GainNode | null; stopT?: number };

// automated checks run silently, unless a check asks for music (window.__musicTest)
const enabled = () => typeof window !== 'undefined' && (!navigator.webdriver || !!(window as any).__musicTest);

let ctx: AudioContext | null = null;
const ch: Partial<Record<Track, Ch>> = {};
let want: Track | null = null;
let hidden = false;

function setup() {
  if (ctx || !enabled()) return;
  const AC = window.AudioContext || (window as any).webkitAudioContext;
  ctx = AC ? new AC() : null;
  (Object.keys(SRC) as Track[]).forEach((t) => {
    const el = new Audio(SRC[t]);
    el.loop = true;
    el.preload = 'auto';
    let gain: GainNode | null = null;
    if (ctx) {
      gain = ctx.createGain();
      gain.gain.value = 0;
      ctx.createMediaElementSource(el).connect(gain).connect(ctx.destination);
    } else el.volume = 0;
    ch[t] = { el, gain };
  });
  // the first touch unlocks sound
  const unlock = () => { void kick(); };
  window.addEventListener('pointerdown', unlock, true);
  window.addEventListener('keydown', unlock, true);
  // tab or app in the background: pause, then carry on where it stopped
  document.addEventListener('visibilitychange', () => {
    hidden = document.hidden;
    if (hidden) { Object.values(ch).forEach((c) => c!.el.pause()); void ctx?.suspend(); }
    else void kick();
  });
}

function ramp(c: Ch, to: number, ms: number) {
  if (c.gain && ctx) {
    const g = c.gain.gain, now = ctx.currentTime;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(to, now + ms / 1000);
  } else {
    // no Web Audio: step the element volume
    const from = c.el.volume, t0 = performance.now();
    const step = () => {
      const k = Math.min(1, (performance.now() - t0) / ms);
      c.el.volume = from + (to - from) * k;
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
}

/** start whatever should be playing (after a touch, or coming back to the tab) */
async function kick() {
  if (!ctx && !Object.keys(ch).length) return;
  if (hidden) return;
  try { if (ctx && ctx.state !== 'running') await ctx.resume(); } catch { /* still locked */ }
  if (want) {
    const c = ch[want]!;
    if (c.el.paused) c.el.play().catch(() => { /* waits for the first touch */ });
  }
}

/** crossfade to a track, or fade everything out (null). Calling it again with the same track does nothing. */
export function playMusic(t: Track | null, fadeMs?: number) {
  if (!enabled()) return;
  setup();
  if (t === want) return;
  const prev = want;
  want = t;
  if (prev) {
    const c = ch[prev]!;
    const ms = fadeMs ?? FADE_OUT_MS;
    ramp(c, 0, ms);
    clearTimeout(c.stopT);
    c.stopT = window.setTimeout(() => { if (want !== prev) c.el.pause(); }, ms + 50);
  }
  if (t) {
    const c = ch[t]!;
    clearTimeout(c.stopT);
    ramp(c, MUSIC_VOLUME, fadeMs ?? FADE_IN_MS);
    void kick();
  }
}

// for checks: which track is wanted and how each one is doing
if (import.meta.env.DEV && typeof window !== 'undefined') {
  (window as any).__music = () => ({
    want,
    ctx: ctx?.state ?? null,
    tracks: Object.fromEntries((Object.keys(ch) as Track[]).map((t) => {
      const c = ch[t]!;
      return [t, { paused: c.el.paused, time: +c.el.currentTime.toFixed(2), gain: +(c.gain ? c.gain.gain.value : c.el.volume).toFixed(3) }];
    })),
  });
}
