// 글씨 공방 레벨 통과: 이번에 쓴 숫자 친구들이 차례로 퐁 튀어나와 인사. 새로 만난 친구에는 "새 친구".
import { useEffect, useMemo } from 'react';
import type { ScreenProps } from '../dc/runtime';
import { gbtn } from './gbtn';
import { session } from '../session';
import { clearArt, clearBtns, LV, WH } from '../writing/art';
import '../writing/writing.css';
import { KO_COUNT, numPreload, numSeq } from '../voice/num';

export default function WritingClearScreen({ go = () => {}, phone }: ScreenProps) {
  const P = !phone;
  const [W, H] = WH(P);
  const c = session.clear?.kind === 'write' ? session.clear : null;
  const q = new URLSearchParams(location.hash.split('?')[1] || '');
  const level = c ? c.level : Number(q.get('l') ?? 0);
  const digits = session.wrDigits.length ? session.wrDigits : level === 4 ? [1, 2] : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  const fresh = c ? session.wrFresh : q.has('l') ? [] : [2, 4, 7];
  const shiny = !!c?.shiny;
  const say = c?.newShiny ? '반짝반짝, 멋져!' : fresh.length ? `새 친구를 ${fresh.length}명 만났어!` : c && !c.firstClear ? '또 해냈다!' : '숫자 친구들이 반가워해!';
  const svg = useMemo(() => clearArt(P, { title: `${LV[level].title} 레벨 ${level + 1} 통과!`, digits, fresh, say, shiny }), [P]); // eslint-disable-line react-hooks/exhaustive-deps
  // 녹음 목소리: 친구 '레벨 통과!' → '숫자 친구들이 반가워해!' 등 (새 친구는 해설 '새 친구를 세 명 만났어!')
  useEffect(() => {
    const lines = ['레벨 통과!', !c?.newShiny && fresh.length ? `새 친구를 ${KO_COUNT[fresh.length]} 명 만났어!` : say];
    numPreload(lines);
    const t = setTimeout(() => numSeq(lines), 600);
    return () => clearTimeout(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const B = clearBtns(P);
  const last = level === 4;
  const leave = () => { session.clear = null; session.write = { unit: 0, level: last ? level : level + 1 }; go('WritingSubject'); };
  const button = (b: number[], bg: string, label: string, onClick: () => void, cls = '') => (
    <a href="#" className={'h press ' + cls} onClick={(e) => { e.preventDefault(); onClick(); }}
      style={{ position: 'absolute', left: b[0], top: b[1], width: b[2], height: b[3], boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', ...gbtn(bg, b[3]), textDecoration: 'none', fontSize: b[4] }}>{label}</a>
  );
  return (
    <div className={'dc-root wr ' + (P ? 'dc-WritingClear' : 'dc-PhoneWritingClear')} style={{ width: W, height: H }}>
      <div className="wfade" style={{ position: 'relative', width: W, height: H, overflow: 'hidden' }}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', left: 0, top: 0 }} dangerouslySetInnerHTML={{ __html: svg }} />
        {button(B.b1, '#FFFFFF', last ? '다시 하기' : '다음 레벨', () => {
          session.write = { unit: 0, level: last ? level : level + 1 }; session.clear = null; go('WritingProblem');
        })}
        {button(B.b2, '#8E7CF0', '글씨 공방으로', leave, 'go')}
        {button(B.b0, '#FFFFFF', '숫자 친구 도감 보기', () => { session.clear = null; session.write = { unit: 0, level: last ? level : level + 1 }; go('WritingBook'); })}
      </div>
    </div>
  );
}
