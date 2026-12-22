// 글자 텃밭: 들어가는 화면(자음 밭·모음 밭(아직)·가나다라 밭) · 자음 익히기(① 변신 ② 이름 ③ 찾기 ④ 쓰기 두 번) · 가나다라(씨앗+물=열매) · 글자 열매 바구니.
// 틀려도 답을 알려 주지 않는다: 그 보기만 흔들고 다시 고르게 함.
// "#/HangulLesson?c=ㄱ&s=3" — 시안·검사용 (s: 0 변신 1 이름 2 찾기 3 쓰기; ph=done|again, r=2)
import { useEffect, useMemo, useRef, useState, type PointerEvent as RPE } from 'react';
import type { ScreenProps } from '../dc/runtime';
import { session } from '../session';
import { addSyl, hangulProg, learnCons } from '../store';
import { playPath } from '../sfx';
import { basket, combineScreen, draw, findScreen, garden, morph, nameScreen, writeScreen } from '../hangul/art';
import { CONS_LIST, GANADA, consAt, consOf, initialOf, voiceName, voiceSound, voiceSyl, voiceWord } from '../hangul/data';
import { combineQs, consToday, findCards, learnedCons, nameWords } from '../hangul/logic';
import { HangulStage } from '../hangul/HangulStage';
import { canStart, follow, type Follow, type Pt } from '../writing/digits';

const qs = () => new URLSearchParams(location.hash.split('?')[1] || '');
const TOL = 13;
function useLater() {
  const t = useRef<number[]>([]);
  useEffect(() => () => t.current.forEach(clearTimeout), []);
  return (f: () => void, ms: number) => { t.current.push(window.setTimeout(f, ms)); };
}

// ---------------------------------------------------------------- 텃밭 입구
export function HangulGarden({ go = () => {}, phone }: ScreenProps) {
  const P = !phone;
  const q = useMemo(qs, []);
  const learned = useMemo(() => new Set(learnedCons()), []);
  const today = consToday();
  const harvested = useMemo(() => new Set(Object.keys(hangulProg().syl)), []);
  const sylOpen = learned.size >= 1;
  const [sel, setSel] = useState(() => Number(q.get('f') || 0));
  const [pick, setPick] = useState<string | null>(today || CONS_LIST[0]);
  const [say, setSay] = useState<string[] | null>(null);
  const said = say || (sel === 2 ? ['씨앗에 물을 주면', '글자 열매가 열려!'] : today ? [`오늘은 ${today} 차례야!`, '같이 심어 볼까?'] : ['자음을 다 익혔어!', '다시 보고 싶은 걸 골라']);
  const { svg, hits } = useMemo(() => draw(() => garden(P, { sel, learned, today, pick, sylOpen, harvested, say: said })), [P, sel, pick, say]); // eslint-disable-line react-hooks/exhaustive-deps
  const on: Record<string, (() => void) | undefined> = {
    close: () => go('HangulVillage'),
    basket: () => { session.hgFresh = null; go('HangulBasket'); },
    f0: () => { setSel(0); setSay(null); },
    f1: () => setSay(['모음 밭은', '곧 열려요!']),
    f2: () => { if (sylOpen) { setSel(2); setSay(null); } else setSay(['자음을 하나 익히면', '가나다라 밭이 열려!']); },
    go: () => {
      if (sel === 2) { go('HangulCombine'); return; }
      session.hgCons = pick; go('HangulLesson');
    },
  };
  if (sel === 0) CONS_LIST.forEach((c, i) => { if (learned.has(c) || c === today) on['k' + i] = () => { setPick(c); playPath(voiceName(c)); }; });
  return <HangulStage P={P} name="HangulGarden" svg={svg} hits={hits} on={on} data={{ sel, pick: pick || '', today: today || '', learned: learned.size, syl: sylOpen ? 1 : 0 }} />;
}

// ---------------------------------------------------------------- 자음 익히기
export function HangulLesson({ go = () => {}, phone }: ScreenProps) {
  const P = !phone;
  const q = useMemo(qs, []);
  const [ch] = useState(() => { const c = q.get('c') || session.hgCons || consToday() || 'ㄱ'; return CONS_LIST.includes(c) ? c : 'ㄱ'; });
  const c = consOf(ch);
  const [stepN, setStep] = useState(() => Number(q.get('s') || 0));
  const [nonce, setNonce] = useState(0);
  const [pop, setPop] = useState('');
  const [words] = useState(() => nameWords(ch));
  // ③ 찾기
  const [cards] = useState(() => findCards(ch));
  const [found, setFound] = useState<number[]>([]);
  const [wrong, setWrong] = useState(-1);
  const [tip, setTip] = useState('');
  // ④ 쓰기
  const [done, setDone] = useState(0);
  const [cur, setCur] = useState(0);
  const [phase, setPhase] = useState<'write' | 'oops' | 'again' | 'done'>('write');
  const [round, setRound] = useState(0);
  const [live, setLive] = useState<Pt[]>([]);
  const [pend, setPend] = useState<Pt[][]>([]);
  const [off, setOff] = useState<{ ink: Pt[][]; n: number } | null>(null);
  const fol = useRef<Follow>({ reach: 0, started: false });
  const liveRef = useRef<Pt[]>([]);
  const active = useRef<number | null>(null);
  const gRef = useRef<SVGGElement | null>(null);
  const later = useLater();
  const strokes = c.strokes;
  useEffect(() => { const ph = q.get('ph'); if (ph === 'done') { setRound(1); setDone(strokes.length); setCur(strokes.length); setPhase('done'); } else if (ph === 'again') { setDone(strokes.length); setCur(strokes.length); setPhase('again'); } else if (q.get('r') === '2') setRound(1); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (stepN === 1) playPath(voiceName(ch)); }, [stepN]); // eslint-disable-line react-hooks/exhaustive-deps

  const toStep = (s: number) => { setStep(s); setWrong(-1); setTip(''); };
  const total = cards.filter((t) => consAt(t, ch) >= 0).length;
  const art = useMemo(() => draw(() => {
    if (stepN === 0) return morph(P, c);
    if (stepN === 1) return nameScreen(P, c, words, pop);
    if (stepN === 2) return findScreen(P, c, { cards, found, wrong, tip });
    return writeScreen(P, c, done, cur, phase, round);
  }), [P, stepN, nonce, pop, wrong, tip, found, done, cur, phase, round]); // eslint-disable-line react-hooks/exhaustive-deps

  const tapCard = (i: number) => {
    if (found.length >= total || found.includes(i)) return;
    playPath(voiceWord(cards[i]));
    if (consAt(cards[i], ch) >= 0) { setFound([...found, i]); setWrong(-1); setTip(''); return; }
    setWrong(-1); setTimeout(() => setWrong(i), 10); setTip(`${cards[i]}에는 ${ch}${josa(c.name)} 없어요!`);
  };

  // 쓰기 (한자 마을·글씨 공방과 같은 길 따라가기)
  const toBox = (cx: number, cy: number): Pt | null => {
    const g = gRef.current; const svg = g?.ownerSVGElement; const m = g?.getScreenCTM();
    if (!g || !svg || !m) return null;
    const pt = svg.createSVGPoint(); pt.x = cx; pt.y = cy;
    const r = pt.matrixTransform(m.inverse());
    return [r.x, r.y];
  };
  const pts = (e: RPE) => {
    const ev = e.nativeEvent as PointerEvent;
    const list = typeof ev.getCoalescedEvents === 'function' ? ev.getCoalescedEvents() : [];
    return (list.length ? list : [ev]).map((x) => toBox(x.clientX, x.clientY)).filter(Boolean) as Pt[];
  };
  const finish = () => {
    if (round === 0) {
      setPhase('again');
      later(() => { setRound(1); setDone(0); setCur(0); setPend([]); setLive([]); liveRef.current = []; fol.current = { reach: 0, started: false }; setPhase('write'); }, 1800);
      return;
    }
    setPhase('done');
    learnCons(ch).then(() => { session.hgFresh = ch; later(() => go('HangulBasket'), 1700); });
  };
  const oops = (ink: Pt[][]) => {
    active.current = null;
    setOff({ ink, n: Date.now() }); setLive([]); setPend([]); liveRef.current = []; fol.current = { reach: 0, started: false };
    setPhase('oops');
    later(() => { setPhase((p) => (p === 'oops' ? 'write' : p)); setOff(null); }, 1700);
  };
  const stepInk = (qq: Pt[]) => {
    for (const p of qq) {
      const res = follow(strokes[cur], fol.current, p, TOL);
      if (res === 'off') { oops([...pend, liveRef.current]); return; }
      if (res === 'done') {
        const nc = cur + 1;
        setPend([]); setLive([]); liveRef.current = []; fol.current = { reach: 0, started: false }; active.current = null;
        setDone(nc); setCur(nc);
        if (nc >= strokes.length) finish();
        return;
      }
    }
  };
  const onDown = (e: RPE) => {
    if (phase === 'done' || phase === 'again' || cur >= strokes.length) return;
    if (active.current != null && e.pointerType !== 'pen') return;
    const p0 = toBox(e.clientX, e.clientY); if (!p0) return;
    if (!canStart(strokes[cur], fol.current, p0, TOL)) return;
    (e.target as Element).setPointerCapture?.(e.pointerId);
    active.current = e.pointerId; liveRef.current = [p0]; setLive([p0]);
    if (phase === 'oops') { setPhase('write'); setOff(null); }
    stepInk([p0]);
  };
  const onMove = (e: RPE) => {
    if (active.current !== e.pointerId) return;
    const qq = pts(e); if (!qq.length) return;
    liveRef.current = [...liveRef.current, ...qq]; setLive(liveRef.current);
    stepInk(qq);
  };
  const onUp = (e: RPE) => {
    if (active.current !== e.pointerId) return;
    active.current = null;
    const s = liveRef.current; liveRef.current = []; setLive([]);
    if (s.length) setPend((pp) => [...pp, s]);
  };

  const on: Record<string, (() => void) | undefined> = { close: () => go('HangulGarden') };
  if (stepN === 0) { on.again = () => setNonce((n) => n + 1); on.next = () => toStep(1); }
  if (stepN === 1) {
    on.name = () => { setPop('n' + Date.now()); playPath(voiceName(ch)); };
    on.sound = () => { setPop('s' + Date.now()); playPath(voiceSound(ch)); };
    words.forEach((w, i) => { on['w' + i] = () => playPath(voiceWord(w)); });
    on.next = () => toStep(2);
  }
  if (stepN === 2) { cards.forEach((_, i) => { on['s' + i] = () => tapCard(i); }); if (found.length >= total) on.next = () => toStep(3); }
  const paper = (art.hits as Record<string, number[]>).paper;
  const line = (s: Pt[]) => (s.length ? 'M' + s.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L') : '');
  const ink = [...pend, live].filter((s) => s.length);

  return (
    <HangulStage P={P} name="HangulLesson" svg={art.svg} hits={art.hits} on={on} fadeKey={stepN + '-' + nonce}
      data={{ step: stepN, ch, phase, round, found: found.length, total, wrong, cards: cards.join(',') }}>
      {stepN === 3 && paper && (
        <svg width={P ? 1180 : 844} height={P ? 820 : 390} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}>
          <g ref={gRef} transform={`translate(${paper[0]} ${paper[1]}) scale(${paper[2] / 100})`} data-wrbox="1" data-strokes={JSON.stringify(strokes)} data-cur={cur}>
            {off && <g key={off.n} className="woff">{off.ink.map((s, i) => <path key={i} d={line(s)} stroke="#FF8A6B" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />)}</g>}
            {ink.map((s, i) => <path key={i} d={line(s)} stroke="#3F8FD6" strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />)}
            <rect className="wpad" x={-8} y={-8} width={116} height={116} fill="transparent" style={{ pointerEvents: phase === 'done' || phase === 'again' ? 'none' : 'auto' }}
              onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} />
          </g>
        </svg>
      )}
    </HangulStage>
  );
}
/** 자음 이름 끝에 받침이 있으면 '이', 없으면 '가' (기역이, 니은이 … 모두 받침이 있어 '이') */
const josa = (name: string) => { const k = name.charCodeAt(name.length - 1) - 0xac00; return k >= 0 && k % 28 ? '이' : '가'; };

// ---------------------------------------------------------------- 가나다라
export function HangulCombine({ go = () => {}, phone }: ScreenProps) {
  const P = !phone;
  const [list] = useState(() => combineQs());
  const [n, setN] = useState(0);
  const [wrong, setWrong] = useState(-1);
  const [right, setRight] = useState(-1);
  const [tip, setTip] = useState<string[] | null>(null);
  const [got, setGot] = useState(() => new Set(Object.keys(hangulProg().syl)));
  const cur = list[n];
  const { svg, hits } = useMemo(() => draw(() => combineScreen(P, { cons: cur.cons, n, total: list.length, opts: cur.opts, wrong, right, harvested: got, tip })), [P, n, wrong, right, tip, got]); // eslint-disable-line react-hooks/exhaustive-deps
  const pick = (i: number) => {
    if (right >= 0) return;
    const s = cur.opts[i];
    if (i === cur.ans) { setRight(i); setWrong(-1); setTip(null); setGot(new Set([...got, s])); playPath(voiceSyl(s)); addSyl([s]); return; }
    setWrong(-1); setTimeout(() => setWrong(i), 10);
    const ini = initialOf(s);
    setTip(ini !== cur.cons ? [`${s}는 ${ini} 씨앗 열매야!`, `${cur.cons} 씨앗을 봐`] : [`${s}는 다른 물을 줬어!`, 'ㅏ 물을 봐']);
  };
  const on: Record<string, (() => void) | undefined> = { close: () => go('HangulGarden') };
  [0, 1, 2, 3].forEach((i) => { on['c' + i] = () => pick(i); });
  if (right >= 0) on.next = () => {
    if (n + 1 >= list.length) { session.hgFresh = null; go('HangulBasket'); return; }
    setN(n + 1); setRight(-1); setWrong(-1); setTip(null);
  };
  return <HangulStage P={P} name="HangulCombine" svg={svg} hits={hits} on={on} fadeKey={n}
    data={{ n, total: list.length, cons: cur.cons, ans: cur.ans, right, wrong, got: GANADA.filter((s) => got.has(s)).length }} />;
}

// ---------------------------------------------------------------- 글자 열매 바구니
export function HangulBasket({ go = () => {}, phone }: ScreenProps) {
  const P = !phone;
  const fresh = useMemo(() => session.hgFresh, []);
  const h = hangulProg();
  const learned = useMemo(() => Object.entries(h.cons).sort((a, b) => a[1].at - b[1].at).map(([c]) => c), []); // eslint-disable-line react-hooks/exhaustive-deps
  const { svg, hits } = useMemo(() => draw(() => basket(P, { learned, fresh, syl: Object.keys(h.syl).length, mode: fresh ? 'reward' : 'view' })), [P]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (fresh) playPath(voiceName(fresh)); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const back = () => { session.hgFresh = null; go('HangulGarden'); };
  return <HangulStage P={P} name="HangulBasket" svg={svg} hits={hits} on={{ close: back, more: back }} data={{ n: learned.length, fresh: fresh || '' }} />;
}
