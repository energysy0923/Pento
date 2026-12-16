import { Suspense, useEffect, useState } from 'react';
import { Stage, useLayout } from './Stage';
import { screenFor } from './screens/registry';

const readHash = () => decodeURIComponent(location.hash.replace(/^#\/?/, '')) || 'OnboardingBg';

export default function App() {
  const { phone, scale, d } = useLayout();
  const [route, setRoute] = useState(readHash);
  useEffect(() => {
    const on = () => setRoute(readHash());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  const go = (s: string) => { location.hash = '/' + s; };
  const Screen = screenFor(route, phone);
  return (
    <Stage scale={scale} d={d}>
      <Suspense fallback={null}>
        {Screen ? <Screen key={route + String(phone)} go={go} /> : <div style={{ padding: 40 }}>없는 화면: {route}</div>}
      </Suspense>
    </Stage>
  );
}
