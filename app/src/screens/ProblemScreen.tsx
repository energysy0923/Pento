// A set of 10 problems: choose an answer, check (try again once, then the answer is shown), next.
// Used by both 셈 빵집 (ProblemOpScreen) and 퍼즐 탑 (ProblemThinkScreen).
import { useEffect, useMemo, useRef, useState } from 'react';
import type { ScreenProps } from '../dc/runtime';
import { answerGeo, drawAnswer, INK, type AnswerSpec, type AnsState, type Dev, type Result } from '../problems/kit';
import { say } from '../speech';

export type ProblemKit<P> = {
  scope: string;                       // dc-ProblemOp / dc-ProblemThink (its CSS)
  css: { pad: string; phone: string };
  back: string;                        // route of the subject screen
  make: () => P[];
  frame: (dev: Dev, p: P, idx: number, total: number, results: Result[]) => string;
  answer: (p: P) => AnswerSpec;
  say: (p: P) => string;               // the question read aloud
  names: (p: P) => string[];           // each choice in words (for screen readers and tests)
  revealSay: (p: P) => string;
  W: (dev: Dev) => [number, number];
  qRect: (dev: Dev) => number[];       // question card: speaker button lives at its left
  backRect: (dev: Dev) => number[];
};

export function ProblemScreen<P>({ go = () => {}, phone, kit }: ScreenProps & { kit: ProblemKit<P> }) {
  const dev: Dev = phone ? 'phone' : 'pad';
  const [W, H] = kit.W(dev);
  const [set] = useState<P[]>(kit.make);
  const [idx, setIdx] = useState(0);
  const [results, setResults] = useState<Result[]>(() => set.map(() => null));
  const [st, setSt] = useState<AnsState>({ sel: null, res: null });
  const tries = useRef(0);
  const p = set[idx];
  const spec = useMemo(() => kit.answer(p), [kit, p]);
  const names = useMemo(() => kit.names(p), [kit, p]);

  useEffect(() => {
    const t = setTimeout(() => say(kit.say(p)), 450);
    return () => clearTimeout(t);
  }, [kit, p]);
  useEffect(() => () => speechSynthesis?.cancel(), []);

  const frame = useMemo(() => kit.frame(dev, p, idx, set.length, results), [kit, dev, p, idx, set.length, results]);
  const answer = useMemo(() => drawAnswer(dev, spec, st), [dev, spec, st]);
  const A = answerGeo(dev, spec.choices.length);
  const finished = st.res === 'ok' || st.res === 'reveal';
  const last = idx === set.length - 1;

  const choose = (i: number) => { if (!finished) setSt({ sel: i, res: null }); };
  const check = () => {
    if (finished) {
      if (last) { go(kit.back); return; }
      tries.current = 0;
      setSt({ sel: null, res: null });
      setIdx(idx + 1);
      return;
    }
    if (st.sel == null || st.res === 'no') return;
    const mark = (r: Result) => setResults((rs) => rs.map((x, i) => (i === idx ? r : x)));
    if (st.sel === spec.answer) { mark(tries.current === 0 ? 'first' : 'second'); setSt({ ...st, res: 'ok' }); say('딩동댕! 맞았어!'); return; }
    tries.current += 1;
    if (tries.current >= 2) { mark('miss'); setSt({ ...st, res: 'reveal' }); say(kit.revealSay(p)); }
    else { setSt({ ...st, res: 'no' }); say('아깝다! 다시 골라 볼까?'); }
  };

  const canCheck = finished || (st.sel != null && st.res !== 'no');
  const label = finished ? (last ? '다 했어요!' : '다음 문제') : '정답 확인';
  const d = A.done;
  const [qx, qy, , qh] = kit.qRect(dev), sp = qh * 0.74;
  const [bx, by, bs] = kit.backRect(dev);
  const scope = kit.scope.replace('dc-', 'dc-' + (phone ? 'Phone' : ''));

  return (
    <div className={'dc-root ' + scope} style={{ width: W, height: H }} data-answer={spec.answer}>
      <style>{phone ? kit.css.phone : kit.css.pad}</style>
      <div style={{ position: 'relative', width: W, height: H, overflow: 'hidden', fontFamily: "'Gowun Dodum', sans-serif", color: INK }}>
        <svg className={st.res === 'ok' ? 'cheer' : ''} width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', left: 0, top: 0 }} dangerouslySetInnerHTML={{ __html: frame }} />
        <svg className={st.res === 'ok' ? 'cheer' : ''} width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }} dangerouslySetInnerHTML={{ __html: answer }} />
        <a href="#" aria-label="그만하고 돌아가기" className="press" onClick={(e) => { e.preventDefault(); go(kit.back); }}
          style={{ position: 'absolute', left: bx, top: by, width: bs, height: bs, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#FFFFFF', border: `3px solid ${INK}`, borderRadius: bs * 0.32, boxShadow: `0 4px 0 ${INK}` }}>
          <svg width={bs * 0.42} height={bs * 0.42} viewBox="0 0 24 24" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </a>
        <div role="button" tabIndex={0} aria-label="문제 다시 듣기" className="press" onClick={() => say(kit.say(p))}
          style={{ position: 'absolute', left: qx + (qh - sp) / 2 - 6, top: qy + (qh - sp) / 2 - 6, width: sp + 12, height: sp + 12 }} />
        {A.tiles.map((t, i) => (
          <div key={i} role="button" tabIndex={0} aria-label={names[i]} data-choice={i} className="press" onClick={() => choose(i)}
            style={{ position: 'absolute', left: t.x, top: t.y, width: t.s, height: t.s }} />
        ))}
        <div role="button" tabIndex={0} onClick={check} className="h press go"
          style={{ position: 'absolute', left: d.x, top: d.y, width: d.w, height: d.h, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: d.fs * 0.3,
            background: finished ? '#3DBE6B' : spec.color === '#E8573A' ? '#E8573A' : '#34B67A', color: '#FFFFFF', border: `3px solid ${INK}`, borderRadius: d.h * 0.32, boxShadow: `0 ${d.h * 0.08}px 0 ${INK}`, fontSize: d.fs,
            ...(canCheck ? {} : { opacity: 0.5, pointerEvents: 'none' }) }}>
          <svg width={d.fs * 0.85} height={d.fs * 0.85} viewBox="0 0 24 24" aria-hidden="true">
            {finished ? <path d="M8 5l8 7-8 7" fill="none" stroke="#FFFFFF" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
              : <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#FFFFFF" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />}
          </svg>
          <span>{label}</span>
        </div>
      </div>
    </div>
  );
}

/** "#/ProblemOp?u=3&l=0" picks a unit and level directly (for testing) */
export function hashPick(fallback: { unit: number; level: number }) {
  const q = new URLSearchParams(location.hash.split('?')[1] || '');
  return q.has('u') ? { unit: Number(q.get('u')), level: Number(q.get('l') ?? 0) } : fallback;
}
