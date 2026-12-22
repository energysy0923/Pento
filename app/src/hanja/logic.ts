// 한자 마을 규칙: 오늘 배울 한자, 하루 2자, 복습할 한자, 문제 만들기.
import { dayKey, hanjaProg, type HanjaRec } from '../store';
import { HANJA, MERGE_POOL, MERGES, NATIVE, NATIVE_SKIP, NUM, UNITS, WEEK, WORDS, hunEum } from './data';

/** 하루에 새로 익히는 한자 수 */
export const DAILY_NEW = 2;

export const shuffle = <T,>(a: T[]): T[] => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const pick = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)];

export const learned = (): Record<string, HanjaRec> => hanjaProg().learned;
/** 오늘 처음 익힌 한자 수 */
export const todayNew = () => Object.values(learned()).filter((r) => r.day === dayKey()).length;
/** 하루 제한 켜기/끄기 (지금은 꺼 둠: 원하는 만큼 새 한자를 배울 수 있음) */
export const DAILY_LIMIT_ON = false;
export const limitReached = () => DAILY_LIMIT_ON && todayNew() >= DAILY_NEW;
/** 이 단원에서 다음에 배울 한자 (다 배웠으면 null) */
export const nextIn = (u: number) => UNITS[u].list.find((c) => !learned()[c]) || null;
/** 익힌 순서대로 */
export const learnedList = () => Object.entries(learned()).sort((a, b) => a[1].at - b[1].at).map(([c]) => c);
/** 처음 고를 단원: 아직 다 배우지 않은 첫 단원 */
export const firstUnit = () => { const i = UNITS.findIndex((u) => u.list.some((c) => !learned()[c])); return i < 0 ? 0 : i; };

/** 복습할 한자: 오늘 이전에 가장 최근 익힌 날의 한자 (오늘 복습을 이미 했으면 없음) */
export function reviewChars(): { chars: string[]; day: string } | null {
  const h = hanjaProg(), today = dayKey();
  if (h.reviewDay === today) return null;
  const days = [...new Set(Object.values(h.learned).map((r) => r.day))].filter((d) => d < today).sort();
  const day = days[days.length - 1];
  if (!day) return null;
  const chars = Object.entries(h.learned).filter(([, r]) => r.day === day).map(([c]) => c);
  return chars.length ? { chars: chars.slice(0, 3), day } : null;
}
/** "어제" / "그저께" / "지난번" */
export function dayLabel(day: string) {
  const d0 = new Date(day + 'T00:00:00'), t = new Date(dayKey() + 'T00:00:00');
  const n = Math.round((t.getTime() - d0.getTime()) / 86400000);
  return n === 1 ? '어제 만난 친구' : n === 2 ? '그저께 만난 친구' : '지난번에 만난 친구';
}

// ------------------------------------------------------------------ ③ 문제
/** 찾기: 6자리 중 3자리는 그 한자, 3자리는 비슷한 한자 */
export function findSpots(ch: string): string[] {
  return shuffle([ch, ch, ch, ...HANJA[ch].look.slice(0, 3)]);
}
/** 숫자 한자: 연꽃 개수 보기 4개 */
export function countOpts(ch: string): { opts: number[]; ans: number } {
  const n = NUM[ch];
  const near = shuffle([n - 2, n - 1, n + 1, n + 2, n + 3, n - 3].filter((x) => x >= 1 && x <= 10)).slice(0, 3);
  const opts = shuffle([n, ...near]);
  return { opts, ans: opts.indexOf(n) };
}
/** 요일 한자: 보기 4개 */
export function weekOpts(ch: string): { opts: string[]; ans: number } {
  const opts = shuffle([ch, ...shuffle(WEEK.filter((c) => c !== ch)).slice(0, 3)]);
  return { opts, ans: opts.indexOf(ch) };
}
/** 이번 주 월~일 날짜 */
export function weekDates(d = new Date()): number[] {
  const mon = new Date(d); mon.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return [0, 1, 2, 3, 4, 5, 6].map((k) => { const x = new Date(mon); x.setDate(mon.getDate() + k); return x.getDate(); });
}

// ------------------------------------------------------------------ 만두 가게
export const canWord = () => learnedList().some((c) => WORDS[c]?.length);
export const mergesOpen = () => MERGES.filter((m) => learned()[m.a] && learned()[m.b]);
export const canMerge = () => mergesOpen().length > 0;

/** 낱말 만두 5문제: 배운 한자가 숨은 낱말 1개 + 그 한자가 없는 순우리말 3개 (그 소리가 들어 있는 말은 빼서 헷갈리지 않게) */
export function wordSet(n = 5): { ch: string; opts: [string, string | null][]; ans: number }[] {
  const pool = learnedList().filter((c) => WORDS[c]?.length);
  if (!pool.length) return [];
  const order: string[] = [];
  while (order.length < n) order.push(...shuffle(pool));
  const used = new Set<string>();
  return order.slice(0, n).map((ch) => {
    const ws = WORDS[ch].filter(([w]) => !used.has(w));
    const [w, hj] = pick(ws.length ? ws : WORDS[ch]); used.add(w);
    const eum = HANJA[ch].eum, skip = NATIVE_SKIP[ch] || [];
    const others = shuffle(NATIVE.filter((x) => !skip.includes(x) && !x.includes(eum) && x !== w)).slice(0, 3).map((x) => [x, null] as [string, null]);
    const opts = shuffle<[string, string | null]>([[w, hj], ...others]);
    return { ch, opts, ans: opts.findIndex((o) => o[0] === w) };
  });
}
/** 합체 만두: 열린 합체마다 한 문제 (보기 4개) */
export function mergeSet() {
  return shuffle(mergesOpen()).map((m) => {
    const opts = shuffle([m.r, ...shuffle(MERGE_POOL.filter((c) => c !== m.r)).slice(0, 3)]);
    return { m, opts, ans: opts.indexOf(m.r) };
  });
}

// ------------------------------------------------------------------ 복습: 한자 보고 훈음 고르기
export function reviewSet(chars: string[]) {
  const all = Object.keys(HANJA);
  return chars.map((ch) => {
    const right = hunEum(ch);
    const others = shuffle(all.filter((c) => c !== ch && hunEum(c) !== right && HANJA[c].eum !== HANJA[ch].eum)).slice(0, 3).map(hunEum);
    const opts = shuffle([right, ...others]);
    return { ch, opts, ans: opts.indexOf(right) };
  });
}
