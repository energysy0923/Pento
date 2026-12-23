// 퍼즐 도감: 퍼즐 탑에서 모은 조각을 큰 그림으로 다시 보는 곳. 조각을 누르면 어디서 만나는지 알려 준다.
import { useMemo, useState } from 'react';
import type { ScreenProps } from '../dc/runtime';
import { type Dev } from '../problems/kit';
import { gbtn } from './gbtn';
import '../problems/gloss.css';
import { THINK_READY, THINK_UNITS } from '../problems/think';
import { COLS, drawPuzzleBook, puzzleBookGeo, ROWS } from '../rewards/puzzleArt';
import { pieceCount, pieceOwned, pieceShiny } from '../rewards/puzzleProgress';
import { session } from '../session';
import { progress } from '../store';
// 진열장(빵 도감) 화면의 스타일을 이름만 바꿔 같이 씀
import shelfPad from './gen/BreadShelf.css?inline';
import shelfPhone from './gen/PhoneBreadShelf.css?inline';

type Sel = { row: number; col: number } | null;
/** 처음에 고를 조각: 방금 통과한 조각, 없으면 가장 최근에 모은 조각 */
function firstSel(): Sel {
  if (session.puzzleSel) return session.puzzleSel;
  let best: { at: number; row: number; col: number } | null = null;
  for (const [k, rec] of Object.entries(progress().levels)) {
    const [kind, u, l] = k.split(':');
    if (kind === 'think' && pieceOwned(+u, +l) && (!best || rec.at > best.at)) best = { at: rec.at, row: +u, col: +l };
  }
  return best && { row: best.row, col: best.col };
}

export default function PuzzleBookScreen({ go = () => {}, phone }: ScreenProps) {
  const dev: Dev = phone ? 'phone' : 'pad', name = phone ? 'PhonePuzzleBook' : 'PuzzleBook';
  const L = puzzleBookGeo(dev);
  const [sel, setSel] = useState<Sel>(firstSel);
  const svg = useMemo(() => drawPuzzleBook(dev, { owned: pieceOwned, shiny: pieceShiny, count: pieceCount(), units: THINK_UNITS, sel }), [dev, sel]);
  const style = useMemo(() => (phone ? shelfPhone : shelfPad).replace(/(Phone)?BreadShelf/g, name), [phone, name]);
  const [ox, oy, s] = L.board, [bx, by, bs] = L.back;
  const done = () => { session.puzzleSel = null; session.clear = null; };
  const leave = () => { done(); go('SubjectThink'); };
  const play = () => { if (!sel) return; done(); session.think = { unit: sel.row, level: sel.col }; go('ProblemThink'); };
  const button = (b: number[], bg: string, label: string, onClick: () => void, cls = '') => (
    <a href="#" className={'h press ' + cls} onClick={(e) => { e.preventDefault(); onClick(); }}
      style={{ position: 'absolute', left: b[0], top: b[1], width: b[2], height: b[3], boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', ...gbtn(bg, b[3]), textDecoration: 'none', fontSize: b[4] }}>{label}</a>
  );
  return (
    <div className={'dc-root gprob dc-' + name} style={{ width: L.W, height: L.H }}>
      <style>{style}</style>
      <div style={{ position: 'relative', width: L.W, height: L.H, overflow: 'hidden', fontFamily: "'Gowun Dodum', sans-serif", color: '#2B3560' }}>
        <svg width={L.W} height={L.H} viewBox={`0 0 ${L.W} ${L.H}`} style={{ position: 'absolute', left: 0, top: 0 }} dangerouslySetInnerHTML={{ __html: svg }} />
        <a href="#" aria-label="그만하고 돌아가기" className="press" onClick={(e) => { e.preventDefault(); leave(); }}
          style={{ position: 'absolute', left: bx, top: by, width: bs, height: bs, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#FFFFFF', borderRadius: '50%', boxShadow: `0 ${bs > 50 ? 5 : 3}px 0 #D3C8F2` }}>
          <svg width={bs * 0.42} height={bs * 0.42} viewBox="0 0 24 24" fill="none" stroke="#8E7CF0" strokeWidth="3.4" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </a>
        {Array.from({ length: ROWS * COLS }, (_, i) => {
          const row = Math.floor(i / COLS), col = i % COLS;
          return <div key={i} role="button" tabIndex={0} data-pz={`${row}:${col}`} aria-label={`${THINK_UNITS[row]} 레벨 ${col + 1} 조각${pieceOwned(row, col) ? '' : ' (아직 못 모음)'}`}
            onClick={() => setSel({ row, col })} style={{ position: 'absolute', left: ox + col * s, top: oy + row * s, width: s, height: s, cursor: 'pointer' }} />;
        })}
        {sel && !pieceOwned(sel.row, sel.col) && THINK_READY.includes(sel.row) && button(L.lv, '#3FBF98', '이 레벨 하러 가기', play)}
        {button(L.go, '#8E7CF0', '퍼즐 탑으로', leave, 'go')}
      </div>
    </div>
  );
}
