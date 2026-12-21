// App-level behaviour layered on top of the design screens:
// saving the profile at first run, "곧 만나요" for subjects that are not open yet, real progress.
import type { ScreenProps } from './dc/runtime';
import { addProfile, isCleared, lastPlayed, unitCleared, type CharKey } from './store';
import { session } from './session';
import { THINK_READY, THINK_UNITS } from './problems/think';
import { SHORT as OP_SHORT } from './problems/op';
import { playMusic } from './music';
import { BREADS, problemBread, subjectBreadInner } from './rewards/breads';

type V = Record<string, any>;
type Ctx = { go: (s: string) => void; enter?: (s: string) => void; onProfile: () => void };
export type RouteHooks = Pick<ScreenProps, 'patch' | 'extra' | 'init'>;

const CHARS: CharKey[] = ['pento', 'eraser', 'scissors', 'glue', 'ruler'];
const OPEN_SUBJECTS = ['숫자']; // release build: only the number village is open
const SOON_NAME: Record<string, string> = { 한글: '한글 마을', 영어: '영어 마을', 한자: '한자 마을' };

let finishing = false;

export function hooksFor(route: string, ctx: Ctx): RouteHooks {
  if (route === 'OnboardingBg') {
    return {
      patch: (v: V) => ({
        ...v,
        finish: async () => {
          if (finishing) return;
          const input = (document.getElementById('nick') || document.getElementById('nick-p')) as HTMLInputElement | null;
          const name = input?.value.trim() || '';
          if (!name) { input?.focus(); input?.classList.add('need'); setTimeout(() => input?.classList.remove('need'), 700); return; }
          finishing = true;
          const sel = CHARS.find((k) => v['big_' + k] === '') || 'pento';
          await addProfile(name, sel);
          ctx.onProfile();
          v.finish(); // the design's goodbye animation: it fades to blank paper at about 8.3s
          // switch to the real home screen while the paper is blank and fade it in. The design's own home
          // picture after that differs from the real one, so showing both looked like a second refresh.
          const ms = matchMedia('(prefers-reduced-motion: reduce)').matches ? 600 : 8500;
          setTimeout(() => { finishing = false; (ctx.enter || ctx.go)('Home'); }, ms);
        },
      }),
    };
  }
  if (route === 'Home') {
    return {
      patch: (v: V) => {
        const open = OPEN_SUBJECTS.includes(v.subName);
        // home music until the trip fades out; the number village has its own; villages not open yet stay quiet
        const cls = String(v.paperCls || '');
        playMusic(/\barrive\b/.test(cls) ? (open ? 'math' : null) : /\bleave\b/.test(cls) ? null : 'basic');
        // the memo only tells where the child got to; the one way in is the 출발 button
        const last = open ? lastPlayed() : null;
        const memo = !open ? { tagA: '', tagHi: '곧 만나요', tagB: '', tagC: '출발하면 마을 앞까지 가 볼 수 있어!' }
          : last ? { tagA: '지난번엔 ', tagHi: `${last.kind === 'write' ? '글씨 공방' : (last.kind === 'op' ? OP_SHORT : THINK_UNITS)[last.unit]} 레벨 ${last.level + 1}`, tagB: '까지 했어!', tagC: '오늘도 출발을 눌러 봐!' }
          : { tagA: '오늘도 ', tagHi: v.subName + ' 마을', tagB: ' 가 볼까?', tagC: '출발을 눌러 봐!' };
        return { ...v, ...memo, memoSnd: () => {} };
      },
      extra: (v: V) => {
        if (OPEN_SUBJECTS.includes(v.subName)) {
          // in the village: a way back home (the design has none)
          if (!/\barrive\b/.test(v.paperCls || '')) return null;
          return (
            <button className="press vhome" aria-label="홈으로" onClick={() => ctx.go('Home')}>
              <svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11 L12 3 L21 11 M6 9 V20 H18 V9" fill="none" stroke="#5C8FC4" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
          );
        }
        if (!/\bleave\b/.test(v.paperCls || '')) return null;
        return (
          <div className="soon">
            <div className="soon-card">
              <div className="h soon-t">{SOON_NAME[v.subName] || v.subName}은</div>
              <div className="h soon-big">곧 만나요!</div>
              <p className="soon-p">지금 열심히 준비하고 있어. 조금만 기다려 줘!</p>
              <button className="h btn" onClick={() => ctx.go('Home')}>홈으로</button>
            </div>
          </div>
        );
      },
    };
  }
  if (route === 'Subject' || route === 'SubjectThink') {
    // cleared levels come from this profile's saved progress
    const kind = route === 'Subject' ? 'op' : 'think';
    const firstOpen = (t: number) => { const i = [0, 1, 2, 3, 4].findIndex((l) => !isCleared(kind, t, l)); return i < 0 ? 0 : i; };
    // something played here before: open on that unit, at its first level not cleared yet
    const last = lastPlayed(kind);
    return {
      ...(last ? { init: { t: last.unit, l: firstOpen(last.unit) } } : {}),
      patch: (v: V, setState, state) => {
        const o: V = { ...v };
        for (let i = 0; i < 6; i++) { o['pick_t' + i] = () => setState({ t: i, l: firstOpen(i) }); o['uc_' + i] = unitCleared(kind, i); }
        const t = state?.t ?? null, l = state?.l ?? 0;
        for (let i = 0; i < 5; i++) {
          const done = t != null && isCleared(kind, t, i);
          o['done_l' + i] = done;
          o['cls_l' + i] = String(v['cls_l' + i] || '').replace(' done', '') + (done ? ' done' : '');
        }
        // remember the pick for the problem screen
        // 빵 도감에서 고른 빵이 셈 빵집 화면의 식빵 자리에 나옴 (2026-12-21)
        if (route === 'Subject') { const k = problemBread(); o.breadInner = subjectBreadInner(); o.breadName = BREADS[k].name; }
        if (route === 'Subject' && typeof v.bake === 'function') o.bake = () => { if (state?.t != null) session.op = { unit: state.t, level: state.l ?? 0 }; v.bake(); };
        if (t != null) o.therm = [0, 1, 2, 3, 4].filter((i) => isCleared(kind, t, i)).length * 20;
        if (t != null) o.goLabel = `레벨 ${l + 1} ` + (isCleared(kind, t, l) ? '다시 ' : '') + (kind === 'op' ? '굽기' : '시작');
        if (route === 'SubjectThink' && typeof v.bake === 'function') {
          if (state?.t != null && !THINK_READY.includes(state.t)) { o.goLabel = '곧 만나요!'; o.goStyle = 'opacity: .5; pointer-events: none;'; }
          else o.bake = () => { if (state?.t != null) session.think = { unit: state.t, level: state.l ?? 0 }; v.bake(); };
        }
        return o;
      },
    };
  }
  return {};
}
