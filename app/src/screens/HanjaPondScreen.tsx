// 한자 연못 입구: 연잎(단원) 고르기 + 이 단원 한자 고르기 → "한자 배우기 출발". 어제 배운 한자가 있으면 먼저 복습.
import { useEffect, useMemo, useState } from 'react';
import type { ScreenProps } from '../dc/runtime';
import { session } from '../session';
import { draw } from '../hanja/base';
import { josa, pondEntry } from '../hanja/art';
import { UNITS, hunEum } from '../hanja/data';
import { firstUnit, learned, limitReached, nextIn, reviewChars, todayNew } from '../hanja/logic';
import { HanjaStage } from '../hanja/HanjaStage';

let unitPicked = false;

export default function HanjaPondScreen({ go = () => {}, phone }: ScreenProps) {
  const P = !phone;
  const q = new URLSearchParams(location.hash.split('?')[1] || '');
  // 다음 날 처음 들어오면: "어제 만난 친구, 기억나?"
  const review = !session.hjReviewed && !q.has('u') ? reviewChars() : null;
  useEffect(() => { if (review) { session.hjReviewed = true; go('HanjaReview'); } }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const [unit, setUnit] = useState(() => (q.has('u') ? Number(q.get('u')) : unitPicked ? session.hjUnit : firstUnit()));
  const [say, setSay] = useState<string[] | null>(null);
  // 한자 칸을 누르면 고르기만: "한자 배우기 출발"을 눌러야 시작 (처음엔 다음 배울 한자가 골라져 있음)
  const [picked, setPicked] = useState<string | null>(null);
  const L = learned();
  const next = nextIn(unit), limit = limitReached();
  const base = limit ? ['오늘은 두 글자 다 배웠어!', '배운 한자는 또 해 봐도 돼'] : !next ? ['이 연잎은 다 배웠어!', '다른 연잎도 가 볼까?']
    : !Object.keys(L).length ? ['안녕! 한자 연못이야', `첫 친구는 ${next}! 만나 볼까?`] : [`오늘의 한자는 ${next}${josa(next)}야!`, todayNew() ? '하나 더 배워 볼까?' : '같이 만나 볼까?'];
  const canNew = !!next && !limit;
  const sel = picked && (L[picked] || (picked === next && canNew)) ? picked : canNew ? next : null;
  const { svg, hits } = useMemo(() => draw(() => pondEntry(P, { unit, learned: L, todayNew: todayNew(), limit, next, say: say || base, sel })), [P, unit, say, sel]); // eslint-disable-line react-hooks/exhaustive-deps
  const pickUnit = (i: number) => { unitPicked = true; session.hjUnit = i; setUnit(i); setSay(null); setPicked(null); };
  const pick = (ch: string) => {
    setPicked(ch);
    setSay(L[ch] ? [`${ch}(${hunEum(ch)}) 다시 만나 볼까?`, '출발을 눌러 봐!'] : [`오늘의 한자는 ${ch}${josa(ch)}야!`, '출발을 눌러 봐!']);
  };
  const open = (ch: string) => { session.hjUnit = unit; session.hjChar = ch; go('HanjaLesson'); };
  const on: Record<string, () => void> = {
    close: () => go('HanjaVillage'),
    book: () => { session.hjUnit = unit; go('HanjaStampBook'); },
    go: () => {
      if (sel) open(sel);
      else if (limit) setSay(['오늘은 여기까지!', '내일 또 새 친구를 만나자']);
      else setSay(['이 연잎은 다 배웠어!', '배운 한자를 눌러 봐']);
    },
  };
  UNITS.forEach((_, i) => { on['u' + i] = () => pickUnit(i); });
  UNITS[unit].list.forEach((ch, i) => {
    if (L[ch] || (ch === next && canNew)) on['k' + i] = () => pick(ch);
  });
  if (review) return null;
  return <HanjaStage P={P} name="HanjaPond" svg={svg} hits={hits} on={on} data={{ unit, next: next || '', sel: sel || '', limit: limit ? 1 : 0, learned: Object.keys(L).join('') }} />;
}
