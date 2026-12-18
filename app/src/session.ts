// What the child picked on the subject screen, read by the problem screen.
type Pick = { unit: number; level: number } | null;
import type { SetResult } from './store';
/** clear: the set just finished, for the reward screen; shelfSel: friend to show first on the shelf */
export const session: { op: Pick; think: Pick; clear: SetResult | null; shelfSel: string | null } = { op: null, think: null, clear: null, shelfSel: null };
