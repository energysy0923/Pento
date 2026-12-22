// 퍼즐 탑 레벨 통과: 큰 그림에 퍼즐 조각이 한 칸 채워져요.
import { useEffect, useMemo } from 'react';
import type { ScreenProps } from '../dc/runtime';
import { type Dev } from '../problems/kit';
import { gbtn } from './gbtn';
import '../problems/gloss.css';
import { jo } from '../problems/op';
import { THINK_READY, THINK_UNITS } from '../problems/think';
import { COLS, drawPuzzleClear, puzzleGeo, ROWS, type PuzzleInfo } from '../rewards/puzzleArt';
import { session } from '../session';
import { say } from '../speech';
import { numPreload, numSeq } from '../voice/num';
import { isCleared, levelKey, progress } from '../store';
import { hashPick } from './ProblemScreen';
// the bakery reward screen's animations (confetti, sparkles, cheering friend), renamed for this screen
import bakePad from './gen/BakeClear.css?inline';
import bakePhone from './gen/PhoneBakeClear.css?inline';

const extra = (scope: string) => `
.${scope} .newp{animation:${scope}__drop .8s cubic-bezier(.3,1.5,.5,1) .3s both;transform-box:fill-box;transform-origin:50% 50%}
@keyframes ${scope}__drop{0%{transform:translate(40%,-160%) scale(1.8) rotate(-20deg);opacity:0}40%{opacity:1}100%{transform:none;opacity:1}}
@media (prefers-reduced-motion: reduce){.${scope} .newp{animation:none}}`;
const css = (src: string, from: string, to: string) => src.replace(new RegExp(from, 'g'), to) + extra('dc-' + to);

/** the next piece to find: later in this unit first, then other open units */
function nextPiece(u: number, l: number): PuzzleInfo['next'] {
  const order = [u, ...THINK_READY.filter((x) => x !== u)].filter((x) => THINK_READY.includes(x));
  for (const a of order) for (let b = 0; b < COLS; b++) {
    if (a === u && b === l) continue;
    if (!isCleared('think', a, b)) return { row: a, col: b, text: `${THINK_UNITS[a]} 레벨 ${b + 1}${jo(b + 1, '을', '를')} 깨면 만나요` };
  }
  return null;
}

function puzzleInfo(): { u: number; l: number; info: PuzzleInfo } {
  const c = session.clear?.kind === 'think' ? session.clear : null;
  const p = c ? { unit: c.unit, level: c.level } : hashPick({ unit: 0, level: 0 });
  const u = p.unit, l = p.level;
  const owned = (row: number, col: number) => (row === u && col === l) || isCleared('think', row, col);
  const shiny = (row: number, col: number) => !!progress().levels[levelKey('think', row, col)]?.shiny || (row === u && col === l && !!c?.shiny);
  let count = 0; for (let a = 0; a < ROWS; a++) for (let b = 0; b < COLS; b++) if (owned(a, b)) count++;
  const rowDone = [0, 1, 2, 3, 4].every((b) => owned(u, b));
  const sayText = c?.newShiny ? '반짝반짝 조각이다!' : c && !c.firstClear ? '또 해냈다!' : count >= ROWS * COLS ? '그림 완성이야!' : rowDone ? '한 줄 완성이야!' : '퍼즐 조각 쏙!';
  return { u, l, info: { title: `${THINK_UNITS[u]} 레벨 ${l + 1} 통과!`, row: u, col: l, owned, shiny, newShiny: !!c?.newShiny, say: sayText, count, next: nextPiece(u, l) } };
}

export default function PuzzleClearScreen({ go = () => {}, phone: isPhone }: ScreenProps) {
  const dev: Dev = isPhone ? 'phone' : 'pad';
  const L = puzzleGeo(dev);
  const { u, l, info } = useMemo(puzzleInfo, []);
  const svg = useMemo(() => drawPuzzleClear(dev, info), [dev, info]);
  const style = useMemo(() => (isPhone ? css(bakePhone, 'PhoneBakeClear', 'PhonePuzzleClear') : css(bakePad, 'BakeClear', 'PuzzleClear')), [isPhone]);
  // 녹음 목소리: 친구 '레벨 통과!' → '퍼즐 조각 쏙!' 등 (그림을 다 맞추면 '그림을 다 맞췄어요!' '최고야! 정말 대단해!'까지)
  const voiceLines = useMemo(() => ['레벨 통과!', info.say, ...(info.count >= ROWS * COLS ? ['그림을 다 맞췄어요!', '최고야! 정말 대단해!'] : [])], [info]);
  useEffect(() => {
    numPreload(voiceLines);
    const t = setTimeout(() => { if (!numSeq(voiceLines)) say(`${info.title} ${info.say}`); }, 600);
    return () => { clearTimeout(t); speechSynthesis?.cancel(); };
  }, [info]);
  const last = l === COLS - 1;
  const leave = () => { session.clear = null; go('SubjectThink'); };
  const button = (b: number[], bg: string, _fg: string, label: string, onClick: () => void, cls = '') => (
    <a href="#" className={'h press ' + cls} onClick={(e) => { e.preventDefault(); onClick(); }}
      style={{ position: 'absolute', left: b[0], top: b[1], width: b[2], height: b[3], boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', ...gbtn(bg, b[3]), textDecoration: 'none', fontSize: b[4] }}>{label}</a>
  );
  return (
    <div className={'dc-root gprob ' + (isPhone ? 'dc-PhonePuzzleClear' : 'dc-PuzzleClear')} style={{ width: L.W, height: L.H }}>
      <style>{style}</style>
      <div style={{ position: 'relative', width: L.W, height: L.H, overflow: 'hidden', fontFamily: "'Gowun Dodum', sans-serif", color: '#2B3560' }}>
        <svg width={L.W} height={L.H} viewBox={`0 0 ${L.W} ${L.H}`} style={{ position: 'absolute', left: 0, top: 0 }} dangerouslySetInnerHTML={{ __html: svg }} />
        {button(L.b1, '#FFFFFF', '#2B3560', last ? '다른 단원 하기' : '다음 레벨', () => {
          if (last) { leave(); return; }
          session.think = { unit: u, level: l + 1 }; session.clear = null; go('ProblemThink');
        })}
        {button(L.b2, '#8E7CF0', '#FFFFFF', '퍼즐 탑으로', leave, 'go')}
      </div>
    </div>
  );
}
