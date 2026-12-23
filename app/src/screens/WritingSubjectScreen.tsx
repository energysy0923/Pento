// 글씨 공방 입구: 왼쪽 공책에서 레벨 고르기, 오른쪽 펜토·레벨 설명·만난 숫자 친구·시작 단추, 위에 숫자 친구 도감.
import { useEffect, useMemo, useRef, useState } from 'react';
import type { ScreenProps } from '../dc/runtime';
import { isCleared, lastPlayed, metFriends } from '../store';
import { session } from '../session';
import { numPreload, numSay, numWriteLevel, numWriteLevelPaths } from '../voice/num';
import { preloadPaths, voiceBusy } from '../sfx';
import { closeAt, START_TXT, subjectArt, subjectHits, WH, LV } from '../writing/art';
import '../writing/writing.css';

const SAY: string[][] = [['오늘은 어떤 숫자를', '써 볼까?'], ['화살표만 보고', '써 볼 수 있지?'], ['이번엔 혼자서!', '잠깐 보고 써 봐'], ['빵을 세어 보고', '숫자로 써 볼까?'], ['수 기차가 왔어!', '빈칸을 채워 줘']];

const ASK = '왼쪽에서 레벨을 골라 볼까?';

export default function WritingSubjectScreen({ go = () => {}, phone }: ScreenProps) {
  const P = !phone;
  const [W, H] = WH(P);
  const cleared = [0, 1, 2, 3, 4].map((l) => isCleared('write', 0, l));
  const firstOpen = () => { const i = cleared.findIndex((c) => !c); return i < 0 ? 0 : i; };
  const [sel, setSel] = useState(() => {
    const q = new URLSearchParams(location.hash.split('?')[1] || '');
    if (q.has('l')) return Number(q.get('l'));
    if (session.write) return session.write.level;
    return lastPlayed('write') ? firstOpen() : 0;
  });
  const [touched, setTouched] = useState(false); // 레벨을 한 번이라도 눌러 봤는지: 그 전에는 카드가 들썩이고 펜토가 고르라고 알려 줌
  // 시작: 바로 넘어가지 않고 단추 위에 '야호! 멋지게 써 보자!' + 펜토 폴짝, 스르르 문제로 (빵집 '맛있게 구워져라!'와 같은 길이)
  const frozen = /[?&]go=1/.test(location.hash); // 시안용: 그 순간에 멈춤
  const [going, setGoing] = useState(frozen);
  const met = Object.keys(metFriends()).map(Number);
  const svg = useMemo(() => subjectArt(P, sel, cleared, met, touched ? SAY[sel] : ['왼쪽에서 레벨을', '골라 볼까?'], !touched, going), [P, sel, touched, going, cleared.join(), met.join()]); // eslint-disable-line react-hooks/exhaustive-deps
  const hit = subjectHits(P);
  const [cx, cy, cr] = closeAt(P);
  const nav = useRef<number | undefined>(undefined);
  const picked = useRef(false);
  useEffect(() => {
    numPreload([ASK, START_TXT]); preloadPaths([0, 1, 2, 3, 4].flatMap(numWriteLevelPaths));
    // 들어오면 '왼쪽에서 레벨을 골라 볼까?' (마을에서 '쓰기 공방으로 가자!'가 아직 나오는 중이면 끝난 뒤에, 그새 골랐으면 안 함)
    let tries = 0, t = 0;
    const ask = () => { if (picked.current || frozen) return; if (voiceBusy() && tries++ < 25) { t = window.setTimeout(ask, 200); return; } numSay(ASK); };
    t = window.setTimeout(ask, 900);
    return () => { clearTimeout(t); clearTimeout(nav.current); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const start = () => {
    if (going) return;
    picked.current = true;
    session.write = { unit: 0, level: sel };
    setGoing(true);
    numSay(START_TXT);
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    nav.current = window.setTimeout(() => go('WritingProblem'), reduce ? 300 : 2900);
  };
  const box = (b: number[]) => ({ left: b[0], top: b[1], width: b[2], height: b[3] });
  return (
    <div className={'dc-root wr ' + (P ? 'dc-WritingSubject' : 'dc-PhoneWritingSubject')} style={{ width: W, height: H }}>
      <div className="wfade" style={{ position: 'relative', width: W, height: H, overflow: 'hidden' }}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', left: 0, top: 0 }} dangerouslySetInnerHTML={{ __html: svg }} />
        {hit.cards.map((b, i) => (
          <div key={i} role="button" aria-label={`레벨 ${i + 1} ${LV[i].name}`} data-level={i} className="whit" aria-pressed={i === sel} onClick={() => { picked.current = true; setSel(i); setTouched(true); numWriteLevel(i); }} style={box(b)} />
        ))}
        <div role="button" aria-label="숫자 친구 도감" data-book="1" className="whit" onClick={() => go('WritingBook')} style={box(hit.book)} />
        <div role="button" aria-label={`레벨 ${sel + 1} 시작`} data-start="1" className="whit" onClick={start} style={box(hit.go)} />
        <div role="button" aria-label="숫자 마을로" data-back="1" className="whit" onClick={() => go('Village')} style={{ left: cx - cr - 6, top: cy - cr - 6, width: cr * 2 + 12, height: cr * 2 + 12 }} />
        {going && <div data-going="1" style={{ position: 'absolute', inset: 0 }}>{!frozen && <div className="wgofade" style={{ position: 'absolute', inset: 0, background: '#E3F4EF' }} />}</div>}
      </div>
    </div>
  );
}
