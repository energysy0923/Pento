// 빵 친구 진열장: 구운 빵 친구를 모아 보는 곳.
import { useMemo, useState } from 'react';
import type { ScreenProps } from '../dc/runtime';
import { type Dev } from '../problems/kit';
import { gbtn } from './gbtn';
import '../problems/gloss.css';
import { BREADS, BREAD_GRID } from '../rewards/breads';
import { drawShelf, shelfGeo, shelfSlots } from '../rewards/rewardArt';
import { session } from '../session';
import { say } from '../speech';
import { progress, isCleared, levelKey } from '../store';
import { OP_SHORT } from './BakeClearScreen';
import pad from './gen/BreadShelf.css?inline';
import phone from './gen/PhoneBreadShelf.css?inline';

const where = (key: string): [number, number] => { for (let u = 0; u < 6; u++) { const l = BREAD_GRID[u].indexOf(key); if (l >= 0) return [u, l]; } return [0, 0]; };

export default function BreadShelfScreen({ go = () => {}, phone: isPhone }: ScreenProps) {
  const dev: Dev = isPhone ? 'phone' : 'pad';
  const L = shelfGeo(dev);
  const owned = (u: number, l: number) => isCleared('op', u, l);
  const shiny = (u: number, l: number) => !!progress().levels[levelKey('op', u, l)]?.shiny;
  // the newest friend (just baked) or the most recently baked one
  const [newKey] = useState(() => (session.clear?.kind === 'op' && session.clear.firstClear ? BREAD_GRID[session.clear.unit][session.clear.level] : null));
  const [sel, setSel] = useState<string | null>(() => {
    if (session.shelfSel) return session.shelfSel;
    let best: [number, string] | null = null;
    for (const [k, rec] of Object.entries(progress().levels)) { const [kind, u, l] = k.split(':'); if (kind === 'op' && (!best || rec.at > best[0])) best = [rec.at, BREAD_GRID[+u][+l]]; }
    return best ? best[1] : null;
  });
  const [page, setPage] = useState<0 | 1>(() => (sel && where(sel)[0] >= 3 ? 1 : 0));
  const count = BREAD_GRID.flatMap((row, u) => row.filter((_, l) => owned(u, l))).length;
  const svg = useMemo(() => drawShelf(dev, { page, owned, shiny, newKey, sel, count, gotText: (k) => { const [u, l] = where(k); return `${OP_SHORT[u]} 레벨 ${l + 1}에서 구웠어요`; } }),
    [dev, page, newKey, sel, count]); // eslint-disable-line react-hooks/exhaustive-deps
  const S = shelfSlots(dev, page);
  const [tx, ty, tw, th] = L.tabs, half = tw / 2 - 4;
  const [bx, by, bs] = L.back, g = L.go;
  const leave = () => { session.shelfSel = null; session.clear = null; go('Subject'); };
  return (
    <div className={'dc-root gprob ' + (isPhone ? 'dc-PhoneBreadShelf' : 'dc-BreadShelf')} style={{ width: L.W, height: L.H }}>
      <style>{isPhone ? phone : pad}</style>
      <div style={{ position: 'relative', width: L.W, height: L.H, overflow: 'hidden', fontFamily: "'Gowun Dodum', sans-serif", color: '#2B3560' }}>
        <svg width={L.W} height={L.H} viewBox={`0 0 ${L.W} ${L.H}`} style={{ position: 'absolute', left: 0, top: 0 }} dangerouslySetInnerHTML={{ __html: svg }} />
        <a href="#" aria-label="그만하고 돌아가기" className="press" onClick={(e) => { e.preventDefault(); leave(); }}
          style={{ position: 'absolute', left: bx, top: by, width: bs, height: bs, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#FFFFFF', borderRadius: '50%', boxShadow: `0 ${bs > 50 ? 5 : 3}px 0 #F0D7B4` }}>
          <svg width={bs * 0.42} height={bs * 0.42} viewBox="0 0 24 24" fill="none" stroke="#C7A27A" strokeWidth="3.4" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </a>
        {[0, 1].map((i) => (
          <div key={i} role="button" tabIndex={0} aria-label={i ? '덧셈 뺄셈 곱셈 칸' : '수 세기 순서 가르기 칸'} className="press" onClick={() => setPage(i as 0 | 1)}
            style={{ position: 'absolute', left: tx + i * (half + 8), top: ty - 6, width: half, height: th + 12 }} />
        ))}
        {S.out.filter((s) => owned(s.u, s.l)).map((s) => {
          const key = BREAD_GRID[s.u][s.l];
          return <div key={key} role="button" tabIndex={0} aria-label={BREADS[key].name} className="press" onClick={() => { setSel(key); say(BREADS[key].name); }}
            style={{ position: 'absolute', left: s.x, top: s.y, width: s.w, height: s.h }} />;
        })}
        <a href="#" className="h press go" onClick={(e) => { e.preventDefault(); leave(); }}
          style={{ position: 'absolute', left: g[0], top: g[1], width: g[2], height: g[3], boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', ...gbtn('#E8573A', g[3]), textDecoration: 'none', fontSize: g[4] }}>빵 구우러 가기</a>
      </div>
    </div>
  );
}
