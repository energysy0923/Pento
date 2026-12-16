import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { Stage, useLayout } from './Stage';
import { screenFor } from './screens/registry';
import { AppVals } from './dc/runtime';
import { currentProfile, loadStore, MAX_PROFILES, profiles, selectProfile } from './store';
import { hooksFor } from './flow';
import { CharIcon, HAT_DY } from './CharIcon';
import { CHARS } from './chars';
import { ProfileSheet } from './ProfileSheet';

// "#/Screen?x=1" — the part after ? is for testing only
const readHash = () => decodeURIComponent(location.hash.replace(/^#\/?/, '')).split('?')[0];
const W = ['일', '월', '화', '수', '목', '금', '토'];

export default function App() {
  const { phone, scale, d } = useLayout();
  const [ready, setReady] = useState(false);
  const [route, setRoute] = useState(readHash);
  const [nonce, setNonce] = useState(0);
  const [rev, setRev] = useState(0);
  const [sheet, setSheet] = useState(false);

  useEffect(() => {
    loadStore().then(() => {
      if (!currentProfile()) setRoute('OnboardingBg');
      else if (!readHash() || (readHash() === 'OnboardingBg' && profiles().length >= MAX_PROFILES)) setRoute('Home');
      setReady(true);
    });
    const on = () => setRoute(readHash() || 'Home');
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);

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

  // "Village" = the home screen already arrived in the number village (back from the bakery or the tower)
  const isVillage = route === 'Village';
  const hooks = useMemo(() => hooksFor(isVillage ? 'Home' : route, { go, onProfile: () => setRev((r) => r + 1) }), [route, isVillage, go]);
  const Screen = ready ? screenFor(isVillage ? 'Home' : route, phone) : null;
  const init = isVillage ? { sub: 'ma', trip: true, leave: true, arrive: true } : undefined;
  const routeGo = (s: string) => go(s === 'Home' && /^Subject/.test(route) ? 'Village' : s);

  return (
    <AppVals.Provider value={vals}>
      <Stage scale={scale} d={d} phone={phone}>
        <Suspense fallback={null}>
          {Screen ? <Screen key={route + String(phone) + nonce + (route === 'Home' ? p?.id : '')} go={routeGo} init={init} phone={phone} {...hooks} /> : null}
        </Suspense>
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
    </AppVals.Provider>
  );
}
