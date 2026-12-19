// A set of 10 problems: choose an answer, check (try again once, then the answer is shown), next.
// Used by both 셈 빵집 (ProblemOpScreen) and 퍼즐 탑 (ProblemThinkScreen).
import { useEffect, useMemo, useRef, useState } from 'react';
import type { ScreenProps } from '../dc/runtime';
import { answerGeo, drawAnswer, type AnswerSpec, type AnsState, type Dev, type Result } from '../problems/kit';
import { say, SOUND } from '../speech';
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
  names: (p: P) => string[];           // each choice in words (for screen readers and tests)
  revealSay: (p: P) => string;
  W: (dev: Dev) => [number, number];
  qRect: (dev: Dev) => number[];       // question card: speaker button lives at its left
  backRect: (dev: Dev) => number[];
};

// opening timeline (ms): blurred screen -> 준비 -> 시작! -> clears into the problem
const INTRO = { ready: 450, go: 1500, clear: 2700, done: 3800 };
const AUTO_NEXT_MS = 2200, REVEAL_NEXT_MS = 3000, RETRY_SHOW_MS = 1700, RETRY_FADE_MS = 500;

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

  // opening: the screen comes in blurred, a big "준비" then "시작!" pops up, then the problem clears into view
  const [intro, setIntro] = useState<'dim' | 'ready' | 'go' | 'clear' | null>('dim');
  useEffect(() => {
    const ts = [
      setTimeout(() => { setIntro('ready'); say('준비'); }, INTRO.ready),
      setTimeout(() => { setIntro('go'); say('시작!'); }, INTRO.go),
      setTimeout(() => setIntro('clear'), INTRO.clear),
      setTimeout(() => setIntro(null), INTRO.done),
    ];
    return () => ts.forEach(clearTimeout);
  }, []);

  useEffect(() => {
    if (intro) return; // read the question once the opening is over
    const t = setTimeout(() => say(kit.say(p)), 450);
    return () => clearTimeout(t);
  }, [kit, p, intro]);
  useEffect(() => () => speechSynthesis?.cancel(), []);

  const frame = useMemo(() => kit.frame(dev, p, idx, set.length, results), [kit, dev, p, idx, set.length, results]);
  const answer = useMemo(() => drawAnswer(dev, spec, st), [dev, spec, st]);
  const A = answerGeo(dev, spec.choices.length);
  const finished = st.res === 'ok' || st.res === 'reveal';
  const last = idx === set.length - 1;

  const instant = spec.helper != null; // 고르자마자 채점 (셈 빵집)
  const choose = (i: number) => { if (finished) return; if (instant) { if (st.res !== 'no') grade(i); } else setSt({ sel: i, res: null }); };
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
    setSt({ sel: null, res: null });
    setIdx(idx + 1);
  };
  const advanceRef = useRef(advance);
  advanceRef.current = advance;
  // right: move on by itself after a moment (the button still works sooner)
  // wrong: the "다시 골라 볼까?" banner goes away and the wrong pick is cleared
  useEffect(() => {
    if (st.res === 'ok' || (st.res === 'reveal' && instant)) { const t = setTimeout(() => advanceRef.current(), st.res === 'ok' ? AUTO_NEXT_MS : REVEAL_NEXT_MS); return () => clearTimeout(t); }
    if (st.res === 'no') {
      const t1 = setTimeout(() => setLeaving(true), RETRY_SHOW_MS);
      const t2 = setTimeout(() => { setLeaving(false); setSt((s) => (s.res === 'no' ? { sel: null, res: null } : s)); }, RETRY_SHOW_MS + RETRY_FADE_MS);
      return () => { clearTimeout(t1); clearTimeout(t2); setLeaving(false); };
    }
  }, [st.res, idx]);

  const check = () => {
    if (finished) { advance(); return; }
    if (st.sel == null || st.res === 'no') return;
    grade(st.sel);
  };
  const grade = (sel: number) => {
    const mark = (r: Result) => setResults((rs) => rs.map((x, i) => (i === idx ? r : x)));
    if (sel === spec.answer) { mark(tries.current === 0 ? 'first' : 'second'); setSt({ sel, res: 'ok' }); say('딩동댕! 맞았어!'); return; }
    tries.current += 1;
    if (tries.current >= 2) { mark('miss'); setSt({ sel, res: 'reveal' }); say(kit.revealSay(p)); }
    else { setSt({ sel, res: 'no' }); say('아깝다! 다시 골라 볼까?'); }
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
      <div className={'pintro' + (intro ? ' ' + intro : '')} style={{ position: 'relative', width: W, height: H, overflow: 'hidden', fontFamily: "'Gowun Dodum', sans-serif", color: '#2B3560' }}>
        <svg className={st.res === 'ok' ? 'cheer' : ''} width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', left: 0, top: 0 }} dangerouslySetInnerHTML={{ __html: frame }} />
        <svg className={st.res === 'ok' ? 'cheer' : leaving ? 'leaving' : ''} width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }} dangerouslySetInnerHTML={{ __html: answer }} />
        <a href="#" aria-label="그만하고 돌아가기" className="press gback" onClick={(e) => { e.preventDefault(); go(kit.back); }}
          style={{ position: 'absolute', left: bx, top: by, width: bs, height: bs, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 ${phone ? 3 : 5}px 0 #F0D7B4` }}>
          <svg width={bs * 0.4} height={bs * 0.4} viewBox="0 0 24 24" fill="none" stroke="#C7A27A" strokeWidth="3.4" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </a>
        {SOUND && <div role="button" tabIndex={0} aria-label="문제 다시 듣기" className="press" onClick={() => say(kit.say(p))}
          style={{ position: 'absolute', left: qx + (qh - sp) / 2 - 6, top: qy + (qh - sp) / 2 - 6, width: sp + 12, height: sp + 12 }} />}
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
      {intro && (
        <div className={'pstart ' + intro} aria-hidden="true">
          {intro === 'ready'
            ? <span key="ready" className="h" style={{ fontSize: phone ? 80 : 150, color: '#FFC845' }}>준비</span>
            : <span key="go" className="h" style={{ fontSize: phone ? 96 : 180, color: spec.color === '#E8573A' ? '#E8573A' : '#8E7CF0' }}>시작!</span>}
        </div>
      )}
    </div>
  );
}

/** "#/ProblemOp?u=3&l=0" picks a unit and level directly (for testing) */
export function hashPick(fallback: { unit: number; level: number }) {
  const q = new URLSearchParams(location.hash.split('?')[1] || '');
  return q.has('u') ? { unit: Number(q.get('u')), level: Number(q.get('l') ?? 0) } : fallback;
}
