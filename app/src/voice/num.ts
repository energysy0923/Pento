// 숫자 마을(연산 빵집·퍼즐 탑·쓰기 공방) 녹음 목소리: 화면에 뜨는 대사 글자로 녹음을 찾아 틀어 줌.
// 대사 목록·파일은 tools/make-num-voice.mjs가 말/대본 + 말/숫자마을_<친구> 녹음으로 만듦 (voice/numLines.ts).
// - 친구마다 대본 전체(친구 반응·해설·숫자 친구 줄)를 자기 목소리로 녹음: 고른 친구 목소리로 틂.
// - 고른 친구 녹음이 아직 없으면 해설 줄(힌트 등)·숫자 친구 한 마디만 펜토 목소리로 대신, 친구 반응 줄(딩동댕! 등)은 조용히 (파일을 찾으러 가지도 않음).
import { playPath, playVoiceSeq, preloadPaths } from '../sfx';
import { currentProfile } from '../store';
import { NUM_PUZZLE_LV, NUM_WRITE_LV, NUM_BAKE_LV, NUM_FRIEND_HAS, NUM_LINES, NUM_NARRATOR } from './numLines';

const key = (s: string) => s.normalize('NFC').replace(/[^0-9A-Za-z가-힣ㄱ-ㅎㅏ-ㅣ]/g, '');

/** 이 대사의 녹음 파일 (없으면 null) */
export function numPath(text: string | null | undefined): string | null {
  if (!text) return null;
  const c = NUM_LINES[key(text)];
  if (!c) return null;
  const own = (ch: string) => { const h = NUM_FRIEND_HAS[ch]; return !!h && (h === 'all' || h.includes(c)); };
  const ch = currentProfile()?.char || 'pento';
  if (own(ch)) return `voice/num/${ch}-${c}.mp3`;
  // 고른 친구 녹음이 아직 없으면: 해설·숫자 친구 줄만 대신 읽어 주는 친구(펜토) 목소리로. 친구 반응 줄(딩동댕! 등)은 조용히.
  return c[0] !== 'f' && own(NUM_NARRATOR) ? `voice/num/${NUM_NARRATOR}-${c}.mp3` : null;
}

/** 녹음이 있으면 틀고 true */
export function numSay(text: string | null | undefined): boolean {
  const p = numPath(text);
  if (p) void playPath(p);
  return !!p;
}

/** 여러 대사를 차례로 (녹음 없는 대사는 건너뜀). 하나라도 틀면 true */
export function numSeq(texts: (string | null | undefined | false)[], gapMs?: number): boolean {
  const ps = texts.map((t) => (t ? numPath(t) : null)).filter((p): p is string => !!p);
  if (ps.length) void playVoiceSeq(ps, gapMs);
  return ps.length > 0;
}

/** 화면에 들어올 때 그 화면 대사만 미리 받아 둠 */
export function numPreload(texts: (string | null | undefined)[]) {
  preloadPaths(texts.map(numPath).filter((p): p is string => !!p));
}

/** 숫자 마을 화면인가 (다른 마을의 같은 말 '딩동댕!' 등에는 이 녹음을 쓰지 않음) */
export const numRoute = () => /^#?\/?(Home|Village|Subject|SubjectThink|ProblemOp|ProblemThink|BakeClear|BreadShelf|PuzzleClear|PuzzleBook|Writing[A-Za-z]*)(\?|$)/.test(location.hash.replace(/^#\/?/, ''));

/** 1~10 → 한, 두, 세 … 열 (새 친구를 세 명 만났어!) */
export const KO_COUNT = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열'];

/** 빵집 레벨 안내 ('수 세기 레벨 1' + '10까지 세기'): 고른 친구 목소리, 없으면 펜토 */
export function numBakeLevelPaths(t: number, l: number): string[] {
  const ch = currentProfile()?.char || 'pento';
  const who = NUM_BAKE_LV.includes(ch) ? ch : NUM_BAKE_LV.includes(NUM_NARRATOR) ? NUM_NARRATOR : null;
  return who ? [`voice/num/${who}-bl${t}${l}a.mp3`, `voice/num/${who}-bl${t}${l}b.mp3`] : [];
}
export function numBakeLevel(t: number, l: number) {
  const ps = numBakeLevelPaths(t, l);
  if (ps.length) void playVoiceSeq(ps, 250);
}

/** 퍼즐 탑 레벨 안내 ('패턴 레벨 1' + '두 가지 모양 되풀이'): 고른 친구 목소리, 없으면 펜토 */
export function numPuzzleLevelPaths(t: number, l: number): string[] {
  const ch = currentProfile()?.char || 'pento';
  const who = NUM_PUZZLE_LV.includes(ch) ? ch : NUM_PUZZLE_LV.includes(NUM_NARRATOR) ? NUM_NARRATOR : null;
  return who ? [`voice/num/${who}-pl${t}${l}a.mp3`, `voice/num/${who}-pl${t}${l}b.mp3`] : [];
}
export function numPuzzleLevel(t: number, l: number) {
  const ps = numPuzzleLevelPaths(t, l);
  if (ps.length) void playVoiceSeq(ps, 250);
}

/** 글씨 공방 레벨 안내 ('레벨 1' + '점선 따라쓰기'): 고른 친구 목소리, 없으면 펜토 */
export function numWriteLevelPaths(l: number): string[] {
  const ch = currentProfile()?.char || 'pento';
  const who = NUM_WRITE_LV.includes(ch) ? ch : NUM_WRITE_LV.includes(NUM_NARRATOR) ? NUM_NARRATOR : null;
  return who ? [`voice/num/${who}-wl${l}a.mp3`, `voice/num/${who}-wl${l}b.mp3`] : [];
}
export function numWriteLevel(l: number) {
  const ps = numWriteLevelPaths(l);
  if (ps.length) void playVoiceSeq(ps, 200);
}
