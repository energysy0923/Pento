// What the child picked on the subject screen, read by the problem screen.
type Pick = { unit: number; level: number } | null;
import type { SetResult } from './store';
/** clear: the set just finished, for the reward screen; shelfSel: friend to show first on the shelf */
/** write: 글씨 공방 level picked; wrFresh: friends met for the first time in the set just finished; wrDigits: digits written in it */
export const session: { op: Pick; think: Pick; write: Pick; clear: SetResult | null; shelfSel: string | null; wrFresh: number[]; wrDigits: number[] } = { op: null, think: null, write: null, clear: null, shelfSel: null, wrFresh: [], wrDigits: [] };
