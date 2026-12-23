// App-level behaviour layered on top of the design screens:
// saving the profile at first run, "곧 만나요" for subjects that are not open yet, real progress.
import type { ScreenProps } from './dc/runtime';
import { useEffect } from 'react';
import { addProfile, currentProfile, isCleared, lastCons, lastHanja, lastPlayed, unitCleared, type CharKey } from './store';
import { preloadScreen } from './screens/registry';
import { hunEum } from './hanja/data';
import { session } from './session';
import { THINK_READY, THINK_UNITS } from './problems/think';
import { pieceCount } from './rewards/puzzleProgress';
import { SHORT as OP_SHORT } from './problems/op';
import { playMusic } from './music';
import { loadSfx, playSfx, stopSfx, voiceBusy, type Sfx, type VillageSfx } from './sfx';
import { numBakeLevel, numPuzzleLevel, numPreload, numSay } from './voice/num';
import { BREADS, problemBread, subjectBreadInner } from './rewards/breads';

type V = Record<string, any>;
type Ctx = { go: (s: string) => void; enter?: (s: string, slow?: boolean) => void; onProfile: () => void };
export type RouteHooks = Pick<ScreenProps, 'patch' | 'extra' | 'init'>;

const CHARS: CharKey[] = ['pento', 'eraser', 'scissors', 'glue', 'ruler'];
const OPEN_SUBJECTS = ['숫자', '한자', '한글']; // 숫자 마을, 한자 마을 (2026-12-21), 한글 마을 (2026-12-22) 열림
/** 마을이 따로 화면으로 있는 과목: 출발하면 홈 안이 아니라 그 화면으로 감 */
const VILLAGE_SCREEN: Record<string, string> = { 한자: 'HanjaVillage', 한글: 'HangulVillage' };
/** 마을 지도에서 고른 곳 → 들어갈 화면 (pick_a 왼쪽, pick_b 오른쪽) */
const VILLAGE_PICKS: Record<string, [string, string]> = { HanjaVillage: ['HanjaPond', 'HanjaShop'], HangulVillage: ['HangulGarden', 'HangulPost'] };
/** 홈 여행이 하얗게 사라질 때(leave) 그 마을 화면으로 넘어감 (arrive 전에) */
function EnterOnce({ to, enter }: { to: string; enter: (s: string, slow?: boolean) => void }) {
  // 숫자 마을처럼: 하얗게 사라지고 방 사진이 또렷해질 때까지(1.5s) 기다린 뒤 천천히 넘어감
  useEffect(() => { preloadScreen(to, false).catch(() => {}); const t = setTimeout(() => enter(to, true), 1500); return () => clearTimeout(t); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}
const SOON_NAME: Record<string, string> = { 한글: '한글 마을', 영어: '영어 마을', 한자: '한자 마을' };

let finishing = false;

const subjectAskAt = { op: 0, think: 0 };
let homeHelloAt = 0;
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
          stopSfx(); void playSfx('done'); void playSfx('hop'); // 인사말이 나오던 중이면 멈추고 또로롱! + 콩콩콩 점프(움직임은 1.2s 뒤 시작, 소리 파일 안에서 맞춤)
          const sel = CHARS.find((k) => v['big_' + k] === '') || 'pento';
          loadSfx((sel + 'Go') as Sfx);
          await addProfile(name, sel);
          ctx.onProfile();
          v.finish(); // the design's goodbye animation: it fades to blank paper at about 9.8s (0.7s pause after the button so the 또로롱 plays first, 0.8s pause after landing before the bubble)
          // switch to the real home screen while the paper is blank and fade it in. The design's own home
          // picture after that differs from the real one, so showing both looked like a second refresh.
          const ms = matchMedia('(prefers-reduced-motion: reduce)').matches ? 600 : 10000;
          // 가운데 도착해 '…떠나볼까~? 출발!' 말풍선이 뜨는 순간(4.8s: 3.8s 착지 뒤 잠깐 쉬고) 고른 친구가 말함
          if (ms > 600) setTimeout(() => void playSfx((sel + 'Go') as Sfx), 4800);
          setTimeout(() => { finishing = false; (ctx.enter || ctx.go)('Home'); }, ms);
        },
      }),
    };
  }
  if (route === 'Home') {
    // 마을 고르기 화면이 처음 열리면(숫자 마을이 골라져 있음) 화면이 밝아진 뒤 내 친구가 '나와 함께 숫자 마을로 떠나볼까?~'
    // (숫자 마을에서 돌아온 Village 화면, 이미 출발했거나 다른 마을을 눌렀으면 하지 않음)
    if (!/Village/.test(location.hash)) {
      loadSfx(`v_${currentProfile()?.char || 'pento'}_ma` as VillageSfx);
      setTimeout(() => {
        const me = currentProfile()?.char || 'pento';
        if (Date.now() - homeHelloAt < 3000) return; // 저장된 진도를 읽고 다시 불려도 한 번만
        homeHelloAt = Date.now();
        const h = location.hash.replace(/^#\/?/, '');
        if (h !== '' && h !== 'Home') return;
        if (document.querySelector('.paper.trip')) return;
        if (!document.body.innerText.includes('떠나볼까')) return;
        void playSfx(`v_${me}_ma` as VillageSfx);
      }, 1300);
    }
    return {
      patch: (v: V) => {
        const open = OPEN_SUBJECTS.includes(v.subName);
        // home music until the trip fades out; the number village has its own; villages not open yet stay quiet
        const cls = String(v.paperCls || '');
        playMusic(/\barrive\b/.test(cls) ? (open ? 'math' : null) : /\bleave\b/.test(cls) ? null : 'basic');
        // the memo only tells where the child got to; the one way in is the 출발 button
        const last = open && v.subName === '숫자' ? lastPlayed() : null;
        const lastHj = v.subName === '한자' ? lastHanja() : null;
        const lastHg = v.subName === '한글' ? lastCons() : null;
        const memo = lastHg ? { tagA: '지난번엔 ', tagHi: `자음 ${lastHg}`, tagB: '까지 했어!', tagC: '오늘도 출발을 눌러 봐!' }
          : lastHj ?{ tagA: '지난번엔 ', tagHi: `${lastHj}(${hunEum(lastHj)})`, tagB: '까지 했어!', tagC: '오늘도 출발을 눌러 봐!' }
          : !open ? { tagA: '', tagHi: '곧 만나요', tagB: '', tagC: '출발하면 마을 앞까지 가 볼 수 있어!' }
          : last ? { tagA: '지난번엔 ', tagHi: `${last.kind === 'write' ? '글씨 공방' : (last.kind === 'op' ? OP_SHORT : THINK_UNITS)[last.unit]} 레벨 ${last.level + 1}`, tagB: '까지 했어!', tagC: '오늘도 출발을 눌러 봐!' }
          : { tagA: '오늘도 ', tagHi: v.subName + ' 마을', tagB: ' 가 볼까?', tagC: '출발을 눌러 봐!' };
        // 마을을 고르면 내 친구가 그 마을 말풍선('한글 마을로 같이 여행 어때?~' 등)을 읽어 줌
        const me = currentProfile()?.char || 'pento';
        const picks: V = {};
        numPreload(['빵집으로 셈하러 가자!', '퍼즐탑으로 가보자!', '쓰기 공방으로 가자!']); // 마을에 바로 돌아왔을 때 곧 누르니 가장 먼저 받음
        for (const k of ['ko', 'ma', 'en', 'ha']) {
          const orig = v['pick_' + k];
          loadSfx(`v_${me}_${k}` as VillageSfx); // 처음 누를 때 바로 나오게 미리 받아 둠
          picks['pick_' + k] = () => { orig?.(); void playSfx(`v_${me}_${k}` as VillageSfx); };
        }
        for (const k of ['ready', 'go', 'goKo', 'goEn', 'goHa', 'arrive', 'where']) loadSfx(`t_${me}_${k}` as Sfx); // 출발~도착 목소리 미리 받아 둠
        // 숫자 마을 장소 고르기: 누르는 순간 말풍선(.village.go-op 등)과 내 친구 목소리.
        // (예전엔 눌린 그림의 :focus로 말풍선이 뜨고 그 애니메이션에 맞춰 말했는데, iPad·폰 터치는 SVG 그림에 focus가 안 가서 말이 안 나왔음)
        for (const [k, cls, line] of [['pickOp', 'go-op', '빵집으로 셈하러 가자!'], ['pickTh', 'go-th', '퍼즐탑으로 가보자!'], ['pickWr', 'go-wr', '쓰기 공방으로 가자!']] as const) {
          const orig = v[k];
          picks[k] = () => {
            orig?.();
            document.querySelectorAll('.village').forEach((el) => { el.classList.remove('go-op', 'go-th', 'go-wr'); void (el as HTMLElement).getBoundingClientRect(); el.classList.add(cls); });
            numSay(line);
          };
        }
        // 출발: '다 했어요'와 같은 또로롱!
        const go0 = v.goSnd;
        const goSnd = () => { if (!v.trip) void playSfx('done'); go0?.(); };
        return { ...v, ...memo, ...picks, goSnd, memoSnd: () => {} };
      },
      extra: (v: V) => {
        if (VILLAGE_SCREEN[v.subName]) return /\bleave\b/.test(v.paperCls || '') ? <EnterOnce to={VILLAGE_SCREEN[v.subName]} enter={ctx.enter || ctx.go} /> : null;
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
  if (VILLAGE_PICKS[route]) {
    // 한자 마을 지도: 연못(왼쪽) → 한자 연못, 가게(오른쪽) → 만두 가게. 한글 마을: 텃밭(왼쪽) → 글자 텃밭, 우체국(오른쪽) → 낱말 우체국. 배에서 내려 길을 따라 걸어 들어가고 하얗게 바뀌는 연출(약 6.6s)이 끝날 때 넘어감
    let leaving = false;
    // 하얗게 바뀌는 애니메이션(vfadego*)이 끝나면 바로 넘어감. 패드 약 5.3~5.9s, 휴대폰 약 6.6~7.3s. 혹시 끝 신호가 없으면 8s 뒤
    const trip = (f: () => void, to: string) => () => {
      if (leaving) return; leaving = true; preloadScreen(to, false).catch(() => {}); f();
      let done = false; const fin = () => { if (done) return; done = true; document.removeEventListener('animationend', onEnd); ctx.go(to); };
      const onEnd = (e: AnimationEvent) => { if (e.animationName.includes('vfadego')) fin(); };
      document.addEventListener('animationend', onEnd);
      setTimeout(fin, matchMedia('(prefers-reduced-motion: reduce)').matches ? 1200 : 8000);
    };
    return {
      patch: (v: V) => ({ ...v, pick_a: trip(v.pick_a, VILLAGE_PICKS[route][0]), pick_b: trip(v.pick_b, VILLAGE_PICKS[route][1]) }),
      extra: () => (
        <button className="press vhome" aria-label="홈으로" onClick={() => ctx.go('Home')}>
          <svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11 L12 3 L21 11 M6 9 V20 H18 V9" fill="none" stroke={route === 'HangulVillage' ? '#C9573A' : '#2F8A7B'} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
      ),
    };
  }
  if (route === 'Subject' || route === 'SubjectThink') {
    numPreload([route === 'Subject' ? '맛있게 구워져라!' : '야호!']); // 굽기·시작을 누르면 친구 목소리
    // cleared levels come from this profile's saved progress
    const kind = route === 'Subject' ? 'op' : 'think';
    const firstOpen = (t: number) => { const i = [0, 1, 2, 3, 4].findIndex((l) => !isCleared(kind, t, l)); return i < 0 ? 0 : i; };
    // something played here before: open on that unit, at its first level not cleared yet
    const last = lastPlayed(kind);
    // 첫 화면(아직 아무것도 안 고름): 친구가 '어떤 빵을 구워 볼까?' / '어떤 퍼즐을 풀어 볼까?' — 말풍선이 보일 때만
    const ASK = kind === 'op' ? '어떤 빵을 구워 볼까?' : '어떤 퍼즐을 풀어 볼까?';
    const sayLevel = kind === 'op' ? numBakeLevel : numPuzzleLevel;
    if (!last) {
      const now = Date.now();
      if (now - subjectAskAt[kind] > 3000) { subjectAskAt[kind] = now; numPreload([ASK]); // 마을에서 '빵집으로 셈하러 가자!'가 아직 나오는 중이면 끝난 뒤에 (끊지 않게)
        let tries = 0, slow = 0;
        const ask = () => {
          if (!location.hash.includes('Subject') || location.hash.includes('Think') !== (kind === 'think')) return;
          if (!document.body.innerText.includes(ASK.slice(0, -1))) { if (slow++ < 10) setTimeout(ask, 200); return; } // 화면이 늦게 뜨면 조금 기다림 (이미 골랐으면 말풍선이 없어 그만둠)
          if (voiceBusy() && tries++ < 25) { setTimeout(ask, 200); return; }
          numSay(ASK);
        };
        setTimeout(ask, 900); }
    }
    return {
      ...(last ? { init: { t: last.unit, l: firstOpen(last.unit) } } : {}),
      patch: (v: V, setState, state) => {
        const o: V = { ...v };
        for (let i = 0; i < 6; i++) { o['pick_t' + i] = () => { const l0 = firstOpen(i); setState({ t: i, l: l0 }); sayLevel(i, l0); }; o['uc_' + i] = unitCleared(kind, i); }
        // 레벨을 고르면 친구가 레벨 안내를 읽어 줌 ('수 세기 레벨 1. 10까지 세기', '패턴 레벨 1. 두 가지 모양 되풀이')
        if (state?.t != null) for (let i = 0; i < 5; i++) { const pl = v['pick_l' + i]; o['pick_l' + i] = () => { pl?.(); sayLevel(state.t, i); }; }
        const t = state?.t ?? null, l = state?.l ?? 0;
        for (let i = 0; i < 5; i++) {
          const done = t != null && isCleared(kind, t, i);
          o['done_l' + i] = done;
          o['cls_l' + i] = String(v['cls_l' + i] || '').replace(' done', '') + (done ? ' done' : '');
        }
        // remember the pick for the problem screen
        // 빵 도감에서 고른 빵이 셈 빵집 화면의 식빵 자리에 나옴 (2026-12-21)
        if (route === 'Subject') { const k = problemBread(); o.breadInner = subjectBreadInner(); o.breadName = BREADS[k].name; }
        if (route === 'Subject' && typeof v.bake === 'function') o.bake = () => { if (state?.t != null) session.op = { unit: state.t, level: state.l ?? 0 }; numSay('맛있게 구워져라!'); v.bake(); };
        if (t != null) o.therm = [0, 1, 2, 3, 4].filter((i) => isCleared(kind, t, i)).length * 20;
        if (t != null) o.goLabel = `레벨 ${l + 1} ` + (isCleared(kind, t, l) ? '다시 ' : '') + (kind === 'op' ? '굽기' : '시작');
        if (route === 'SubjectThink') o.pzCount = pieceCount();
        if (route === 'SubjectThink' && typeof v.bake === 'function') {
          if (state?.t != null && !THINK_READY.includes(state.t)) { o.goLabel = '곧 만나요!'; o.goStyle = 'opacity: .5; pointer-events: none;'; }
          else o.bake = () => { if (state?.t != null) session.think = { unit: state.t, level: state.l ?? 0 }; numSay('야호!'); v.bake(); };
        }
        return o;
      },
    };
  }
  return {};
}
