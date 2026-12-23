// 공통 목소리 (한 목소리, 어떤 친구를 골라도 같음): 화면 문장 글자로 녹음을 찾음.
// 파일·목록은 tools/make-common-voice.mjs가 말/대본/공통 + 말/<녹음 폴더>로 만듦 (voice/commonLines.ts).
import { COMMON_BAKE_Q, COMMON_PUZZLE_Q } from './commonLines';

const key = (s: string) => s.normalize('NFC').replace(/식빵/g, '빵').replace(/[^0-9A-Za-z가-힣ㄱ-ㅎㅏ-ㅣ]/g, '');

/** 빵집 문제 문장(고르기 전 '식빵' 문장) → 녹음 파일 (없으면 null) */
export function bakeQPath(text: string | null | undefined): string | null {
  if (!text) return null;
  const f = COMMON_BAKE_Q[key(text)];
  return f ? `voice/common/${f}` : null;
}

/** 퍼즐 탑 문제 문장(thinkSay) → 녹음 파일 (없으면 null) */
export function puzzleQPath(text: string | null | undefined): string | null {
  if (!text) return null;
  const f = COMMON_PUZZLE_Q[key(text)];
  return f ? `voice/common/${f}` : null;
}
