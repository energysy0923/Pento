// App-level behaviour layered on top of the design screens:
// saving the profile at first run, "곧 만나요" for subjects that are not open yet, real progress.
import type { ScreenProps } from './dc/runtime';
import { addProfile, type CharKey } from './store';
import { session } from './session';
import { THINK_READY } from './problems/think';

type V = Record<string, any>;
type Ctx = { go: (s: string) => void; onProfile: () => void };
export type RouteHooks = Pick<ScreenProps, 'patch' | 'extra'>;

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
          v.finish(); // the design's goodbye animation, which ends on the home screen
          const ms = matchMedia('(prefers-reduced-motion: reduce)').matches ? 600 : 10200;
          setTimeout(() => { finishing = false; ctx.go('Home'); }, ms);
        },
      }),
    };
  }
  if (route === 'Home') {
    return {
      patch: (v: V) => {
        const open = OPEN_SUBJECTS.includes(v.subName);
        // no fake "지난번엔 … 했어" until real progress exists (stage 4)
        return open
          ? { ...v, tagA: '오늘도 ', tagHi: v.subName + ' 마을', tagB: ' 가 볼까?', tagC: '출발을 눌러 봐!' }
          : { ...v, tagA: '', tagHi: '곧 만나요', tagB: '', tagC: '출발하면 마을 앞까지 가 볼 수 있어!' };
      },
      extra: (v: V) => {
        if (OPEN_SUBJECTS.includes(v.subName)) {
          // in the village: a way back home (the design has none)
          if (!/\barrive\b/.test(v.paperCls || '')) return null;
          return (
            <button className="press vhome" aria-label="홈으로" onClick={() => ctx.go('Home')}>
              <svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11 L12 3 L21 11 M6 9 V20 H18 V9" fill="none" stroke="#1F2A44" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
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
    // nothing cleared yet for a new profile (real progress arrives in stage 4)
    return {
      patch: (v: V, setState, state) => {
        const o: V = { ...v };
        for (let i = 0; i < 6; i++) o['pick_t' + i] = () => setState({ t: i, l: 0 });
        for (let i = 0; i < 5; i++) { o['done_l' + i] = false; o['cls_l' + i] = String(v['cls_l' + i] || '').replace(' done', ''); }
        // remember the pick for the problem screen
        if (route === 'Subject' && typeof v.bake === 'function') o.bake = () => { if (state?.t != null) session.op = { unit: state.t, level: state.l ?? 0 }; v.bake(); };
        if (typeof o.goLabel === 'string') o.goLabel = o.goLabel.replace(' 다시 굽기', ' 굽기').replace(' 다시 시작', ' 시작');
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
