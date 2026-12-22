// 한자 하나를 다 익힘: 도장이 내려와 "쾅!" 찍히고 도장첩에 들어감.
import { useEffect, useMemo } from 'react';
import type { ScreenProps } from '../dc/runtime';
import { session } from '../session';
import { say } from '../speech';
import { draw } from '../hanja/base';
import { stampClear } from '../hanja/art';
import { HANJA } from '../hanja/data';
import { learned } from '../hanja/logic';
import { HanjaStage } from '../hanja/HanjaStage';

export default function HanjaStampScreen({ go = () => {}, phone }: ScreenProps) {
  const P = !phone;
  const q = new URLSearchParams(location.hash.split('?')[1] || '');
  const c = q.get('c') || session.hjChar || '日';
  const ch = HANJA[c] ? c : '日';
  const fresh = q.has('c') ? q.get('f') !== '0' : session.hjFresh;
  const count = Math.max(1, Object.keys(learned()).length);
  const { svg, hits } = useMemo(() => draw(() => stampClear(P, ch, fresh, count)), [P]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const t = setTimeout(() => say('쾅!'), 650); return () => clearTimeout(t); }, []);
  return <HanjaStage P={P} name="HanjaStamp" svg={svg} hits={hits} data={{ ch, fresh: fresh ? 1 : 0 }}
    on={{ book: () => go('HanjaStampBook'), go: () => go('HanjaPond') }} />;
}
