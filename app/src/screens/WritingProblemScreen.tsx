// 글씨 공방 문제: 숫자를 손가락·펜으로 쓴다 (10문제).
// 레벨 1·2: 획 길을 따라가야 함(벗어나면 그 획만 지우고 "여기서 다시 출발!"). 레벨 3~5: 혼자 쓰기, 모양 겹침으로 판정.
// 정답을 대신 보여 주지 않는다(앱 원칙): 틀리면 지우고 다시 쓰게 할 뿐.
import { useEffect, useMemo, useRef, useState, type PointerEvent as RPE } from 'react';
import type { ScreenProps } from '../dc/runtime';
import { jo } from '../problems/op';
import { say } from '../speech';
import { numPreload, numSay } from '../voice/num';
import { chosenPen, choosePen, meetFriend, metFriends, recordSet } from '../store';
import { session } from '../session';
import {
  againBtn, againRect, aloneTop, boxK, boxXf, bubble, burst, closeAt, countTop, doneTop, GREEN, GREEN_SH, guide, inkPath, kkBox, leftCard, LP, LV,
  orderTop, penRect, penTool, probFrame, rainbowDigit, rightCard, startDot, trainTop, WH, YEL, zzan, type Mark,
} from '../writing/art';
import { canStart, DIG, follow, freePass, freeWrong, judgeFree, samples, startOf, TOL, type Follow, type Pt } from '../writing/digits';
import { makeWriteSet, type WProblem } from '../writing/problems';
import '../writing/writing.css';

type Phase = 'write' | 'oops' | 'done';
type Box = { cx: number; cy: number; s: number };
const DONE_MS = 2600, OOPS_MS = 1700, IDLE_MS = 3500;
const colored = (t: string | number, c = '#FF8A3D') => `<tspan fill="${c}">${t}</tspan>`;

function question(p: WProblem) {
  const d = p.digits[0];
  if (p.level === 0) return `숫자 ${colored(d)}${jo(d, '을', '를')} 따라 써 봐!`;
  if (p.level === 1) return `숫자 ${colored(d)}${jo(d, '을', '를')} 화살표대로 써 봐!`;
  if (p.level === 2) return `숫자 ${colored(d)}${jo(d, '을', '를')} 혼자 써 봐!`;
  if (p.level === 3) return `빵이 몇 개일까? 세어 보고 ${colored('숫자')}로 써 봐!`;
  return `수 기차의 ${colored('빈칸')}에 올 수를 써 봐!`;
}
const startSay = (p: WProblem, P: boolean): string[] => [
  P ? ['초록 점에서 출발!', '반짝이는 길을 따라가 봐'] : ['초록 점에서 출발!', '반짝이는 길 따라가 봐'],
  ['초록 점에서 출발해', '화살표대로 써 봐'],
  ['숫자를 잘 보고', '혼자 써 볼까?'],
  ['다 세었으면', '그 숫자를 써 봐!'],
  ['빈칸에 올 수를', '한 칸씩 써 봐!'],
][p.level];

/** 쓰는 칸 자리: 두 자리 수는 패드에선 두 칸 나란히, 휴대폰은 지금 칸만 크게 (끝낸 칸은 왼쪽에 작게) */
function boxes(P: boolean, p: WProblem): Box[] {
  const l = LP(P);
  if (p.digits.length < 2) return [{ cx: l.bx, cy: l.by, s: l.s }];
  return P ? [{ cx: l.bx - 135, cy: l.by, s: 260 }, { cx: l.bx + 140, cy: l.by, s: 260 }] : [{ cx: 150, cy: 190, s: 78 }, { cx: l.bx + 40, cy: l.by, s: l.s }];
}

/** "#/WritingProblem?l=1&d=4&ph=oops" — 시안·검사용으로 레벨·숫자·상태를 고정 */
const Q = () => new URLSearchParams(location.hash.split('?')[1] || '');

export default function WritingProblemScreen({ go = () => {}, phone }: ScreenProps) {
  const P = !phone;
  const [W, H] = WH(P);
  const q0 = useMemo(Q, []);
  const [level] = useState(() => (q0.has('l') ? Number(q0.get('l')) : session.write?.level ?? 0));
  const [set] = useState<WProblem[]>(() => {
    const s = makeWriteSet(level);
    if (q0.has('d')) { const d = Number(q0.get('d')); s[0] = { ...s[0], digits: level === 4 ? String(d).split('').map(Number) : [d], ...(level === 3 ? { count: d } : {}), ...(level === 4 ? { train: [d - 2, d - 1, d, d + 1].map((x, i) => (i === 2 ? '?' : String(x))) } : {}) }; }
    return s;
  });
  const [idx, setIdx] = useState(0);
  const p = set[idx];
  const [marks, setMarks] = useState<Mark[]>(() => set.map(() => null));
  const [slot, setSlot] = useState(0);              // 두 자리 수: 지금 쓰는 칸
  const d = p.digits[slot];
  const strokes = DIG[d];
  const tol = p.mode === 'arrow' ? TOL.arrow : TOL.trace;

  // 글씨: 끝낸 획들(done), 멈췄다 다시 이을 수 있는 획(pend), 지금 긋는 획(live)
  const [done, setDone] = useState<Pt[][]>([]);
  const [pend, setPend] = useState<Pt[][]>([]);
  const [live, setLive] = useState<Pt[]>([]);
  const [off, setOff] = useState<{ ink: Pt[][]; n: number } | null>(null);
  const [cur, setCur] = useState(0);                // 획 따라가기: 지금 쓸 획
  const fol = useRef<Follow>({ reach: 0, started: false });
  const [phase, setPhase] = useState<Phase>('write');
  const [talk, setTalk] = useState<{ say: string[]; mood: string }>(() => ({ say: startSay(p, P), mood: 'talk' }));
  const [hint, setHint] = useState(false);          // "여기서 출발!" 말풍선
  const [peek, setPeek] = useState(1);              // 혼자 쓰기: 흐린 숫자 잠깐 보기 (바뀌면 다시)
  const [slotsDone, setSlotsDone] = useState<number[]>([]);
  const [fresh, setFresh] = useState(false);        // 방금 새로 만난 친구
  const [pen, setPen] = useState(chosenPen);
  const [penOpen, setPenOpen] = useState(false);
  const mistakes = useRef(0);
  const freshAll = useRef<number[]>([]);
  const active = useRef<number | null>(null);
  const timers = useRef<number[]>([]);
  const idle = useRef<number | undefined>(undefined);
  const gRef = useRef<SVGGElement | null>(null);
  const finishing = useRef(false);
  const later = (f: () => void, ms: number) => { const t = window.setTimeout(f, ms); timers.current.push(t); return t; };
  useEffect(() => () => { timers.current.forEach(clearTimeout); clearTimeout(idle.current); speechSynthesis?.cancel(); }, []);

  // 시안·검사용 고정 상태
  useEffect(() => {
    const ph = q0.get('ph');
    if (!ph || idx !== 0) return;
    if (ph === 'draw') { setLive(samples(strokes[0]).slice(0, Math.round(samples(strokes[0]).length * 0.72))); setPenOpen(true); setTalk({ say: ['좋아, 잘하고 있어!', '사각사각~'], mood: 'talk' }); }
    if (ph === 'oops' && strokes.length > 1) { setDone([samples(strokes[0])]); setCur(1); setOff({ ink: [[[66, 40], [70, 70], [82, 92], [96, 120]]], n: 1 }); setPhase('oops'); setHint(true); setTalk({ say: ['길에서 벗어났어!', '여기서 다시 출발!'], mood: 'x-oops' }); }
    if (ph === 'done') { setDone(strokes.map((s) => samples(s))); setCur(strokes.length); setPhase('done'); setFresh(true); setTalk({ say: [`와! ${d}${jo(d, '을', '를')} 다 썼어!`, '딩동댕~'], mood: 'x-happy' }); }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { const t = setTimeout(() => say(question(p).replace(/<[^>]+>/g, '')), 450); return () => clearTimeout(t); }, [p]);
  // 녹음 목소리: 이 세트의 문제 말('숫자 3을 따라 써 봐!')과 다 쓴 칭찬('와! 3을 다 썼어!')을 미리 받아 둠
  useEffect(() => { numPreload(set.flatMap((q) => { const n = Number(q.digits.join('')); return [question(q).replace(/<[^>]+>/g, ''), `와! ${n}${jo(n, '을', '를')} 다 썼어!`]; })); }, [set]);

  const resetInk = () => { setDone([]); setPend([]); setLive([]); setCur(0); fol.current = { reach: 0, started: false }; active.current = null; clearTimeout(idle.current); };

  const next = () => {
    if (idx === set.length - 1) {
      if (finishing.current) return;
      finishing.current = true;
      const firstTry = marks.filter((m, i) => (i === idx ? mistakes.current === 0 : m === 'first')).length;
      session.wrFresh = freshAll.current;
      session.wrDigits = [...new Set(set.flatMap((x) => x.digits))].sort((a, b) => a - b);
      recordSet('write', 0, level, firstTry, set.length).then((r) => { session.clear = r; go('WritingClear'); });
      return;
    }
    const np = set[idx + 1];
    mistakes.current = 0;
    resetInk(); setOff(null); setSlot(0); setSlotsDone([]); setPhase('write'); setHint(false); setFresh(false); setPeek((k) => k + 1);
    setTalk({ say: startSay(np, P), mood: 'talk' });
    setIdx(idx + 1);
  };
  const nextRef = useRef(next);
  nextRef.current = next;

  /** 숫자 하나 다 씀 */
  const digitDone = () => {
    clearTimeout(idle.current);
    active.current = null;
    if (slot < p.digits.length - 1) {
      setSlotsDone((s) => [...s, slot]);
      resetInk(); setOff(null); setSlot(slot + 1); setHint(false);
      setTalk({ say: ['좋아!', '이제 옆 칸이야'], mood: 'x-happy' });
      return;
    }
    setSlotsDone((s) => [...s, slot]);
    setPhase('done'); setHint(false); setOff(null);
    const isNew = p.digits.some((x) => metFriends()[x] == null);
    p.digits.forEach((x) => { if (metFriends()[x] == null && !freshAll.current.includes(x)) freshAll.current.push(x); meetFriend(x, level); });
    setFresh(isNew);
    const n = Number(p.digits.join(''));
    setTalk({ say: [`와! ${n}${jo(n, '을', '를')} 다 썼어!`, '딩동댕~'], mood: 'x-happy' });
    if (!numSay(`와! ${n}${jo(n, '을', '를')} 다 썼어!`)) say('딩동댕!');
    setMarks((ms) => ms.map((m, i) => (i === idx ? (mistakes.current === 0 ? 'first' : 'again') : m)));
    later(() => nextRef.current(), DONE_MS);
  };

  /** 길에서 벗어남 / 다른 모양: 그 획(혼자 쓰기면 그 칸 글씨)만 지우고 다시 */
  const oops = (ink: Pt[][], free: boolean) => {
    mistakes.current += 1;
    active.current = null;
    clearTimeout(idle.current);
    setOff({ ink, n: Date.now() });
    setLive([]); setPend([]); fol.current = { reach: 0, started: false };
    if (free) setDone([]);
    setPhase('oops');
    setHint(!free || p.level === 2);
    if (p.level === 2) setPeek((k) => k + 1);
    setTalk(free ? (p.level === 3 ? { say: ['다시 세어 볼까?', '천천히 하나씩!'], mood: 'x-oops' } : { say: ['음, 조금 달라!', '다시 써 볼까?'], mood: 'x-oops' })
      : { say: ['길에서 벗어났어!', '여기서 다시 출발!'], mood: 'x-oops' });
    say('다시 써 볼까?');
    later(() => { setPhase((ph) => (ph === 'oops' ? 'write' : ph)); setOff(null); }, OOPS_MS);
  };

  // ---------------------------------------------------------------- 그리기
  const toDigit = (cx: number, cy: number): Pt | null => {
    const g = gRef.current; const svg = g?.ownerSVGElement; const m = g?.getScreenCTM();
    if (!g || !svg || !m) return null;
    const pt = svg.createSVGPoint(); pt.x = cx; pt.y = cy;
    const q = pt.matrixTransform(m.inverse());
    return [q.x, q.y];
  };
  const pts = (e: RPE) => {
    const ev = e.nativeEvent as PointerEvent;
    const list = typeof ev.getCoalescedEvents === 'function' ? ev.getCoalescedEvents() : [];
    return (list.length ? list : [ev]).map((x) => toDigit(x.clientX, x.clientY)).filter(Boolean) as Pt[];
  };
  const liveRef = useRef<Pt[]>([]);
  const onDown = (e: RPE) => {
    if (phase === 'done') return;
    if (penOpen) { setPenOpen(false); return; }
    if (active.current != null && e.pointerType !== 'pen') return; // 손바닥·두 번째 손가락은 무시
    const p0 = toDigit(e.clientX, e.clientY); if (!p0) return;
    clearTimeout(idle.current);
    if (p.mode !== 'free') {
      if (cur >= strokes.length) return;
      if (!canStart(strokes[cur], fol.current, p0, tol)) {
        setHint(true);
        setTalk({ say: fol.current.reach ? ['멈춘 곳에서', '이어서 써 볼까?'] : ['초록 점에서', '출발해 볼까?'], mood: 'talk' });
        return;
      }
      setHint(false);
    }
    (e.target as Element).setPointerCapture?.(e.pointerId);
    active.current = e.pointerId;
    liveRef.current = [p0];
    setLive([p0]);
    if (phase === 'oops') { setPhase('write'); setOff(null); }
    setTalk(p.mode === 'free' ? { say: ['사각사각~', '잘 쓰고 있어!'], mood: 'talk' } : { say: ['좋아, 잘하고 있어!', '사각사각~'], mood: 'talk' });
    if (p.mode !== 'free') step([p0]);
  };
  /** 획 따라가기 한 걸음: 끝까지 가면 그 획 완성, 벗어나면 지움 */
  const step = (q: Pt[]) => {
    for (const pt of q) {
      const res = follow(strokes[cur], fol.current, pt, tol);
      if (res === 'off') { oops([...pend, liveRef.current], false); return false; }
      if (res === 'done') {
        const ink = [...pend, liveRef.current];
        const nc = cur + 1;
        setDone((dd) => [...dd, ...ink]); setPend([]); setLive([]); liveRef.current = [];
        fol.current = { reach: 0, started: false };
        active.current = null;
        setCur(nc);
        if (nc >= strokes.length) digitDone();
        else setTalk({ say: ['좋아!', `이제 ${nc + 1}번 획이야`], mood: 'x-happy' });
        return false;
      }
    }
    return true;
  };
  const onMove = (e: RPE) => {
    if (active.current !== e.pointerId) return;
    const q = pts(e); if (!q.length) return;
    liveRef.current = [...liveRef.current, ...q];
    setLive(liveRef.current);
    if (p.mode !== 'free') step(q);
  };
  const onUp = (e: RPE) => {
    if (active.current !== e.pointerId) return;
    active.current = null;
    const stroke = liveRef.current; liveRef.current = [];
    setLive([]);
    if (p.mode !== 'free') { if (stroke.length) setPend((pp) => [...pp, stroke]); return; }
    // 혼자 쓰기: 손을 뗄 때마다 판정
    const all = [...done, stroke];
    setDone(all);
    const j = judgeFree(d, all);
    if (freePass(j)) { digitDone(); return; }
    if (freeWrong(j) || all.length > 6) { oops(all, true); return; }
    idle.current = window.setTimeout(() => oops(all, true), IDLE_MS);
  };

  const again = () => { if (phase === 'done') return; resetInk(); setOff(null); setHint(false); setPhase('write'); setTalk({ say: startSay(p, P), mood: 'talk' }); if (p.level === 2) setPeek((k) => k + 1); };
  const pickPen = (i: number) => { setPen(i); setPenOpen(false); choosePen(i); };

  // ---------------------------------------------------------------- 그림
  const bx = boxes(P, p);
  const act = p.digits.length < 2 ? 0 : P ? slot : 1;    // 지금 쓰는 칸의 상자 번호
  const B = bx[act];
  const top = useMemo(() => {
    if (phase === 'done') {
      if (p.train) return trainTop(P, p.train.map((t) => (t === '?' ? p.digits.join('') : t)));
      return doneTop(P, d, fresh);
    }
    if (p.level <= 1) return orderTop(P, d, cur, p.mode === 'arrow' ? 'arrow' : 'trace');
    if (p.level === 2) return aloneTop(P, d);
    if (p.level === 3) return countTop(P, p.count || 0);
    return trainTop(P, p.train || []);
  }, [P, phase, p, d, cur, fresh]);
  const frame = useMemo(() => {
    let g = probFrame(P, `${LV[p.level].title} · 레벨 ${p.level + 1}`, question(p), idx, marks) + leftCard(P);
    bx.forEach((b) => { g += kkBox(b.cx, b.cy, b.s); });
    g += rightCard(P, top, talk.say, talk.mood) + againBtn(P);
    return g;
  }, [P, p, idx, marks, top, talk, bx.map((b) => b.cx + ',' + b.s).join()]); // eslint-disable-line react-hooks/exhaustive-deps
  const pens = useMemo(() => penTool(P, pen, penOpen), [P, pen, penOpen]);
  const guideSvg = useMemo(() => {
    if (phase === 'done' || p.mode === 'free') return '';
    return guide(d, { mode: p.mode === 'arrow' ? 'arrow' : 'trace', cur, done: cur });
  }, [phase, p.mode, d, cur]);

  // 끝낸 칸(두 자리 수): 무지개 숫자 + 초록 체크
  const doneSlots = p.digits.length < 2 ? '' : slotsDone.filter((s) => (P ? phase === 'done' || s !== slot : s !== slot)).map((s) => {
    const b = P ? bx[s] : bx[0];
    const k = Math.max(11, b.s * 0.075);
    return `<g transform="${boxXf(b.cx, b.cy, b.s)}">${rainbowDigit(p.digits[s], phase === 'done')}</g><circle cx="${b.cx + b.s / 2 - k * 0.7}" cy="${b.cy - b.s / 2 + k * 0.7}" r="${k}" fill="${GREEN}"/><path d="M${b.cx + b.s / 2 - k * 1.15} ${b.cy - b.s / 2 + k * 0.7} l${k * 0.3} ${k * 0.3} l${k * 0.6} ${-k * 0.6}" stroke="#FFFFFF" stroke-width="${k * 0.25}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  }).join('') + (!P && p.digits.length > 1 ? `<text x="150" y="258" text-anchor="middle" font-size="13" fill="#7A8AA8" class="h">${slotsDone.length ? '다 썼어요' : `${p.digits.length}칸 중 ${slot + 1}번째`}</text>` : '');
  const hl = p.digits.length > 1 && phase !== 'done' ? `<rect class="wglow" x="${B.cx - B.s / 2 - 6}" y="${B.cy - B.s / 2 - 6}" width="${B.s + 12}" height="${B.s + 12}" rx="${P ? 20 : 14}" fill="none" stroke="${YEL}" stroke-width="${P ? 5 : 3.5}"/>` : '';

  // "여기서 출발!" 말풍선 (지금 쓸 획의 출발점 옆)
  let hintSvg = '';
  if (hint && phase !== 'done' && cur < strokes.length) {
    const k = boxK(B.s), [sx, sy] = startOf(strokes[cur]);
    const hx = B.cx - 50 * k + sx * k, hy = B.cy - 70 * k + sy * k;
    hintSvg = P ? bubble(Math.min(hx + 40, B.cx + B.s / 2 - 120), hy - 70, 150, 50, '여기서 출발!', 21, 'down', GREEN_SH) : bubble(Math.min(hx + 22, B.cx + B.s / 2 - 70), hy - 44, 98, 32, '여기서 출발!', 13, 'down', GREEN_SH);
  }
  const ink = [...done, ...pend, live].filter((s) => s.length);
  const showStart = p.mode === 'free' && hint && phase !== 'done' && p.level === 2 ? startDot(d, 0) : '';
  const pr = penRect(P), [ax, ay, aw, ah] = againRect(P), [cbx, cby, cbr] = closeAt(P);
  const L = LP(P);
  const hitPad = B.s * 0.12;

  return (
    <div className={'dc-root wr ' + (P ? 'dc-WritingProblem' : 'dc-PhoneWritingProblem')} style={{ width: W, height: H }} data-level={level} data-phase={phase} data-idx={idx}>
      <div style={{ position: 'relative', width: W, height: H, overflow: 'hidden' }}>
        <svg key={'f' + idx} className="wfade" width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', left: 0, top: 0 }} dangerouslySetInnerHTML={{ __html: frame }} />
        <svg key={'b' + idx} className="wfade" width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}>
          {phase === 'done' && <g dangerouslySetInnerHTML={{ __html: burst(B.cx, B.cy, B.s * 0.6) }} />}
          <g dangerouslySetInnerHTML={{ __html: doneSlots + hl }} />
          <g ref={gRef} transform={boxXf(B.cx, B.cy, B.s)} data-wrbox="1" data-digit={d} data-mode={p.mode} data-strokes={JSON.stringify(strokes)} data-cur={cur}>
            {p.peek && phase !== 'done' && <g key={'pk' + peek} className="wpeek" dangerouslySetInnerHTML={{ __html: strokes.map((s) => `<path d="${s}" stroke="#CFE3F5" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join('') }} />}
            <g dangerouslySetInnerHTML={{ __html: guideSvg + showStart }} />
            {off && <g key={'off' + off.n} className="woff" dangerouslySetInnerHTML={{ __html: off.ink.map((s) => inkPath(s, pen)).join('') }} />}
            {phase === 'done' && !(p.digits.length > 1 && P)
              ? <g className="wpop" dangerouslySetInnerHTML={{ __html: rainbowDigit(d) }} />
              : phase !== 'done' && <g dangerouslySetInnerHTML={{ __html: ink.map((s, i) => inkPath(s, pen, i)).join('') }} />}
          </g>
          {phase === 'done' && <g dangerouslySetInnerHTML={{ __html: zzan(B.cx + B.s * 0.36, B.cy - B.s * 0.38, P) }} />}
          <g dangerouslySetInnerHTML={{ __html: hintSvg }} />
        </svg>
        {/* 쓰는 칸 (펜·손가락) */}
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}>
          <rect className="wpad" data-wrpad="1" x={Math.max(L.x + 6, B.cx - B.s / 2 - hitPad)} y={Math.max(L.y + 6, B.cy - B.s / 2 - hitPad)} width={B.s + hitPad * 2} height={B.s + hitPad * 2} fill="transparent"
            style={{ pointerEvents: phase === 'done' ? 'none' : 'auto' }}
            onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} />
        </svg>
        {/* 펜 고르기 */}
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }} dangerouslySetInnerHTML={{ __html: pens }} />
        {[0, 1, 2].map((i) => (
          <div key={'pen' + i} role="button" aria-label={['크레용', '반짝이 펜', '무지개 펜'][i]} data-pen={i} className="whit"
            onClick={() => (penOpen ? pickPen(i) : setPenOpen(true))}
            style={{ left: pr[0], top: pr[1] + (pr[3] / 3) * i, width: pr[2], height: pr[3] / 3 }} />
        ))}
        {penOpen && [0, 1, 2].map((i) => (
          <div key={'pn' + i} role="button" aria-label={['크레용', '반짝이 펜', '무지개 펜'][i] + ' 고르기'} className="whit" onClick={() => pickPen(i)}
            style={{ left: pr[0] + pr[2] + 10, top: pr[1] + (pr[3] / 3) * (i + 0.5) - 17, width: 112, height: 34 }} />
        ))}
        <div role="button" aria-label="다시 쓰기" data-again="1" className="whit" onClick={again} style={{ left: ax, top: ay, width: aw, height: ah }} />
        <div role="button" aria-label="그만하고 돌아가기" className="whit" onClick={() => go('WritingSubject')} style={{ left: cbx - cbr - 6, top: cby - cbr - 6, width: cbr * 2 + 12, height: cbr * 2 + 12 }} />
      </div>
    </div>
  );
}

