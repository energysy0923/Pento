// Reads text aloud with the device's Korean voice (works offline on iPad/iPhone and most Android).
// Pre-recorded voice files can replace this later without changing callers.
let on = true;
export const setSpeech = (v: boolean) => { on = v; if (!v) speechSynthesis?.cancel(); };

function koVoice() {
  const vs = typeof speechSynthesis !== 'undefined' ? speechSynthesis.getVoices() : [];
  return vs.find((v) => v.lang === 'ko-KR' && /female|yuna|sora|heami|sunhi/i.test(v.name)) || vs.find((v) => v.lang?.startsWith('ko')) || null;
}

export function say(text: string) {
  if (!on || typeof speechSynthesis === 'undefined' || !text) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text.replace(/−/g, ' 빼기 ').replace(/×/g, ' 곱하기 ').replace(/\+/g, ' 더하기 '));
  u.lang = 'ko-KR';
  u.rate = 0.92;
  u.pitch = 1.1;
  const v = koVoice();
  if (v) u.voice = v;
  speechSynthesis.speak(u);
}
