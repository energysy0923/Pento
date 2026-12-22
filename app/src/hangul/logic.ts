// 한글 마을 규칙: 오늘의 낱말 카드, 오늘 익힐 자음, 문제 만들기.
import { dayKey, hangulProg } from '../store';
import { CONS, CONS_LIST, GANADA, WORDS, compose, consAt, initialOf, medialOf } from './data';

export const shuffle = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
/** 날마다 같은 순서 (하루 동안은 같은 카드) */
function seeded(seed: string) { let h = 2166136261; for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; }
const sshuffle = <T,>(a: T[], rnd: () => number) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

export const DECK_N = 8;
const NEW_N = 3;
/** 오늘의 준비 운동 카드 8장: 처음 보는 낱말 3장 + 본 적 있는 낱말 (오늘 처음 본 낱말도 오늘은 '새 낱말') */
export function dailyDeck(): { deck: string[]; newSet: Set<string> } {
  const h = hangulProg(), today = dayKey(), rnd = seeded('warm' + today);
  const unseen = WORDS.filter((w) => !h.seen[w] || h.seen[w] === today);
  const fresh = unseen.slice(0, NEW_N);
  const seen = sshuffle(WORDS.filter((w) => h.seen[w] && h.seen[w] !== today), rnd);
  const rest = [...seen, ...unseen.slice(NEW_N)].slice(0, DECK_N - fresh.length);
  return { deck: sshuffle([...fresh, ...rest], rnd), newSet: new Set(fresh) };
}

/** 오늘 익힐 자음: 아직 안 익힌 것 중 첫째 (다 익혔으면 null) */
export const consToday = () => CONS_LIST.find((c) => !hangulProg().cons[c]) || null;
export const learnedCons = () => CONS_LIST.filter((c) => hangulProg().cons[c]);

/** 이 자음이 첫소리로 들어간 낱말 */
export const wordsWith = (ch: string) => WORDS.filter((w) => consAt(w, ch) >= 0);
/** ② 이름 화면 낱말 3개 (변신 그림 낱말 먼저) */
export function nameWords(ch: string) {
  const c = CONS.find((x) => x.ch === ch)!;
  const ws = wordsWith(ch);
  return [...ws.filter((w) => w === c.pic), ...ws.filter((w) => w !== c.pic)].slice(0, 3);
}
/** ③ 찾기 카드 6장: 자음이 든 낱말 2~3장 + 없는 낱말 */
export function findCards(ch: string) {
  const yes = shuffle(wordsWith(ch)).slice(0, 3);
  const no = shuffle(WORDS.filter((w) => consAt(w, ch) < 0)).slice(0, 6 - yes.length);
  return shuffle([...yes, ...no]);
}

export type Choice = { word: string; opts: string[]; ans: number };
/** 준비 운동 확인: 본 카드 중 4문제, 보기는 낱말 4개 */
export function checkQs(deck: string[], n = 4): Choice[] {
  return shuffle(deck).slice(0, n).map((word) => {
    const opts = shuffle([word, ...shuffle(deck.filter((w) => w !== word)).slice(0, 3)]);
    return { word, opts, ans: opts.indexOf(word) };
  });
}

export type Fill = { word: string; blank: number; opts: string[]; ans: number };
const ALL_SYL = [...new Set(WORDS.flatMap((w) => [...w]))];
/** 낱말 맞추기 5문제: 본 낱말 위주, 빈칸 글자 + 비슷한 글자 3개 */
export function fillQs(n = 5): Fill[] {
  const h = hangulProg();
  const seen = WORDS.filter((w) => h.seen[w] && w.length >= 2);
  const pool = seen.length >= n ? seen : [...seen, ...WORDS.filter((w) => !h.seen[w] && w.length >= 2)];
  return shuffle(pool).slice(0, n).map((word) => {
    const syl = [...word], blank = Math.floor(Math.random() * syl.length), a = syl[blank];
    const sameV = ALL_SYL.filter((s) => s !== a && medialOf(s) === medialOf(a) && !syl.includes(s));
    const sameC = ALL_SYL.filter((s) => s !== a && initialOf(s) === initialOf(a) && !syl.includes(s));
    const pick = shuffle([...new Set([...shuffle(sameV).slice(0, 2), ...shuffle(sameC).slice(0, 2)])]).slice(0, 3);
    while (pick.length < 3) { const s = ALL_SYL[Math.floor(Math.random() * ALL_SYL.length)]; if (s !== a && !pick.includes(s)) pick.push(s); }
    const opts = shuffle([a, ...pick]);
    return { word, blank, opts, ans: opts.indexOf(a) };
  });
}

export type Comb = { cons: string; opts: string[]; ans: number };
/** 가나다라: 익힌 자음으로 4문제 (아직 안 거둔 글자 먼저). 보기는 다른 '자음+ㅏ' 글자 */
export function combineQs(n = 4): Comb[] {
  const h = hangulProg(), learned = learnedCons();
  const base = learned.length ? learned : ['ㄱ'];
  const fresh = base.filter((c) => !h.syl[compose(c, 'ㅏ')]), old = shuffle(base.filter((c) => h.syl[compose(c, 'ㅏ')]));
  const list = [...fresh, ...old];
  while (list.length < n) list.push(base[list.length % base.length]);
  return list.slice(0, n).map((cons) => {
    const a = compose(cons, 'ㅏ');
    const others = shuffle(GANADA.filter((s) => s !== a)).slice(0, 2);
    const vow = compose(cons, ['ㅓ', 'ㅗ', 'ㅣ'][Math.floor(Math.random() * 3)]); // 같은 씨앗, 다른 물
    const opts = shuffle([a, vow, ...others]);
    return { cons, opts, ans: opts.indexOf(a) };
  });
}
