// Reads text aloud with the device's Korean voice (works offline on iPad/iPhone and most Android).
// Pre-recorded voice files can replace this later without changing callers.
import { numRoute, numSay } from './voice/num';

// 소리는 지금 꺼 둠(2026-12-18 사용자 요청, 나중에 다시 넣기로). true로 바꾸면 읽어 주기와 스피커 버튼이 돌아온다.
export const SOUND = false;

let on = true;
export const setSpeech = (v: boolean) => { on = v; if (!v) speechSynthesis?.cancel(); };

function koVoice() {
  const vs = typeof speechSynthesis !== 'undefined' ? speechSynthesis.getVoices() : [];
  return vs.find((v) => v.lang === 'ko-KR' && /female|yuna|sora|heami|sunhi/i.test(v.name)) || vs.find((v) => v.lang?.startsWith('ko')) || null;
}

export function say(text: string) {
  // 숫자 마을에서는 녹음해 둔 대사면 그 목소리로 (voice/num.ts). 녹음 없는 말은 아래 기기 목소리(지금은 꺼 둠).
  if (text && numRoute() && numSay(text)) return;
  if (!SOUND || !on || typeof speechSynthesis === 'undefined' || !text) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text.replace(/−/g, ' 빼기 ').replace(/×/g, ' 곱하기 ').replace(/\+/g, ' 더하기 '));
  u.lang = 'ko-KR';
  u.rate = 0.92;
  u.pitch = 1.1;
  const v = koVoice();
  if (v) u.voice = v;
  speechSynthesis.speak(u);
}
