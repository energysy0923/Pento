// Glossy candy button style (no outline): white, coral or lilac.
import type { CSSProperties } from 'react';
const TONES: Record<string, [string, string, string, string]> = { // top, bottom, edge, text
  '#FFFFFF': ['#FFFFFF', '#FFF6E8', '#E8D2B4', '#2B3560'],
  '#E8573A': ['#FF9A7A', '#F2663F', '#C94A27', '#FFFFFF'],
  '#3FBF98': ['#7FDDBF', '#35AE89', '#27856A', '#FFFFFF'],
  '#8E7CF0': ['#B9A6FF', '#8E7CF0', '#6A57D6', '#FFFFFF'],
};
export function gbtn(bg: string, h: number): CSSProperties {
  const [a, b, e, t] = TONES[bg] || TONES['#E8573A'];
  return { background: `linear-gradient(180deg, ${a}, ${b})`, color: t, border: 'none', borderRadius: h / 2, boxShadow: `0 ${Math.round(h * 0.1)}px 0 ${e}`,
    textShadow: t === '#FFFFFF' ? '0 2px 0 rgba(0, 0, 0, .15)' : 'none' };
}
