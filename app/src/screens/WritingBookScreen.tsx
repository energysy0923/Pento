// 숫자 친구 도감: 0~9 친구, 만난 친구는 색으로, 아직 못 만난 친구는 회색 실루엣. 누르면 오른쪽에 크게.
import { useMemo, useState } from 'react';
import type { ScreenProps } from '../dc/runtime';
import { metFriends } from '../store';
import { bookArt, bookHits, closeAt, FR, WH } from '../writing/art';
import '../writing/writing.css';

export default function WritingBookScreen({ go = () => {}, phone }: ScreenProps) {
  const P = !phone;
  const [W, H] = WH(P);
  const met = metFriends();
  const [sel, setSel] = useState(() => {
    const q = new URLSearchParams(location.hash.split('?')[1] || '');
    if (q.has('d')) return Number(q.get('d'));
    const have = Object.keys(met).map(Number).sort((a, b) => met[b] - met[a]);
    return have.length ? have[0] : 0;
  });
  const svg = useMemo(() => bookArt(P, met, sel), [P, sel]); // eslint-disable-line react-hooks/exhaustive-deps
  const hit = bookHits(P);
  const [cx, cy, cr] = closeAt(P);
  const box = (b: number[]) => ({ left: b[0], top: b[1], width: b[2], height: b[3] });
  return (
    <div className={'dc-root wr ' + (P ? 'dc-WritingBook' : 'dc-PhoneWritingBook')} style={{ width: W, height: H }}>
      <div className="wfade" style={{ position: 'relative', width: W, height: H, overflow: 'hidden' }}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', left: 0, top: 0 }} dangerouslySetInnerHTML={{ __html: svg }} />
        {hit.cells.map((b, d) => (
          <div key={d} role="button" aria-label={met[d] != null ? `${d} ${FR[d].name}` : `${d} 아직 못 만난 친구`} data-friend={d} className="whit" onClick={() => setSel(d)} style={box(b)} />
        ))}
        <div role="button" aria-label="글씨 쓰러 가기" data-go="1" className="whit" onClick={() => go('WritingSubject')} style={box(hit.go)} />
        <div role="button" aria-label="닫기" className="whit" onClick={() => go('WritingSubject')} style={{ left: cx - cr - 6, top: cy - cr - 6, width: cr * 2 + 12, height: cr * 2 + 12 }} />
      </div>
    </div>
  );
}
