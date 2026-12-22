// 낱말 우체국: 들어가는 화면 · 오늘의 준비 운동(통문자 낱말 카드) · 준비 운동 확인 · 낱말 맞추기 · 우표 모음첩.
// 준비 운동: 첫 카드 + 큰 '시작' → 1초마다 자동으로 넘어감(새 낱말은 2초). 누르면 한 장씩 보기(화살표·밀기, '다시 자동').
// 끝나면 '한 번 더 볼까?' / '확인하러 가자!'. 틀려도 답을 알려 주지 않는다 (그 보기만 흔들고 다시 고르게).
// "#/HangulWarmup?ph=auto&i=2" — 시안·검사용으로 단계 고정 (ph: start auto manual end)
import { useEffect, useMemo, useRef, useState } from 'react';
import type { ScreenProps } from '../dc/runtime';
import { session } from '../session';
import { addStamps, dayKey, hangulProg, warmSeen } from '../store';
import { playPath, preloadPaths, stopVoice } from '../sfx';
import { draw, checkScreen, fillScreen, postEntry, stampBook, warmup } from '../hangul/art';
import { TABS, voiceWord } from '../hangul/data';
import { checkQs, dailyDeck, fillQs, type Choice, type Fill } from '../hangul/logic';
import { HangulStage } from '../hangul/HangulStage';

const qs = () => new URLSearchParams(location.hash.split('?')[1] || '');
function useLater() {
  const t = useRef<number[]>([]);
  useEffect(() => () => t.current.forEach(clearTimeout), []);
  return { later: (f: () => void, ms: number) => { t.current.push(window.setTimeout(f, ms)); }, clear: () => { t.current.forEach(clearTimeout); t.current = []; } };
}

// ---------------------------------------------------------------- 우체국 입구
export function HangulPost({ go = () => {}, phone }: ScreenProps) {
  const P = !phone;
  const h = hangulProg();
  const warmDone = h.warmDay === dayKey();
  const stamps = Object.keys(h.stamps).length;
  const say = warmDone ? ['준비 운동 끝!', '낱말 맞추기 해 볼까?'] : ['오늘의 준비 운동', '먼저 해 볼까?'];
  const { svg, hits } = useMemo(() => draw(() => postEntry(P, { warmDone, stamps, say })), [P]); // eslint-disable-line react-hooks/exhaustive-deps
  const on = { close: () => go('HangulVillage'), warm: () => go('HangulWarmup'), fill: () => go('HangulWordFill'), book: () => { session.hgStamps = []; go('HangulStampBook'); } };
  return <HangulStage P={P} name="HangulPost" svg={svg} hits={hits} on={on} data={{ warm: warmDone ? 1 : 0, stamps }} />;
}
export default HangulPost;

// ---------------------------------------------------------------- 오늘의 준비 운동
type Phase = 'start' | 'auto' | 'manual' | 'end';
export function HangulWarmup({ go = () => {}, phone }: ScreenProps) {
  const P = !phone;
  const q = useMemo(qs, []);
  const [{ deck, newSet }] = useState(dailyDeck);
  const [phase, setPhase] = useState<Phase>(() => (q.get('ph') as Phase) || 'start');
  const [i, setI] = useState(() => Number(q.get('i') || 0));
  const [round, setRound] = useState(0);
  const { later, clear } = useLater();
  const n = deck.length;
  const ms = (w: string) => (newSet.has(w) ? 2000 : 1000);
  useEffect(() => { preloadPaths(deck.map(voiceWord)); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const finish = () => { setPhase('end'); stopVoice(); session.hgWarm = deck; warmSeen(deck); };
  // 자동: 카드가 나오면 낱말 소리, 정해진 시간 뒤 다음 카드
  useEffect(() => {
    if (phase !== 'auto' || q.get('hold')) return;
    playPath(voiceWord(deck[i]));
    later(() => { if (i + 1 >= n) finish(); else setI(i + 1); }, ms(deck[i]));
    return clear;
  }, [phase, i, round]); // eslint-disable-line react-hooks/exhaustive-deps

  const toManual = () => { clear(); setPhase('manual'); };
  const step = (d: -1 | 1) => {
    if (phase !== 'manual') return;
    const ni = i + d;
    if (ni < 0) return;
    if (ni >= n) { finish(); return; }
    setI(ni); playPath(voiceWord(deck[ni]));
  };
  const on: Record<string, (() => void) | undefined> = { close: () => go('HangulPost') };
  if (phase === 'start') {
    on.start = () => { setI(0); setPhase('auto'); };
    on.manual = () => { setI(0); setPhase('manual'); playPath(voiceWord(deck[0])); };
    on.card = on.spk = () => playPath(voiceWord(deck[0]));
  } else if (phase === 'auto') {
    on.card = toManual; on.pause = toManual;
  } else if (phase === 'manual') {
    on.next = () => step(1); if (i > 0) on.prev = () => step(-1);
    on.card = on.spk = () => playPath(voiceWord(deck[i]));
    on.auto = () => { setPhase('auto'); setRound((r) => r + 1); };
  } else {
    on.again = () => { setI(0); setPhase('auto'); setRound((r) => r + 1); };
    on.check = () => go('HangulWarmupCheck');
  }
  const { svg, hits } = useMemo(() => draw(() => warmup(P, { deck, newSet, phase, i, ms: ms(deck[i] || '') })), [P, phase, i, round]); // eslint-disable-line react-hooks/exhaustive-deps
  return <HangulStage P={P} name="HangulWarmup" svg={svg} hits={hits} on={on} fadeKey={phase + i + '-' + round}
    onSwipe={phase === 'manual' ? step : undefined}
    data={{ phase, i, n, word: deck[i] || '', news: newSet.size, deck: deck.join(',') }} />;
}

// ---------------------------------------------------------------- 고르기 문제 (확인 · 낱말 맞추기) 공통
function useQuiz<Q extends { ans: number }>(make: () => Q[], done: (list: Q[]) => void, tipOf: (q: Q, i: number) => string[]) {
  const [list] = useState(make);
  const [n, setN] = useState(0);
  const [wrong, setWrong] = useState(-1);
  const [right, setRight] = useState(-1);
  const [tip, setTip] = useState<string[] | null>(null);
  const [nonce, setNonce] = useState(0);
  const cur = list[n];
  const pick = (i: number) => {
    if (right >= 0) return;
    if (i === cur.ans) { setRight(i); setWrong(-1); setTip(null); return; }
    setWrong(-1); setTimeout(() => { setWrong(i); setNonce((x) => x + 1); }, 10); setTip(tipOf(cur, i));
  };
  const next = () => {
    if (n + 1 >= list.length) { done(list); return; }
    setN(n + 1); setRight(-1); setWrong(-1); setTip(null);
  };
  return { list, n, cur, wrong, right, tip, pick, next, nonce };
}

export function HangulWarmupCheck({ go = () => {}, phone }: ScreenProps) {
  const P = !phone;
  const z = useQuiz<Choice>(() => checkQs(session.hgWarm.length ? session.hgWarm : dailyDeck().deck), () => go('HangulWordFill'),
    (c, i) => [`그건 ${c.opts[i]}!`, '그림을 다시 봐!']);
  useEffect(() => { playPath(voiceWord(z.cur.word)); }, [z.n]); // eslint-disable-line react-hooks/exhaustive-deps
  const { svg, hits } = useMemo(() => draw(() => checkScreen(P, { word: z.cur.word, opts: z.cur.opts, wrong: z.wrong, right: z.right, n: z.n, total: z.list.length, tip: z.tip })), [P, z.n, z.wrong, z.right, z.nonce]); // eslint-disable-line react-hooks/exhaustive-deps
  const on: Record<string, (() => void) | undefined> = { close: () => go('HangulPost'), spk: () => playPath(voiceWord(z.cur.word)) };
  [0, 1, 2, 3].forEach((i) => { on['c' + i] = () => z.pick(i); });
  if (z.right >= 0) on.next = z.next;
  return <HangulStage P={P} name="HangulWarmupCheck" svg={svg} hits={hits} on={on} fadeKey={z.n}
    data={{ n: z.n, total: z.list.length, word: z.cur.word, ans: z.cur.ans, right: z.right, wrong: z.wrong }} />;
}

export function HangulWordFill({ go = () => {}, phone }: ScreenProps) {
  const P = !phone;
  const z = useQuiz<Fill>(() => fillQs(), (list) => { addStamps(list.map((f) => f.word)).then((fresh) => { session.hgStamps = fresh; go('HangulStampBook'); }); },
    (f, i) => { const w = [...f.word]; w[f.blank] = f.opts[i]; return [`${w.join('')}? 그런 말은 없어!`, '그림 이름을 말해 봐']; });
  const { svg, hits } = useMemo(() => draw(() => fillScreen(P, { word: z.cur.word, blank: z.cur.blank, opts: z.cur.opts, wrong: z.wrong, right: z.right, n: z.n, total: z.list.length, tip: z.tip })), [P, z.n, z.wrong, z.right, z.nonce]); // eslint-disable-line react-hooks/exhaustive-deps
  const on: Record<string, (() => void) | undefined> = { close: () => go('HangulPost'), spk: () => playPath(voiceWord(z.cur.word)) };
  [0, 1, 2, 3].forEach((i) => { on['c' + i] = () => z.pick(i); });
  if (z.right >= 0) on.next = z.next;
  useEffect(() => { if (z.right >= 0) playPath(voiceWord(z.cur.word)); }, [z.right]); // eslint-disable-line react-hooks/exhaustive-deps
  return <HangulStage P={P} name="HangulWordFill" svg={svg} hits={hits} on={on} fadeKey={z.n}
    data={{ n: z.n, total: z.list.length, word: z.cur.word, ans: z.cur.ans, right: z.right, wrong: z.wrong }} />;
}

// ---------------------------------------------------------------- 우표 모음첩
export function HangulStampBook({ go = () => {}, phone }: ScreenProps) {
  const P = !phone;
  const fresh = useMemo(() => new Set(session.hgStamps), []);
  const [tab, setTab] = useState(() => { const f = session.hgStamps[0]; const i = f ? TABS.findIndex((t) => t.list.includes(f)) : 0; return Math.max(0, Number(qs().get('t') ?? i)); });
  const stamps = hangulProg().stamps;
  const { svg, hits } = useMemo(() => draw(() => stampBook(P, { tab, stamps, fresh })), [P, tab]); // eslint-disable-line react-hooks/exhaustive-deps
  const back = () => { session.hgStamps = []; go('HangulPost'); };
  const on: Record<string, () => void> = { close: back, more: back };
  TABS.forEach((_, i) => { on['t' + i] = () => setTab(i); });
  return <HangulStage P={P} name="HangulStampBook" svg={svg} hits={hits} on={on} data={{ tab, have: Object.keys(stamps).length, fresh: fresh.size }} />;
}
