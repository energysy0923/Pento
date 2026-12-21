// Shown over everything when a phone is held upright: Pento turns a little phone on its side.
// The app stays mounted underneath, so turning the phone back carries on exactly where it was.
import { useEffect } from 'react';
import { CHARS } from './chars';
import './rotate.css';

/** Android (installed or full screen) can be held in landscape; everywhere else this quietly fails. */
function tryLock() {
  const o = screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> };
  try { o?.lock?.('landscape').catch(() => { /* not allowed here */ }); } catch { /* not supported */ }
}

const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.userAgent.includes('Macintosh') && navigator.maxTouchPoints > 1);
const isFull = () => !!document.fullscreenElement || matchMedia('(display-mode: fullscreen)').matches;

/**
 * Touch Android (phones and Galaxy Tabs): a home-screen shortcut can still show the status and navigation bars,
 * so on a touch we ask for full screen, then hold landscape. iPhone/iPad and desktops are left alone.
 * Nothing here stops the touch itself, so buttons work as usual; leaving full screen (back key) and touching again asks once more.
 */
export function useLandscapeLock() {
  useEffect(() => {
    tryLock();
    const touchAndroidish = matchMedia('(pointer: coarse)').matches && !isIOS() && !!document.documentElement.requestFullscreen;
    if (!touchAndroidish) return;
    let asking = false;
    const onUp = () => {
      if (asking || isFull()) return;
      asking = true;
      document.documentElement.requestFullscreen({ navigationUI: 'hide' })
        .then(tryLock)
        .catch(() => { /* not allowed here */ })
        .finally(() => { asking = false; });
    };
    window.addEventListener('pointerup', onUp, { passive: true });
    return () => window.removeEventListener('pointerup', onUp);
  }, []);
}

const PHONE_SVG = `
<rect x="-34" y="-62" width="68" height="124" rx="14" fill="#5B6BD6"/>
<rect x="-34" y="-62" width="68" height="124" rx="14" fill="none" stroke="#7F8CF0" stroke-width="3" opacity=".7"/>
<rect x="-27" y="-50" width="54" height="98" rx="7" fill="#DDF1FF"/>
<circle cx="-11" cy="-30" r="8" fill="#FFD45E"/>
<path d="M-27 34 Q-10 14 4 26 Q16 16 27 28 V48 H-27 Z" fill="#A6D84A"/>
<path d="M-20 -44 Q-12 -48 -4 -46" stroke="#FFFFFF" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".9"/>
<rect x="-8" y="52" width="16" height="4" rx="2" fill="#3E4BAE"/>`;

export function RotateHint() {
  const p = CHARS.pento;
  return (
    <div className="rot" role="alert" aria-label="휴대폰을 가로로 돌려 주세요">
      <div className="rot-dots" aria-hidden="true" />
      <div className="rot-scene" aria-hidden="true">
        <svg className="rot-pento" viewBox={p.viewBox} width="150" height="212" dangerouslySetInnerHTML={{ __html: p.inner }} />
        <svg className="rot-arc" viewBox="-80 -80 160 160" width="190" height="190">
          <path d="M-58 -30 A66 66 0 0 1 30 -60" fill="none" stroke="#FF9A2E" strokeWidth="7" strokeLinecap="round" strokeDasharray="2 14" />
          <path d="M22 -72 L36 -58 L16 -50" fill="none" stroke="#FF9A2E" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <svg className="rot-phone" viewBox="-70 -70 140 140" width="150" height="150" dangerouslySetInnerHTML={{ __html: PHONE_SVG }} />
        <span className="rot-spark s1" />
        <span className="rot-spark s2" />
        <span className="rot-spark s3" />
      </div>
      <p className="rot-t">가로로 돌려 줘!</p>
      <p className="rot-p">휴대폰을 옆으로 눕히면 바로 이어서 할 수 있어</p>
    </div>
  );
}
