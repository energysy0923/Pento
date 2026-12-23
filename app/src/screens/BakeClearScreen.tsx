// 레벨 통과: 오븐에서 빵이 구워지고(땡!) 아이가 오븐을 누르면 새 빵 친구가 짠 하고 나와요.
import { useEffect, useMemo, useRef, useState } from 'react';
import type { ScreenProps } from '../dc/runtime';
import { type Dev } from '../problems/kit';
import { gbtn } from './gbtn';
import '../problems/gloss.css';
import { SHORT } from '../problems/op';
import { BREADS, BREAD_GRID } from '../rewards/breads';
import { clearGeo, drawBakeClear, type ClearInfo } from '../rewards/rewardArt';
import { session } from '../session';
import { loadSfx, playSfx, stopVoice } from '../sfx';
import { say } from '../speech';
import { numPreload, numSeq } from '../voice/num';
import { isCleared } from '../store';
import { hashPick } from './ProblemScreen';
import pad from './gen/BakeClear.css?inline';
import phone from './gen/PhoneBakeClear.css?inline';
import oven from '../rewards/oven.css?inline';

export const OP_SHORT = SHORT;

/** the next bread to find: later in this unit first, then other units */
function nextBread(u: number, l: number): { key: string; text: string } | null {
  const order = [u, ...[0, 1, 2, 3, 4, 5].filter((x) => x !== u)];
  for (const a of order) for (let b = 0; b < 5; b++) {
    if (a === u && b === l) continue;
    if (!isCleared('op', a, b)) return { key: BREAD_GRID[a][b], text: '다른 레벨을 깨면 만나요' };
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

/** 효과음(또로롱 땡!)에서 '땡'이 울리는 때: 화면의 땡! 글자도 이때 뜸 */
const OVEN_DING_MS = 300;

type Phase = 'bake' | 'ding' | 'tap' | 'open';
const PHASES: Phase[] = ['bake', 'ding', 'tap', 'open'];

export default function BakeClearScreen({ go = () => {}, phone: isPhone }: ScreenProps) {
  const dev: Dev = isPhone ? 'phone' : 'pad';
  const L = clearGeo(dev);
  const { u, l, info } = useMemo(bakeInfo, []);
  const svg = useMemo(() => drawBakeClear(dev, info), [dev, info]);
  // 시안을 뜰 때(#/BakeClear?ph=tap 등)는 그 단계에 멈춰 둠
  const frozen = useMemo(() => { const v = new URLSearchParams(location.hash.split('?')[1] || '').get('ph') as Phase | null; return v && PHASES.includes(v) ? v : null; }, []);
  const [ph, setPh] = useState<Phase>(frozen || 'bake');
  const [btnOn, setBtnOn] = useState(frozen === 'open');
  const phRef = useRef(ph); phRef.current = ph;
  const timers = useRef<number[]>([]);
  const later = (ms: number, f: () => void) => { timers.current.push(window.setTimeout(f, ms)); };
  const reduce = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dinging = useRef(false);
  const ding = () => {
    if (phRef.current !== 'bake' || dinging.current) return;
    dinging.current = true;
    timers.current.forEach(clearTimeout); timers.current = [];
    stopVoice(); void playSfx('oven');
    later(OVEN_DING_MS, () => setPh('ding'));
    later(OVEN_DING_MS + 1800, () => { setPh('tap'); say('오븐을 눌러 봐!'); }); // 땡! 하고 잠깐 쉬었다가
  };
  const open = () => {
    if (phRef.current !== 'ding' && phRef.current !== 'tap') return;
    timers.current.forEach(clearTimeout); timers.current = [];
    setPh('open');
    // 녹음 목소리: (짠!) → 해설 '○○ 친구가 나왔어!' → 친구 '와! 새 빵 친구다!' 등 → 다음 빵 안내
    later(reduce ? 300 : 450, () => { if (!numSeq(voiceLines)) say(`${info.title} ${BREADS[info.newKey].name} 친구가 나왔어!`); });
    later(reduce ? 450 : 1000, () => setBtnOn(true));
  };
  const voiceLines = useMemo(() => [info.shiny ? null : '짠!', `${BREADS[info.newKey].name} 친구가 나왔어!`, info.say,
    info.nextKey ? '다음엔 누가 나올까?' : '빵 친구를 다 모았어요!', info.nextKey ? null : info.nextText], [info]);
  useEffect(() => { numPreload(['레벨 통과!', '어떤 친구가 나올까?', '오븐을 눌러 봐!', ...voiceLines]); loadSfx('oven'); }, [voiceLines]);
  useEffect(() => {
    if (!frozen) { later(400, () => { if (!numSeq(['레벨 통과!', '어떤 친구가 나올까?'], 500)) say('어떤 친구가 나올까?'); }); later(reduce ? 1200 : 5200, ding); } // 화면이 뜨면 친구 '레벨 통과!' → '어떤 친구가 나올까?', 조금 더 굽다가 땡! (oven.css 반죽·시계 4.8s와 같이)
    return () => { timers.current.forEach(clearTimeout); timers.current = []; dinging.current = false; speechSynthesis?.cancel(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const last = l === 4;
  const button = (b: number[], bg: string, _fg: string, label: string, onClick: () => void, cls = '') => (
    <a href="#" className={'h press ovbtn ' + cls} aria-hidden={!btnOn} tabIndex={btnOn ? 0 : -1} onClick={(e) => { e.preventDefault(); e.stopPropagation(); if (btnOn) onClick(); }}
      style={{ position: 'absolute', left: b[0], top: b[1], width: b[2], height: b[3], boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', ...gbtn(bg, b[3]), textDecoration: 'none', fontSize: b[4] }}>{label}</a>
  );
  // 오븐 둘레를 넉넉하게 누를 수 있게
  const [ox, oy, ow, oh] = L.ov, padX = isPhone ? 44 : 40;
  const tap = { left: ox - padX, top: oy - (isPhone ? 60 : 110), width: ow + padX * 2, height: Math.min(L.H - (oy - (isPhone ? 60 : 110)), oh + (isPhone ? 60 : 110) + 20) };
  return (
    <div className={'dc-root gprob ovn ph-' + ph + (btnOn ? ' btn-on' : '') + ' ' + (isPhone ? 'dc-PhoneBakeClear' : 'dc-BakeClear')} style={{ width: L.W, height: L.H }}
      onClick={() => { if (phRef.current === 'bake') ding(); }}>
      <style>{(isPhone ? phone : pad) + oven}</style>
      <div style={{ position: 'relative', width: L.W, height: L.H, overflow: 'hidden', fontFamily: "'Gowun Dodum', sans-serif", color: '#2B3560' }}>
        <svg width={L.W} height={L.H} viewBox={`0 0 ${L.W} ${L.H}`} style={{ position: 'absolute', left: 0, top: 0 }} dangerouslySetInnerHTML={{ __html: svg }} />
        {ph !== 'open' && (
          <div role="button" aria-label="오븐 열기" className="ovtap"
            onClick={(e) => { e.stopPropagation(); if (phRef.current === 'bake') ding(); else open(); }}
            style={{ position: 'absolute', ...tap, cursor: 'pointer', WebkitTapHighlightColor: 'transparent' }} />
        )}
        {button(L.b1, '#FFFFFF', '#2B3560', last ? '다른 빵 굽기' : '다음 레벨', () => {
          if (last) { go('Subject'); return; }
          session.op = { unit: u, level: l + 1 }; session.clear = null; go('ProblemOp');
        })}
        {button(L.b2, '#E8573A', '#FFFFFF', '진열장에 놓기', () => { session.shelfSel = info.newKey; go('BreadShelf'); }, 'go')}
      </div>
    </div>
  );
}
