// A set of 10 problems: choose an answer, check (try again until it is right; the answer is never given away), next.
// Used by both 셈 빵집 (ProblemOpScreen) and 퍼즐 탑 (ProblemThinkScreen).
import { useEffect, useMemo, useRef, useState } from 'react';
import type { ScreenProps } from '../dc/runtime';
import { answerGeo, drawAnswer, type AnswerSpec, type AnsState, type Dev, type Result } from '../problems/kit';
import { say, SOUND } from '../speech';
import { numPath, numPreload, numSay, numSeq } from '../voice/num';
import { playVoiceSeq, preloadPaths } from '../sfx';
const NO_TXT = '아깝다! 다시 골라 볼까?';
import { recordSet, type Kind } from '../store';
import { session } from '../session';
import '../problems/gloss.css';

export type ProblemKit<P> = {
  scope: string;                       // dc-ProblemOp / dc-ProblemThink (its CSS)
  css: { pad: string; phone: string };
  back: string;                        // route of the subject screen
  kind: Kind;
  pick: () => { unit: number; level: number };
  make: (unit: number, level: number) => P[];
  clearRoute: string;                  // reward screen after the last problem
  frame: (dev: Dev, p: P, idx: number, total: number, results: Result[]) => string;
  answer: (p: P) => AnswerSpec;
  say: (p: P) => string;               // the question read aloud
  voice?: (p: P) => string | null;     // 문제 문장 녹음 (공통 목소리), 있으면 읽고 이어서 친구 힌트
  names: (p: P) => string[];           // each choice in words (for screen readers and tests)
  W: (dev: Dev) => [number, number];
  qRect: (dev: Dev) => number[];       // question card: speaker button lives at its left
  backRect: (dev: Dev) => number[];
};

// opening: the screen fades in (ENTER_MS). next problem: the old one dissolves away on top of the new one
// while the new choices rise in one after another (SWAP_MS, taps wait until it is over)
const ENTER_MS = 500, SWAP_MS = 450;
const AUTO_NEXT_MS = 3200, RETRY_SHOW_MS = 1700, RETRY_FADE_MS = 500;

export function ProblemScreen<P>({ go = () => {}, phone, kit }: ScreenProps & { kit: ProblemKit<P> }) {
  const dev: Dev = phone ? 'phone' : 'pad';
  const [W, H] = kit.W(dev);
  const [pick] = useState(kit.pick);
  const [set] = useState<P[]>(() => kit.make(pick.unit, pick.level));
  const finishing = useRef(false);
  const [idx, setIdx] = useState(0);
  const [results, setResults] = useState<Result[]>(() => set.map(() => null));
  const [st, setSt] = useState<AnsState>({ sel: null, res: null });
  const tries = useRef(0);
  const [leaving, setLeaving] = useState(false); // the wrong-answer banner and pick are fading away
  const p = set[idx];
  const spec = useMemo(() => kit.answer(p), [kit, p]);
  const names = useMemo(() => kit.names(p), [kit, p]);

  // opening fade-in, then each new problem swaps in softly; `swap` holds the outgoing picture while it fades
  const [entering, setEntering] = useState(true);
  const [swap, setSwap] = useState<{ frame: string; answer: string; n: number } | null>(null);
  const busy = entering || swap != null;
  useEffect(() => { const t = setTimeout(() => setEntering(false), ENTER_MS); return () => clearTimeout(t); }, []);
  useEffect(() => { if (!swap) return; const t = setTimeout(() => setSwap(null), SWAP_MS); return () => clearTimeout(t); }, [swap]);

  // 녹음 목소리: 이 세트의 문제 문장(공통 목소리)·힌트·맞음·틀림 말을 미리 받아 두고,
  // 문제가 뜨면 문제 문장 → 친구 말풍선의 힌트 차례로 읽어 줌 (문제 녹음이 없으면 힌트만)
  useEffect(() => {
    numPreload([...set.map((q) => kit.answer(q).helper), '딩동댕! 맞았어!', '아깝다! 다시 골라 볼까?']);
    preloadPaths(set.map((q) => kit.voice?.(q)).filter((x): x is string => !!x));
  }, [kit, set]);
  useEffect(() => {
    const qv = kit.voice?.(p) ?? null;
    if (qv) {
      // 화면이 다 밝아지고 조금 쉰 뒤 문제를 읽고(첫 문제 1.4초, 다음 문제 1초), 다 읽고 2초 뒤 친구 힌트
      const t = setTimeout(() => { const h = numPath(spec.helper); void playVoiceSeq(h ? [qv, h] : [qv], 2000); }, idx === 0 ? 1400 : 1000);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => say(kit.say(p)), 450);
    const t2 = spec.helper == null ? 0 : setTimeout(() => numSay(spec.helper), ENTER_MS + 300);
    return () => { clearTimeout(t); clearTimeout(t2); };
  }, [kit, p, spec]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => speechSynthesis?.cancel(), []);

  const frame = useMemo(() => kit.frame(dev, p, idx, set.length, results), [kit, dev, p, idx, set.length, results]);
  const answer = useMemo(() => drawAnswer(dev, spec, st), [dev, spec, st]);
  const A = answerGeo(dev, spec.choices.length, spec.big);
  const finished = st.res === 'ok';
  const last = idx === set.length - 1;

  const instant = spec.helper != null; // 고르자마자 채점 (셈 빵집·퍼즐 탑)
  const choose = (i: number) => { if (finished || busy) return; if (instant) { if (st.res !== 'no') grade(i); } else setSt({ sel: i, res: null }); };
  // to the next problem (or, after the last one, the reward screen)
  const advance = () => {
    if (last) {
      if (finishing.current) return;
      finishing.current = true;
      const firstTry = results.filter((r) => r === 'first').length;
      recordSet(kit.kind, pick.unit, pick.level, firstTry, set.length).then((r) => { session.clear = r; go(kit.clearRoute); });
      return;
    }
    tries.current = 0;
    setSwap({ frame, answer, n: idx });
    setSt({ sel: null, res: null });
    setIdx(idx + 1);
  };
  const advanceRef = useRef(advance);
  advanceRef.current = advance;
  // right: move on by itself after a moment (the button still works sooner)
  // wrong: the "다시 골라 볼까?" banner goes away and the wrong pick is cleared
  useEffect(() => {
    if (st.res === 'ok') { const t = setTimeout(() => advanceRef.current(), AUTO_NEXT_MS); return () => clearTimeout(t); }
    if (st.res === 'no') {
      const t1 = setTimeout(() => setLeaving(true), RETRY_SHOW_MS);
      const t2 = setTimeout(() => { setLeaving(false); setSt((s) => (s.res === 'no' ? { sel: null, res: null } : s)); if (!numPath(NO_TXT)) numSay(spec.helper); }, RETRY_SHOW_MS + RETRY_FADE_MS);
      return () => { clearTimeout(t1); clearTimeout(t2); setLeaving(false); };
    }
  }, [st.res, idx]);

  const check = () => {
    if (busy) return;
    if (finished) { advance(); return; }
    if (st.sel == null || st.res === 'no') return;
    grade(st.sel);
  };
  const grade = (sel: number) => {
    const mark = (r: Result) => setResults((rs) => rs.map((x, i) => (i === idx ? r : x)));
    if (sel === spec.answer) { mark(tries.current === 0 ? 'first' : 'second'); setSt({ sel, res: 'ok' }); say('딩동댕! 맞았어!'); return; }
    // wrong: try again as many times as it takes (the answer is never shown)
    tries.current += 1;
    setSt({ sel, res: 'no' });
    // 아깝다! 다음에 (말풍선이 힌트로 돌아올 즈음) 힌트를 한 번 더. 정답은 말하지 않음
    //   (고른 친구의 '아깝다!' 녹음이 아직 없으면 힌트만, 말풍선이 힌트로 돌아올 때 — 아래 st.res 'no' 처리)
    if (!numPath(NO_TXT) || !numSeq([NO_TXT, spec.helper], 500)) say(NO_TXT);
  };

  const canCheck = finished || (st.sel != null && st.res !== 'no');
  const label = finished ? (last ? '다 했어요!' : '다음 문제') : '정답 확인';
  const d = A.done;
  const [qx, qy, , qh] = kit.qRect(dev), sp = qh * 0.74;
  const [bx, by, bs] = kit.backRect(dev);
  const scope = kit.scope.replace('dc-', 'dc-' + (phone ? 'Phone' : ''));

  return (
    <div className={'dc-root gprob ' + scope} style={{ width: W, height: H }} data-answer={spec.answer}>
      <style>{phone ? kit.css.phone : kit.css.pad}</style>
      <div className={'pintro' + (entering ? ' enter' : '') + (swap ? ' swapin' : '')} style={{ position: 'relative', width: W, height: H, overflow: 'hidden', fontFamily: "'Gowun Dodum', sans-serif", color: '#2B3560' }}>
        <svg className={st.res === 'ok' ? 'cheer' : ''} width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', left: 0, top: 0 }} dangerouslySetInnerHTML={{ __html: frame }} />
        <svg className={st.res === 'ok' ? 'cheer' : leaving ? 'leaving' : ''} width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }} dangerouslySetInnerHTML={{ __html: answer }} />
        <a href="#" aria-label="그만하고 돌아가기" className="press gback" onClick={(e) => { e.preventDefault(); go(kit.back); }}
          style={{ position: 'absolute', zIndex: 2, left: bx, top: by, width: bs, height: bs, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 ${phone ? 3 : 5}px 0 #F0D7B4` }}>
          <svg width={bs * 0.4} height={bs * 0.4} viewBox="0 0 24 24" fill="none" stroke="#C7A27A" strokeWidth="3.4" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </a>
        {SOUND && <div role="button" tabIndex={0} aria-label="문제 다시 듣기" className="press" onClick={() => say(kit.say(p))}
          style={{ position: 'absolute', left: qx + (qh - sp) / 2 - 6, top: qy + (qh - sp) / 2 - 6, width: sp + 12, height: sp + 12 }} />}
        {swap && <div key={'old' + swap.n} className="pswap" aria-hidden="true" style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, pointerEvents: 'none' }}>
          <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', left: 0, top: 0 }} dangerouslySetInnerHTML={{ __html: swap.frame }} />
          <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', left: 0, top: 0 }} dangerouslySetInnerHTML={{ __html: swap.answer }} />
        </div>}
        {A.tiles.map((t, i) => (
          <div key={i} role="button" tabIndex={0} aria-label={names[i]} data-choice={i} className="press" onClick={() => choose(i)}
            style={{ position: 'absolute', left: t.x, top: t.y, width: t.s, height: t.s }} />
        ))}
        {!instant && <div role="button" tabIndex={0} onClick={check} className="h press go gbtn"
          style={{ position: 'absolute', left: d.x, top: d.y, width: d.w, height: d.h, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: d.fs * 0.3,
            background: finished ? 'linear-gradient(180deg, #7ADB72, #3DBE4A)' : spec.color === '#E8573A' ? 'linear-gradient(180deg, #FF9A7A, #F2663F)' : 'linear-gradient(180deg, #B9A6FF, #8E7CF0)', borderRadius: d.h / 2, boxShadow: `0 ${d.h * 0.1}px 0 ${finished ? '#2E9E3A' : spec.color === '#E8573A' ? '#C94A27' : '#6A57D6'}`, textShadow: '0 2px 0 rgba(0, 0, 0, .15)', fontSize: d.fs,
            ...(canCheck ? {} : { opacity: 0.5, pointerEvents: 'none', filter: 'saturate(.6)' }) }}>
          <span className="gl" />
          <svg width={d.fs * 0.85} height={d.fs * 0.85} viewBox="0 0 24 24" aria-hidden="true" style={{ position: 'relative' }}>
            {finished ? <path d="M8 5l8 7-8 7" fill="none" stroke="#FFFFFF" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
              : <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#FFFFFF" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />}
          </svg>
          <span style={{ position: 'relative' }}>{label}</span>
        </div>}
      </div>
    </div>
  );
}

/** "#/ProblemOp?u=3&l=0" picks a unit and level directly (for testing) */
export function hashPick(fallback: { unit: number; level: number }) {
  const q = new URLSearchParams(location.hash.split('?')[1] || '');
  return q.has('u') ? { unit: Number(q.get('u')), level: Number(q.get('l') ?? 0) } : fallback;
}
