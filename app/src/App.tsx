import { startTransition, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Stage, useLayout } from './Stage';
import { RotateHint, useLandscapeLock } from './RotateHint';
import { preloadScreen, preloadVillage, RECOVER_KEY, screenFor } from './screens/registry';
import { AppVals } from './dc/runtime';
import { currentProfile, loadProgress, loadStore, MAX_PROFILES, profiles, resetAll, selectProfile } from './store';
import { hooksFor } from './flow';
import { CharIcon, HAT_DY } from './CharIcon';
import { CHARS } from './chars';
import { ProfileSheet } from './ProfileSheet';
import { playMusic } from './music';
import { loadSfx, playSfx, stopSfx, type Sfx, type TripSfx } from './sfx';
import { numSay } from './voice/num';

loadSfx('splash'); // 첫 화면이 뜨기 전에 미리 받아 둠
loadSfx('hello');
loadSfx('pento');
loadSfx('eraser');
loadSfx('scissors');
loadSfx('glue');
loadSfx('ruler');
loadSfx('done');
loadSfx('hop');
loadSfx('together');
// 홈 '출발'부터 마을 도착까지: 말풍선이 나타나는 순간(그 말풍선 애니메이션이 시작될 때) 내 친구 목소리.
// 좋아 준비!(.tsay) · 우리도 같이가!(.tbub, 다른 친구들) · ○○ 마을로 출발~!(.tgo, 숫자·한글·영어·한자) · 도착했어!(.varrbub/.ab1) · 어디로 갈까?(.varrq/.ab2)
if (typeof document !== 'undefined' && !(window as any).__tripVoice) {
  (window as any).__tripVoice = true; // 개발 중 코드가 다시 불려도 두 번 등록하지 않게
  document.addEventListener('animationstart', (e) => {
    const el = e.target as Element;
    const n = e.animationName;
    const me = currentProfile()?.char || 'pento';
    const say = (k: 'ready' | 'go' | 'goKo' | 'goEn' | 'goHa' | 'arrive' | 'where') => void playSfx(`t_${me}_${k}` as TripSfx);
    const c = el.classList;
    if (!c) return;
    // 화면에 안 보이는 말풍선(예: 빵집에서 마을로 돌아올 때 다시 그려지는 홈 여행 말풍선은 가려져 있음)은 말하지 않음
    for (let p = el.parentElement; p; p = p.parentElement) { const cs = getComputedStyle(p); if (cs.opacity === '0' || cs.visibility === 'hidden' || cs.display === 'none') return; }
    if (document.visibilityState === 'hidden') return;
    if (c.contains('tsay')) say('ready');
    else if (c.contains('tbub')) void playSfx('together');
    else if (c.contains('vsay') && /__vsay$/.test(n)) { // 숫자 마을 장소 고르기 말 (voice/num.ts, 고른 친구 녹음이 있을 때)
      const w = el.closest('.vw')?.classList;
      numSay(w?.contains('vw-op') ? '빵집으로 셈하러 가자!' : w?.contains('vw-th') ? '퍼즐탑으로 가보자!' : w?.contains('vw-wr') ? '쓰기 공방으로 가자!' : null);
    }
    else if (c.contains('tgo')) { const t = el.textContent || ''; if (t.includes('숫자 마을')) say('go'); else if (t.includes('한글 마을')) say('goKo'); else if (t.includes('영어 마을')) say('goEn'); else if (t.includes('한자 마을')) say('goHa'); }
    else if ((c.contains('varrbub') && /__varrbub$/.test(n)) || (c.contains('ab1') && /__bin$/.test(n))) say('arrive');
    else if ((c.contains('varrq') && /__varrbub$/.test(n)) || (c.contains('ab2') && /__bin$/.test(n))) say('where');
  }, true);
}

// "#/Screen?x=1" — the part after ? is for testing only
const readHash = () => decodeURIComponent(location.hash.replace(/^#\/?/, '')).split('?')[0];
const SPLASH_MS = 4500, FADE_MS = 1000;
const W = ['일', '월', '화', '수', '목', '금', '토'];
// screens in the number village: math.mp3 keeps going through all of them
const MATH_ROUTES = /^(Village|Subject|SubjectThink|ProblemOp|ProblemThink|BakeClear|BreadShelf|PuzzleClear|WritingSubject|WritingProblem|WritingClear|WritingBook|HanjaVillage|HanjaPond|HanjaLesson|HanjaStamp|HanjaStampBook|HanjaReview|HanjaShop|HanjaWord|HanjaMerge)$/;

export default function App() {
  const { phone, portrait, scale, d } = useLayout();
  useLandscapeLock();
  const phoneRef = useRef(phone);
  phoneRef.current = phone;
  const [ready, setReady] = useState(false);
  const [route, setRoute] = useState(readHash);
  const [nonce, setNonce] = useState(0);
  const [rev, setRev] = useState(0);
  const [sheet, setSheet] = useState(false);
  const afterSplash = useRef('Home');
  const leaving = useRef(false);
  const [shown, setShown] = useState(true); // false while the screen is faded out
  const [fadeMs, setFadeMs] = useState(FADE_MS);
  const tripIn = useRef('');

  // start screen -> fade out, switch, fade in
  const leaveSplash = useCallback(() => {
    if (leaving.current) return;
    leaving.current = true;
    const target = afterSplash.current;
    preloadScreen(target, phoneRef.current);
    if (!MATH_ROUTES.test(target)) playMusic('basic'); // the start screen is over: home music
    setShown(false);
    setTimeout(() => {
      setRoute((r) => (r === 'SplashDesk' ? target : r));
      setTimeout(() => setShown(true), 80);
    }, FADE_MS);
  }, []);

  // the current screen is already blank (the first run's goodbye fades to paper):
  // hide the stage at once, switch to the real screen, then fade it in, so it shows up only once
  // slow: 홈 여행 끝에 한자 마을 등으로 넘어갈 때. 숫자 마을(홈 안에서 1.6s 동안 방 사진 → 마을)처럼 천천히:
  // 방 사진을 0.7s에 걸쳐 흐리게 지우고, 바꾼 뒤 1.6s에 걸쳐 마을이 나타남
  const enterFromBlank = useCallback((s: string, slow?: boolean) => {
    if (slow) tripIn.current = s; // 홈 여행으로 막 도착한 마을 (도착 장면을 보여 줌)
    setFadeMs(slow ? 700 : 0);
    setShown(false);
    const ready = preloadScreen(s, phoneRef.current).catch(() => {});
    const wait = new Promise((ok) => setTimeout(ok, slow ? 700 : 0));
    Promise.all([ready, wait]).then(() => {
      location.hash = '/' + s;
      setTimeout(() => { setFadeMs(slow ? 1600 : FADE_MS); setShown(true); }, 150);
    });
  }, []);

  useEffect(() => {
    // TESTING: every visit (reload, reopening the home-screen app) starts over from the first-run screen,
    // on the dev server and the deployed site alike. Turning the phone or going full screen does not reload.
    // Automated checks (navigator.webdriver) keep their data. 출시 전 되돌릴 것 (remove before release).
    // a reload to pick up new code after a deploy (registry.ts) goes back to the same screen, not to the start
    let recovering = false;
    try { recovering = Date.now() - Number(sessionStorage.getItem(RECOVER_KEY) || 0) < 30000; } catch { /* storage off */ }
    const fresh = !navigator.webdriver && !recovering;
    if (fresh) history.replaceState(null, '', location.pathname);
    (fresh ? resetAll() : Promise.resolve()).then(loadStore).then(loadProgress).then(() => {
      let target = readHash();
      if (!currentProfile()) target = 'OnboardingBg';
      else if (!target || (target === 'OnboardingBg' && profiles().length >= MAX_PROFILES)) target = 'Home';
      afterSplash.current = target;
      // the start screen (쑥쑥펜 logo) first, then on by itself; automated checks skip it
      if (navigator.webdriver || recovering) setRoute(target);
      else { setRoute('SplashDesk'); preloadScreen(target, phoneRef.current); setTimeout(leaveSplash, SPLASH_MS); }
      setReady(true);
    });
    // a transition keeps the old screen on show while the next screen's code loads,
    // instead of blanking the stage (Suspense fallback) for a moment
    const on = () => startTransition(() => setRoute(readHash() || 'Home'));
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);

  // music by screen; the home screen picks its own (it changes on the trip to a village, see flow.tsx)
  useEffect(() => {
    if (!ready || route === 'SplashDesk') return;
    if (MATH_ROUTES.test(route)) playMusic('math');
    else if (route !== 'Home') playMusic('basic');
  }, [route, ready]);

  // load the number village's screens soon after start (see preloadVillage)
  useEffect(() => {
    if (!ready || route === 'SplashDesk') return;
    const t = setTimeout(() => preloadVillage(phone), 1500);
    return () => clearTimeout(t);
  }, [ready, route === 'SplashDesk', phone]); // eslint-disable-line react-hooks/exhaustive-deps

  // first run ends on the home screen: load its code while the child fills in the form
  // 첫 로딩 화면 효과음: 화면이 실제로 그려진 순간(움직임 시작)에 맞춰 한 번
  useEffect(() => {
    if (route !== 'SplashDesk') return;
    loadSfx('splash');
    let raf = 0, n = 0;
    const wait = () => {
      if (document.querySelector('.dc-SplashDesk, .dc-PhoneSplashDesk')) { void playSfx('splash'); return; }
      if (++n < 180) raf = requestAnimationFrame(wait);
    };
    raf = requestAnimationFrame(wait);
    return () => { cancelAnimationFrame(raf); stopSfx(); }; // 첫 화면을 눌러 건너뛰면 소리도 멈춤
  }, [route]);
  // 친구 고르기 화면: 말풍선 '안녕! 함께할 친구를 골라 줘!'가 뜰 때 펜토 목소리. 친구를 누르면 멈춤.
  useEffect(() => {
    if (route !== 'OnboardingBg') return;
    let raf = 0, n = 0, t = 0;
    const wait = () => {
      if (document.querySelector('.dc-OnboardingBg, .dc-PhoneOnboardingBg')) { t = window.setTimeout(() => void playSfx('hello'), 1100); return; }
      if (++n < 180) raf = requestAnimationFrame(wait);
    };
    raf = requestAnimationFrame(wait);
    // 처음엔 '안녕! 함께할 친구를 골라 줘!'(자동). 친구(아래 줄 카드나 말풍선 아래 큰 캐릭터)를 누르면 그 친구 자기소개.
    // (다섯 친구 모두 목소리 있음)
    const ORDER = ['pento', 'eraser', 'scissors', 'glue', 'ruler'];
    const LABEL: Record<string, string> = { 펜토: 'pento', 지우니: 'eraser', 싹둑이: 'scissors', 쫀쫀이: 'glue', 재미: 'ruler' };
    const VOICE: Record<string, Sfx> = { pento: 'pento', eraser: 'eraser', scissors: 'scissors', glue: 'glue', ruler: 'ruler' };
    const stop = (e: PointerEvent) => {
      clearTimeout(t); // 첫 인사가 나오기 전에 눌렀으면 첫 인사는 건너뜀
      const el = e.target as Element;
      const card = el?.closest?.('.pk');
      const big = el?.closest?.('.acro');
      let who = '';
      if (card) who = LABEL[(card.getAttribute('aria-label') || '').replace(' 고르기', '')] || '';
      else if (big) who = ORDER[[...document.querySelectorAll('.acro')].indexOf(big)] || '';
      if (!who) return;
      stopSfx();
      if (VOICE[who]) void playSfx(VOICE[who]);
    };
    window.addEventListener('pointerdown', stop, true);
    return () => { cancelAnimationFrame(raf); clearTimeout(t); window.removeEventListener('pointerdown', stop, true); stopSfx(); };
  }, [route]);
  useEffect(() => { if (route === 'OnboardingBg') preloadScreen('Home', phone); }, [route, phone]);

  const go = useCallback((s: string) => {
    if (!/^[A-Za-z]+$/.test(s)) return;
    if (s === readHash()) setNonce((n) => n + 1); // same screen again: start it fresh
    else location.hash = '/' + s;
  }, []);

  const now = new Date();
  const p = currentProfile();
  const vals = useMemo(() => {
    const k = p?.char || 'pento';
    return {
      profileName: p?.name || '',
      profileNo: Math.min(profiles().length + 1, MAX_PROFILES),
      charName: CHARS[k].name,
      charInner: CHARS[k].inner,
      hatDy: HAT_DY[k] || 0,
      charIcon: <CharIcon k={k} w={phone ? 22 : 36} h={phone ? 31 : 51} />,
      openProfiles: () => setSheet(true),
      todayMD: `${now.getMonth() + 1}월 ${now.getDate()}일`,
      todayW: W[now.getDay()],
    };
  }, [p?.id, p?.name, p?.char, phone, rev, now.getDate()]); // eslint-disable-line react-hooks/exhaustive-deps

  // "Village" = the home screen already arrived in the number village (back from the bakery, the tower or the writing workshop)
  const isVillage = route === 'Village';
  const hooks = useMemo(() => hooksFor(isVillage ? 'Home' : route, { go, enter: enterFromBlank, onProfile: () => setRev((r) => r + 1) }), [route, isVillage, go, enterFromBlank, ready]); // ready: saved progress is loaded
  const Screen = ready ? screenFor(isVillage ? 'Home' : route, phone) : null;
  const init = isVillage ? { sub: 'ma', trip: true, leave: true, arrive: true } : undefined;
  // 마을로 '돌아온' 경우(빵집·연못 등에서 뒤로): 배·기차 도착 장면과 '도착했어!'는 빼고 바로 '어디로 갈까?' (index.css .vback)
  const vback = isVillage || (/Village$/.test(route) && tripIn.current !== route);
  useEffect(() => { if (route !== tripIn.current) tripIn.current = ''; }, [route]); // 마을에서 다른 곳으로 가면 다음엔 '돌아온' 것
  const routeGo = (s: string) => go(s === 'Home' && /^Subject/.test(route) ? 'Village' : s);

  return (
    <AppVals.Provider value={vals}>
      <Stage scale={scale} d={d} phone={phone}>
        <div className={vback ? 'vback' : undefined} style={{ opacity: shown ? 1 : 0, transition: `opacity ${fadeMs}ms ease` }}>
        <Suspense fallback={null}>
          {Screen ? <Screen key={route + String(phone) + nonce + (route === 'Home' ? p?.id : '')} go={routeGo} init={init} phone={phone} {...hooks} /> : null}
        </Suspense>
        </div>
        {route === 'SplashDesk' && (
          <div role="button" aria-label="시작하기" onClick={leaveSplash} style={{ position: 'absolute', inset: 0, cursor: 'pointer' }} />
        )}
        {sheet && (
          <ProfileSheet
            list={profiles()}
            currentId={p?.id || null}
            onClose={() => setSheet(false)}
            onPick={async (id) => { await selectProfile(id); setSheet(false); setRev((r) => r + 1); go('Home'); }}
            onNew={() => { setSheet(false); go('OnboardingBg'); }}
          />
        )}
      </Stage>
      {portrait && <RotateHint />}
    </AppVals.Provider>
  );
}
