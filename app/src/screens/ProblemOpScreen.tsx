// 셈 빵집 문제 화면: 10 generated problems, choose an answer, check, next.
import { useEffect, useMemo, useRef, useState } from 'react';
import type { ScreenProps } from '../dc/runtime';
import { makeSet, sayText, type OpProblem } from '../problems/op';
import { answerGeo, drawAnswer, drawFrame, geo, type AnsState, type Dev, type Result } from '../problems/opArt';
import { session } from '../session';
import { say } from '../speech';
import padCss from './gen/ProblemOp.css?inline';
import phoneCss from './gen/PhoneProblemOp.css?inline';

const INK = '#1F2A44';

export default function ProblemOpScreen({ go = () => {}, phone }: ScreenProps) {
  const dev: Dev = phone ? 'phone' : 'pad';
  const P = geo(dev);
  const q = new URLSearchParams(location.hash.split('?')[1] || ''); // testing: #/ProblemOp?u=3&l=0
  const pick = session.op || { unit: Number(q.get('u') ?? 3), level: Number(q.get('l') ?? 0) };
  const [set] = useState<OpProblem[]>(() => makeSet(pick.unit, pick.level));
  const [idx, setIdx] = useState(0);
  const [results, setResults] = useState<Result[]>(() => set.map(() => null));
  const [st, setSt] = useState<AnsState>({ sel: null, res: null });
  const tries = useRef(0);
  const p = set[idx];

  useEffect(() => {
    const t = setTimeout(() => say(sayText(p.q)), 450);
    return () => clearTimeout(t);
  }, [p]);
  useEffect(() => () => speechSynthesis?.cancel(), []);

  const frame = useMemo(() => drawFrame(dev, p, idx, set.length, results), [dev, p, idx, set.length, results]);
  const answer = useMemo(() => drawAnswer(dev, p, st), [dev, p, st]);
  const A = answerGeo(dev, p);
  const finished = st.res === 'ok' || st.res === 'reveal';
  const last = idx === set.length - 1;

  const choose = (i: number) => {
    if (finished) return;
    setSt({ sel: i, res: null });
  };
  const check = () => {
    if (finished) {
      if (last) { go('Subject'); return; }
      tries.current = 0;
      setSt({ sel: null, res: null });
      setIdx(idx + 1);
      return;
    }
    if (st.sel == null || st.res === 'no') return;
    const right = p.choices[st.sel] === p.answer;
    const mark = (r: Result) => setResults((rs) => rs.map((x, i) => (i === idx ? r : x)));
    if (right) { mark(tries.current === 0 ? 'first' : 'second'); setSt({ ...st, res: 'ok' }); say('딩동댕! 맞았어!'); return; }
    tries.current += 1;
    if (tries.current >= 2) { mark('miss'); setSt({ ...st, res: 'reveal' }); say(`정답은 ${p.answer}이야. 다음에 또 해 보자!`); }
    else { setSt({ ...st, res: 'no' }); say('아깝다! 다시 골라 볼까?'); }
  };

  const canCheck = finished || (st.sel != null && st.res !== 'no');
  const label = finished ? (last ? '다 했어요!' : '다음 문제') : '정답 확인';
  const d = A.done;
  const [qx, qy, , qh] = P.q, sp = qh * 0.74;
  const [bx, by, bs] = P.back;
  const scope = phone ? 'dc-PhoneProblemOp' : 'dc-ProblemOp';

  return (
    <div className={'dc-root ' + scope} style={{ width: P.W, height: P.H }}>
      <style>{phone ? phoneCss : padCss}</style>
      <div style={{ position: 'relative', width: P.W, height: P.H, overflow: 'hidden', fontFamily: "'Gowun Dodum', sans-serif", color: INK }}>
        <svg className={st.res === 'ok' ? 'cheer' : ''} width={P.W} height={P.H} viewBox={`0 0 ${P.W} ${P.H}`} style={{ position: 'absolute', left: 0, top: 0 }} dangerouslySetInnerHTML={{ __html: frame }} />
        <svg className={st.res === 'ok' ? 'cheer' : ''} width={P.W} height={P.H} viewBox={`0 0 ${P.W} ${P.H}`} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }} dangerouslySetInnerHTML={{ __html: answer }} />
        <a href="#" aria-label="그만하고 돌아가기" className="press" onClick={(e) => { e.preventDefault(); go('Subject'); }}
          style={{ position: 'absolute', left: bx, top: by, width: bs, height: bs, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#FFFFFF', border: `3px solid ${INK}`, borderRadius: bs * 0.32, boxShadow: `0 4px 0 ${INK}` }}>
          <svg width={bs * 0.42} height={bs * 0.42} viewBox="0 0 24 24" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </a>
        <div role="button" tabIndex={0} aria-label="문제 다시 듣기" className="press" onClick={() => say(sayText(p.q))}
          style={{ position: 'absolute', left: qx + (qh - sp) / 2 - 6, top: qy + (qh - sp) / 2 - 6, width: sp + 12, height: sp + 12 }} />
        {A.tiles.map((t, i) => (
          <div key={i} role="button" tabIndex={0} aria-label={String(p.choices[i])} className="press" onClick={() => choose(i)}
            style={{ position: 'absolute', left: t.x, top: t.y, width: t.s, height: t.s }} />
        ))}
        <div role="button" tabIndex={0} onClick={check} className="h press go"
          style={{ position: 'absolute', left: d.x, top: d.y, width: d.w, height: d.h, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: d.fs * 0.3,
            background: finished ? '#3DBE6B' : '#E8573A', color: '#FFFFFF', border: `3px solid ${INK}`, borderRadius: d.h * 0.32, boxShadow: `0 ${d.h * 0.08}px 0 ${INK}`, fontSize: d.fs,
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
