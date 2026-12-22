// 내 한자 도장첩: 단원마다 한 쪽씩, 익힌 한자는 붉은 도장, 아직이면 점선 빈칸.
import { useMemo, useState } from 'react';
import type { ScreenProps } from '../dc/runtime';
import { session } from '../session';
import { draw } from '../hanja/base';
import { stampBook } from '../hanja/art';
import { UNITS } from '../hanja/data';
import { learned } from '../hanja/logic';
import { HanjaStage } from '../hanja/HanjaStage';

export default function HanjaStampBookScreen({ go = () => {}, phone }: ScreenProps) {
  const P = !phone;
  const q = new URLSearchParams(location.hash.split('?')[1] || '');
  const [tab, setTab] = useState(() => {
    if (q.has('u')) return Number(q.get('u'));
    const c = session.hjChar;
    const i = c ? UNITS.findIndex((u) => u.list.includes(c)) : -1;
    return i >= 0 ? i : session.hjUnit;
  });
  const L = learned();
  const { svg, hits } = useMemo(() => draw(() => stampBook(P, tab, L)), [P, tab]); // eslint-disable-line react-hooks/exhaustive-deps
  const on: Record<string, () => void> = { close: () => go('HanjaPond') };
  UNITS.forEach((_, i) => { on['t' + i] = () => setTab(i); });
  return <HanjaStage P={P} name="HanjaStampBook" svg={svg} hits={hits} on={on} data={{ tab, have: Object.keys(L).length }} />;
}
