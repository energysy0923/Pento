// 레벨 통과: 오븐에서 새 빵 친구가 나와요.
import { useEffect, useMemo } from 'react';
import type { ScreenProps } from '../dc/runtime';
import { type Dev } from '../problems/kit';
import { gbtn } from './gbtn';
import '../problems/gloss.css';
import { jo } from '../problems/op';
import { BREADS, BREAD_GRID } from '../rewards/breads';
import { clearGeo, drawBakeClear, type ClearInfo } from '../rewards/rewardArt';
import { session } from '../session';
import { say } from '../speech';
import { isCleared } from '../store';
import { hashPick } from './ProblemScreen';
import pad from './gen/BakeClear.css?inline';
import phone from './gen/PhoneBakeClear.css?inline';

export const OP_SHORT = ['수 세기', '순서', '가르기', '덧셈', '뺄셈', '곱셈'];

/** the next bread to find: later in this unit first, then other units */
function nextBread(u: number, l: number): { key: string; text: string } | null {
  const order = [u, ...[0, 1, 2, 3, 4, 5].filter((x) => x !== u)];
  for (const a of order) for (let b = 0; b < 5; b++) {
    if (a === u && b === l) continue;
    if (!isCleared('op', a, b)) return { key: BREAD_GRID[a][b], text: `${OP_SHORT[a]} 레벨 ${b + 1}${jo(b + 1, '을', '를')} 깨면 만나요` };
  }
  return null;
}

export function bakeInfo(): { u: number; l: number; info: ClearInfo } {
  const c = session.clear?.kind === 'op' ? session.clear : null;
  const p = c ? { unit: c.unit, level: c.level } : hashPick({ unit: 3, level: 0 });
  const u = p.unit, l = p.level, key = BREAD_GRID[u][l], nx = nextBread(u, l);
  const shiny = c ? c.shiny : false;
  return { u, l, info: {
    title: `${OP_SHORT[u]} 레벨 ${l + 1} 통과!`, newKey: key, shiny,
    say: c?.newShiny ? '반짝반짝 빵이다!' : c && !c.firstClear ? '또 맛있게 구웠다!' : '와! 새 빵 친구다!',
    nextKey: nx?.key || null, nextText: nx?.text || '30개 모두 모았어요. 최고야!',
  } };
}

export default function BakeClearScreen({ go = () => {}, phone: isPhone }: ScreenProps) {
  const dev: Dev = isPhone ? 'phone' : 'pad';
  const L = clearGeo(dev);
  const { u, l, info } = useMemo(bakeInfo, []);
  const svg = useMemo(() => drawBakeClear(dev, info), [dev, info]);
  useEffect(() => {
    const t = setTimeout(() => say(`${info.title} ${BREADS[info.newKey].name} 친구가 나왔어!`), 600);
    return () => { clearTimeout(t); speechSynthesis?.cancel(); };
  }, [info]);
  const last = l === 4;
  const button = (b: number[], bg: string, _fg: string, label: string, onClick: () => void, cls = '') => (
    <a href="#" className={'h press ' + cls} onClick={(e) => { e.preventDefault(); onClick(); }}
      style={{ position: 'absolute', left: b[0], top: b[1], width: b[2], height: b[3], boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', ...gbtn(bg, b[3]), textDecoration: 'none', fontSize: b[4] }}>{label}</a>
  );
  return (
    <div className={'dc-root gprob ' + (isPhone ? 'dc-PhoneBakeClear' : 'dc-BakeClear')} style={{ width: L.W, height: L.H }}>
      <style>{isPhone ? phone : pad}</style>
      <div style={{ position: 'relative', width: L.W, height: L.H, overflow: 'hidden', fontFamily: "'Gowun Dodum', sans-serif", color: '#2B3560' }}>
        <svg width={L.W} height={L.H} viewBox={`0 0 ${L.W} ${L.H}`} style={{ position: 'absolute', left: 0, top: 0 }} dangerouslySetInnerHTML={{ __html: svg }} />
        {button(L.b1, '#FFFFFF', '#2B3560', last ? '다른 빵 굽기' : '다음 레벨', () => {
          if (last) { go('Subject'); return; }
          session.op = { unit: u, level: l + 1 }; session.clear = null; go('ProblemOp');
        })}
        {button(L.b2, '#E8573A', '#FFFFFF', '진열장에 놓기', () => { session.shelfSel = info.newKey; go('BreadShelf'); }, 'go')}
      </div>
    </div>
  );
}
