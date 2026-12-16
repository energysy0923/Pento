// Draws a fixed-size design (1180x820 tablet or 844x390 phone) scaled to fit the window.
import { useEffect, useState, type ReactNode } from 'react';

export const PAD = { w: 1180, h: 820 };
export const PHONE = { w: 844, h: 390 };

function read() {
  const w = window.innerWidth, h = window.innerHeight;
  const phone = w / h > 1.75; // wide, short screens use the phone-landscape design
  const d = phone ? PHONE : PAD;
  return { phone, scale: Math.min(w / d.w, h / d.h), d };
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
