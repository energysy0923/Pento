import { CHARS, type CharKey } from './chars';

/** how far down the chef hat goes on each friend (in the 120x170 drawing) */
export const HAT_DY: Partial<Record<CharKey, number>> = { eraser: 7, glue: 5 };

/** One of the five friends, drawn from the onboarding design. */
export function CharIcon({ k, w, h, className = 'body' }: { k: CharKey; w: number; h: number; className?: string }) {
  const c = CHARS[k] || CHARS.pento;
  return <svg className={className} width={w} height={h} viewBox={c.viewBox} aria-hidden="true" dangerouslySetInnerHTML={{ __html: c.inner }} />;
}
