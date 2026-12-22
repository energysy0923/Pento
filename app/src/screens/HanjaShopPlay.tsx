// 만두 가게 놀이: 낱말 만두(배운 한자가 숨은 낱말 고르기) / 합체 만두(두 한자를 합치면?). 다 빚으면 찜기 가득.
// 틀리면 그 보기만 흔들고 다시 고르게 함 (답을 알려 주지 않음).
import { useEffect, useMemo, useRef, useState } from 'react';
import type { ScreenProps } from '../dc/runtime';
import { shopMade } from '../store';
import { say } from '../speech';
import { draw } from '../hanja/base';
import { mergeScreen, shopDone, wordScreen } from '../hanja/art';
import { mergeSet, wordSet } from '../hanja/logic';
import { HanjaStage } from '../hanja/HanjaStage';

// 다시 그리기(개발 모드 StrictMode)로 effect가 두 번 돌아도 한 번만 돌려보냄: 같은 화면으로 또 go하면 App이 화면을 새로 그려서 끝없이 반복됨
let bounced = 0;
export function ShopPlay({ go, phone, kind }: ScreenProps & { kind: 'word' | 'merge' }) {
  const P = !phone;
  const make = () => (kind === 'word' ? wordSet() : mergeSet());
  const [set, setSet] = useState(make);
  const [idx, setIdx] = useState(0);
  const [wrong, setWrong] = useState(-1);
  const [right, setRight] = useState(-1);
  const [over, setOver] = useState(false);
  const [round, setRound] = useState(0);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  useEffect(() => { if (!set.length && Date.now() - bounced > 1500) { bounced = Date.now(); go?.('HanjaShop'); } }, [set.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const p = set[idx];
  const made = set.slice(0, over ? set.length : idx).map((x) => ('m' in x ? x.m.r : x.ch));
  const { svg, hits } = useMemo(() => draw(() => {
    if (!p) return '';
    if (over) return shopDone(P, kind, made);
    const st = { wrong, right };
    return 'm' in p ? mergeScreen(P, p, idx, set.length, st) : wordScreen(P, p, idx, set.length, st);
  }), [P, p, idx, wrong, right, over]); // eslint-disable-line react-hooks/exhaustive-deps
  const choose = (i: number) => {
    if (right >= 0 || !p) return;
    if (i === p.ans) {
      setRight(i); setWrong(-1); say('딩동댕!');
      timers.current.push(window.setTimeout(() => {
        if (idx >= set.length - 1) { setOver(true); shopMade(); return; }
        setIdx(idx + 1); setRight(-1); setWrong(-1);
      }, 1700));
      return;
    }
    setWrong(-1); setTimeout(() => setWrong(i), 10); say('다시 골라 볼까?');
  };
  const on: Record<string, (() => void) | undefined> = { close: () => go?.('HanjaShop') };
  if (over) { on.again = () => { setSet(make()); setIdx(0); setOver(false); setRight(-1); setWrong(-1); setRound((r) => r + 1); }; on.go = () => go?.('HanjaShop'); }
  else [0, 1, 2, 3].forEach((i) => { on['c' + i] = () => choose(i); });
  if (!p) return null;
  return <HanjaStage P={P} name={kind === 'word' ? 'HanjaWord' : 'HanjaMerge'} svg={svg} hits={hits} on={on} fadeKey={`${round}-${idx}-${over}`}
    data={{ idx, n: set.length, over: over ? 1 : 0, right, wrong, ans: p.ans }} />;
}
