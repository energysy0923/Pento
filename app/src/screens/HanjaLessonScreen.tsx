// 한자 하나 익히기: ① 변신 → ② 이름 → ③ 낱말 친구(3장 다 눌러 봐야 다음) → ④ 찾기(숫자는 연꽃 세기, 요일은 달력) → ⑤ 쓰기(필순 따라, 두 번) → 도장 쾅.
// 틀려도 답을 알려 주지 않는다: 그 보기만 흔들고 다시 고르게 함.
// "#/HanjaLesson?c=日&s=3&u=0" — 시안·검사용으로 한자·단계·단원을 고정 (s: 0 변신 1 이름 2 낱말 3 찾기 4 쓰기; ws=012: 본 낱말, wc=0: 누른 낱말) (ph=done: 쓰기 다 한 모습, ph=again: 첫 번째 다 쓰고 "한 번 더", r=2: 두 번째 쓰기)
import { useEffect, useMemo, useRef, useState, type PointerEvent as RPE } from 'react';
import type { ScreenProps } from '../dc/runtime';
import { session } from '../session';
import { learnHanja } from '../store';
import { say } from '../speech';
import { draw } from '../hanja/base';
import { countScreen, findScreen, josaTopic, morph, nameScreen, weekScreen, writeScreen } from '../hanja/art';
import { HANJA, NUM, UNITS, WEEK, WEEK_KO } from '../hanja/data';
import { countOpts, findSpots, nextIn, weekDates, weekOpts } from '../hanja/logic';
import { HanjaStage } from '../hanja/HanjaStage';
import { wordsScreen, WORDS3 } from '../hanja/words';
import { canStart, follow, type Follow, type Pt } from '../writing/digits';

const TOL = 13; // 100×100 칸에서 길 너비 (숫자 140 칸의 trace 16과 비슷한 느낌)
const UC = ['#E56A3C', '#3F8FD6', '#E66F86', '#987CD8', '#2FA582'];

export default function HanjaLessonScreen({ go = () => {}, phone }: ScreenProps) {
  const P = !phone;
  const q = useMemo(() => new URLSearchParams(location.hash.split('?')[1] || ''), []);
  const [u] = useState(() => (q.has('u') ? Number(q.get('u')) : session.hjUnit));
  const [ch] = useState(() => {
    const c = q.get('c') || session.hjChar || nextIn(u) || UNITS[u].list[0];
    return HANJA[c] ? c : UNITS[u].list[0];
  });
  const unit = UNITS[u].list.includes(ch) ? u : Math.max(0, UNITS.findIndex((x) => x.list.includes(ch)));
  const kind = UNITS[unit].kind;
  const h = HANJA[ch];
  const [stepN, setStep] = useState(() => (q.has('s') ? Number(q.get('s')) : 0));
  const [nonce, setNonce] = useState(0);
  const [pop, setPop] = useState('');
  // ③ 낱말 친구
  const [wcur, setWcur] = useState(() => (q.has('wc') ? Number(q.get('wc')) : -1));
  const [wseen, setWseen] = useState<number[]>(() => (q.get('ws') || '').split('').filter(Boolean).map(Number));
  const nWords = (WORDS3[ch] || []).length;
  // ④
  const [spots] = useState(() => findSpots(ch));
  const [found, setFound] = useState<number[]>([]);
  const [wrong, setWrong] = useState(-1);
  const [right, setRight] = useState(-1);
  const [tip, setTip] = useState('');
  const [co] = useState(() => (NUM[ch] ? countOpts(ch) : { opts: [1, 2, 3, 4], ans: 0 }));
  const [wo] = useState(() => weekOpts(ch));
  const [dates] = useState(() => weekDates());
  // ⑤
  const [done, setDone] = useState(0);
  const [cur, setCur] = useState(0);
  const [phase, setPhase] = useState<'write' | 'oops' | 'again' | 'done'>('write');
  /** 쓰기는 두 번: 0 = 첫 번째, 1 = 한 번 더 */
  const [round, setRound] = useState(0);
  const [live, setLive] = useState<Pt[]>([]);
  const [pend, setPend] = useState<Pt[][]>([]);
  const [off, setOff] = useState<{ ink: Pt[][]; n: number } | null>(null);
  const fol = useRef<Follow>({ reach: 0, started: false });
  const liveRef = useRef<Pt[]>([]);
  const active = useRef<number | null>(null);
  const gRef = useRef<SVGGElement | null>(null);
  const timers = useRef<number[]>([]);
  const later = (f: () => void, ms: number) => { timers.current.push(window.setTimeout(f, ms)); };
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  useEffect(() => { if (q.get('ph') === 'done') { setRound(1); setDone(h.strokes.length); setCur(h.strokes.length); setPhase('done'); } else if (q.get('ph') === 'again') { setDone(h.strokes.length); setCur(h.strokes.length); setPhase('again'); } else if (q.get('r') === '2') setRound(1); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const toStep = (s: number) => { setStep(s); setWrong(-1); setTip(''); };
  const art = useMemo(() => draw(() => {
    if (stepN === 0) return morph(P, ch, unit, nonce);
    if (stepN === 1) return nameScreen(P, ch, unit, pop);
    if (stepN === 2) return wordsScreen(P, ch, unit, wcur, wseen);
    if (stepN === 3) {
      if (kind === 'count') return countScreen(P, ch, unit, { opts: co.opts, wrong, right, tip });
      if (kind === 'week') return weekScreen(P, ch, unit, { opts: wo.opts, wrong, right, tip }, dates);
      return findScreen(P, ch, unit, { spots, found, wrong, tip });
    }
    return writeScreen(P, ch, unit, done, cur, phase, round);
  }), [P, stepN, nonce, pop, wrong, right, tip, found, done, cur, phase, round, wcur, wseen]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---- ④ 고르기
  const wrongPick = (i: number, t: string) => { setWrong(-1); setTimeout(() => setWrong(i), 10); setTip(t); say('다시 찾아 볼까?'); };
  const choose = (i: number) => {
    if (right >= 0) return;
    const ans = kind === 'count' ? co.ans : wo.ans;
    if (i === ans) { setRight(i); setWrong(-1); setTip(''); say('딩동댕!'); later(() => toStep(4), 1600); return; }
    if (kind === 'count') wrongPick(i, `그건 연꽃이 ${co.opts[i]}송이예요. 다시 세어 봐!`);
    else { const c = wo.opts[i]; wrongPick(i, `${c}${josaTopic(c)} ${WEEK_KO[WEEK.indexOf(c)]}요일의 한자예요!`); }
  };
  const total = spots.filter((x) => x === ch).length;
  const tapSpot = (i: number) => {
    if (found.length >= total || found.includes(i)) return;
    if (spots[i] === ch) {
      const f = [...found, i]; setFound(f); setWrong(-1); setTip('');
      if (f.length >= total) { say('다 찾았다!'); later(() => toStep(4), 1500); }
      return;
    }
    wrongPick(i, `그건 ${spots[i]}! ${h.tip}`);
  };

  // ---- ⑤ 쓰기 (글씨 공방과 같은 길 따라가기)
  const strokes = h.strokes;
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
      // 첫 번째 다 씀 → "한 번 더 써 볼까?" → 깨끗한 칸에서 다시
      setPhase('again'); say('한 번 더 써 볼까?');
      later(() => { setRound(1); setDone(0); setCur(0); setPend([]); setLive([]); liveRef.current = []; fol.current = { reach: 0, started: false }; setPhase('write'); }, 1800);
      return;
    }
    setPhase('done'); say('딩동댕!');
    learnHanja(ch).then((fresh) => { session.hjFresh = fresh; session.hjChar = ch; session.hjUnit = u; later(() => go('HanjaStamp'), 1700); });
  };
  const oops = (ink: Pt[][]) => {
    active.current = null;
    setOff({ ink, n: Date.now() }); setLive([]); setPend([]); liveRef.current = []; fol.current = { reach: 0, started: false };
    setPhase('oops'); say('다시 써 볼까?');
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
    if (active.current != null && e.pointerType !== 'pen') return; // 손바닥·두 번째 손가락은 무시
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

  const on: Record<string, (() => void) | undefined> = { close: () => go('HanjaPond') };
  if (stepN === 0) { on.again = () => setNonce((n) => n + 1); on.next = () => toStep(1); }
  if (stepN === 1) {
    on.mean = () => { setPop('m' + Date.now()); say(h.hun); };
    on.sound = () => { setPop('s' + Date.now()); say(h.eum); };
    on.next = () => toStep(2);
  }
  if (stepN === 2) {
    (WORDS3[ch] || []).forEach((_, i) => { on['w' + i] = () => { setWcur(i); setWseen((s) => (s.includes(i) ? s : [...s, i])); }; });
    on.next = () => { if (wseen.length >= nWords) toStep(3); else say('낱말을 모두 눌러 봐!'); };
  }
  if (stepN === 3) {
    if (kind === 'find') spots.forEach((_, i) => { on['s' + i] = () => tapSpot(i); });
    else [0, 1, 2, 3].forEach((i) => { on['c' + i] = () => choose(i); });
  }
  const paper = (art.hits as Record<string, number[]>).paper;
  const line = (s: Pt[]) => (s.length ? 'M' + s.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L') : '');
  const ink = [...pend, live].filter((s) => s.length);

  return (
    <HanjaStage P={P} name="HanjaLesson" svg={art.svg} hits={art.hits} on={on} fadeKey={stepN + '-' + nonce}
      data={{ step: stepN, ch, kind, wseen: wseen.length, wn: nWords, wcur, phase, round, found: found.length, right, wrong, spots: spots.join(''), ans: kind === 'count' ? co.ans : wo.ans }}>
      {stepN === 4 && paper && (
        <svg width={P ? 1180 : 844} height={P ? 820 : 390} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}>
          <g ref={gRef} transform={`translate(${paper[0]} ${paper[1]}) scale(${paper[2] / 100})`} data-wrbox="1" data-strokes={JSON.stringify(strokes)} data-cur={cur}>
            {off && <g key={off.n} className="woff">{off.ink.map((s, i) => <path key={i} d={line(s)} stroke="#FF8A6B" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />)}</g>}
            {ink.map((s, i) => <path key={i} d={line(s)} stroke={UC[unit]} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />)}
            <rect className="wpad" x={-8} y={-8} width={116} height={116} fill="transparent" style={{ pointerEvents: phase === 'done' || phase === 'again' ? 'none' : 'auto' }}
              onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} />
          </g>
        </svg>
      )}
    </HanjaStage>
  );
}
