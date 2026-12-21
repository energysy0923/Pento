// Draws a fixed-size design (1180x820 tablet or 844x390 phone) scaled to fit the window.
import { useEffect, useState, type ReactNode } from 'react';

export const PAD = { w: 1180, h: 820 };
export const PHONE = { w: 844, h: 390 };

const touch = () => matchMedia('(pointer: coarse)').matches;
/** a phone-sized touch screen (short side about 540px or less) */
const smallTouch = () => Math.min(screen.width, screen.height) <= 540 && touch();

function read() {
  const w = window.innerWidth, h = window.innerHeight;
  const small = smallTouch();
  // held upright: keep the phone layout mounted underneath and ask to turn it (RotateHint)
  const portrait = small && h > w;
  // Touch devices pick by the device itself (phone or tablet), so turning it, browser bars or going full screen never swap the layout.
  // Other screens: wide, short windows use the phone-landscape design.
  const phone = touch() ? small : w / h > 1.75;
  const d = phone ? PHONE : PAD;
  const scale = portrait ? Math.min(h / d.w, w / d.h) : Math.min(w / d.w, h / d.h);
  return { phone, portrait, scale, d };
}

export function useLayout() {
  const [s, set] = useState(read);
  useEffect(() => {
    const on = () => set(read());
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  return s;
}

export function Stage({ scale, d, phone, children }: { scale: number; d: { w: number; h: number }; phone: boolean; children: ReactNode }) {
  return (
    <div className="stage-wrap">
      <div className={phone ? "stage phone" : "stage"} style={{ width: d.w, height: d.h, transform: `scale(${scale})` }}>{children}</div>
    </div>
  );
}
