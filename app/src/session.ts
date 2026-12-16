// What the child picked on the subject screen, read by the problem screen.
type Pick = { unit: number; level: number } | null;
export const session: { op: Pick; think: Pick } = { op: null, think: null };
