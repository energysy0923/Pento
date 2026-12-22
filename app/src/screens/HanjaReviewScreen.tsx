// 다음 날 처음 들어오면: "어제 만난 친구, 기억나?" — 어제 익힌 한자 1~3개의 이름(뜻·소리) 고르기.
import { useEffect, useMemo, useRef, useState } from 'react';
import type { ScreenProps } from '../dc/runtime';
import { session } from '../session';
import { setReviewDay } from '../store';
import { say } from '../speech';
import { draw } from '../hanja/base';
import { reviewScreen } from '../hanja/art';
import { dayLabel, reviewChars, reviewSet } from '../hanja/logic';
import { HanjaStage } from '../hanja/HanjaStage';

let bounced = 0; // 개발 모드에서 effect가 두 번 돌아도 한 번만 돌려보냄

export default function HanjaReviewScreen({ go = () => {}, phone }: ScreenProps) {
  const P = !phone;
  const q = new URLSearchParams(location.hash.split('?')[1] || '');
  const [rv] = useState(() => (q.has('c') ? { chars: q.get('c')!.split(''), day: '' } : reviewChars()));
  const [set] = useState(() => reviewSet(rv?.chars || []));
  const [idx, setIdx] = useState(0);
  const [wrong, setWrong] = useState(-1);
  const [right, setRight] = useState(-1);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const leave = () => { session.hjReviewed = true; go('HanjaPond'); };
  useEffect(() => { if (!set.length && Date.now() - bounced > 1500) { bounced = Date.now(); leave(); } }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const p = set[idx];
  const label = rv?.day ? dayLabel(rv.day) : '어제 만난 친구';
  const { svg, hits } = useMemo(() => draw(() => (p ? reviewScreen(P, p, idx, set.length, { wrong, right }, label) : '')), [P, idx, wrong, right]); // eslint-disable-line react-hooks/exhaustive-deps
  const choose = (i: number) => {
    if (right >= 0 || !p) return;
    if (i !== p.ans) { setWrong(-1); setTimeout(() => setWrong(i), 10); say('다시 골라 볼까?'); return; }
    setRight(i); setWrong(-1); say('딩동댕!');
    timers.current.push(window.setTimeout(() => {
      if (idx >= set.length - 1) { setReviewDay().then(leave); return; }
      setIdx(idx + 1); setRight(-1);
    }, 1600));
  };
  if (!p) return null;
  const on: Record<string, () => void> = { close: leave };
  p.opts.forEach((_, i) => { on['c' + i] = () => choose(i); });
  return <HanjaStage P={P} name="HanjaReview" svg={svg} hits={hits} on={on} fadeKey={idx} data={{ idx, n: set.length, ch: p.ch, right, wrong, ans: p.ans }} />;
}
