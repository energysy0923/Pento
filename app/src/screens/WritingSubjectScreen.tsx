// 글씨 공방 입구: 왼쪽 공책에서 레벨 고르기, 오른쪽 펜토·레벨 설명·만난 숫자 친구·시작 단추, 위에 숫자 친구 도감.
import { useMemo, useState } from 'react';
import type { ScreenProps } from '../dc/runtime';
import { isCleared, lastPlayed, metFriends } from '../store';
import { session } from '../session';
import { closeAt, subjectArt, subjectHits, WH, LV } from '../writing/art';
import '../writing/writing.css';

const SAY: string[][] = [['오늘은 어떤 숫자를', '써 볼까?'], ['화살표만 보고', '써 볼 수 있지?'], ['이번엔 혼자서!', '잠깐 보고 써 봐'], ['빵을 세어 보고', '숫자로 써 볼까?'], ['수 기차가 왔어!', '빈칸을 채워 줘']];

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
  const met = Object.keys(metFriends()).map(Number);
  const svg = useMemo(() => subjectArt(P, sel, cleared, met, touched ? SAY[sel] : ['왼쪽에서 레벨을', '골라 볼까?'], !touched), [P, sel, touched, cleared.join(), met.join()]); // eslint-disable-line react-hooks/exhaustive-deps
  const hit = subjectHits(P);
  const [cx, cy, cr] = closeAt(P);
  const start = () => { session.write = { unit: 0, level: sel }; go('WritingProblem'); };
  const box = (b: number[]) => ({ left: b[0], top: b[1], width: b[2], height: b[3] });
  return (
    <div className={'dc-root wr ' + (P ? 'dc-WritingSubject' : 'dc-PhoneWritingSubject')} style={{ width: W, height: H }}>
      <div className="wfade" style={{ position: 'relative', width: W, height: H, overflow: 'hidden' }}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', left: 0, top: 0 }} dangerouslySetInnerHTML={{ __html: svg }} />
        {hit.cards.map((b, i) => (
          <div key={i} role="button" aria-label={`레벨 ${i + 1} ${LV[i].name}`} data-level={i} className="whit" aria-pressed={i === sel} onClick={() => { setSel(i); setTouched(true); }} style={box(b)} />
        ))}
        <div role="button" aria-label="숫자 친구 도감" data-book="1" className="whit" onClick={() => go('WritingBook')} style={box(hit.book)} />
        <div role="button" aria-label={`레벨 ${sel + 1} 시작`} data-start="1" className="whit" onClick={start} style={box(hit.go)} />
        <div role="button" aria-label="숫자 마을로" data-back="1" className="whit" onClick={() => go('Village')} style={{ left: cx - cr - 6, top: cy - cr - 6, width: cr * 2 + 12, height: cr * 2 + 12 }} />
      </div>
    </div>
  );
}
