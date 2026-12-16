import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { Stage, useLayout } from './Stage';
import { screenFor } from './screens/registry';
import { AppVals } from './dc/runtime';
import { currentProfile, loadStore, profiles } from './store';
import { hooksFor } from './flow';

const isVillageRoute = (r: string) => r === 'Village';
const readHash = () => decodeURIComponent(location.hash.replace(/^#\/?/, ''));
const W = ['일', '월', '화', '수', '목', '금', '토'];

export default function App() {
  const { phone, scale, d } = useLayout();
  const [ready, setReady] = useState(false);
  const [route, setRoute] = useState(readHash);
  const [nonce, setNonce] = useState(0);
  const [, setRev] = useState(0);

  useEffect(() => {
    loadStore().then(() => {
      if (!currentProfile()) setRoute('OnboardingBg');
      else if (!readHash()) setRoute('Home');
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
  const vals = useMemo(() => ({
    profileName: p?.name || '',
    profileNo: Math.min(profiles().length + 1, 3),
    todayMD: `${now.getMonth() + 1}월 ${now.getDate()}일`,
    todayW: W[now.getDay()],
  }), [p?.id, p?.name, now.getDate()]); // eslint-disable-line react-hooks/exhaustive-deps

  const hooks = useMemo(() => hooksFor(isVillageRoute(route) ? 'Home' : route, { go, onProfile: () => setRev((r) => r + 1) }), [route, go]);
  // "Village" = the home screen already arrived in the number village (back from the bakery or the tower)
  const isVillage = route === 'Village';
  const Screen = ready ? screenFor(isVillage ? 'Home' : route, phone) : null;
  const init = isVillage ? { sub: 'ma', trip: true, leave: true, arrive: true } : undefined;
  const routeGo = (s: string) => go(s === 'Home' && /^Subject/.test(route) ? 'Village' : s);
  return (
    <AppVals.Provider value={vals}>
      <Stage scale={scale} d={d} phone={phone}>
        <Suspense fallback={null}>
          {Screen ? <Screen key={route + String(phone) + nonce} go={routeGo} init={init} {...hooks} /> : null}
        </Suspense>
      </Stage>
    </AppVals.Provider>
  );
}
