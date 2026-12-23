// What the child picked on the subject screen, read by the problem screen.
type Pick = { unit: number; level: number } | null;
import type { SetResult } from './store';
/** clear: the set just finished, for the reward screen; shelfSel: friend to show first on the shelf */
/** write: 글씨 공방 level picked; wrFresh: friends met for the first time in the set just finished; wrDigits: digits written in it */
/** hjUnit: 한자 연못에서 고른 단원; hjFresh: 도장 화면에서 처음 익힌 한자인지; hjShop: 만두 가게 메뉴(0 낱말, 1 합체); hjReviewed: 이번 실행에서 복습을 이미 보여 줌 */
export const session: { op: Pick; think: Pick; write: Pick; clear: SetResult | null; shelfSel: string | null;
  /** 퍼즐 도감을 열 때 골라 둘 조각 (줄 = 단원, 칸 = 레벨) */
  puzzleSel: { row: number; col: number } | null; wrFresh: number[]; wrDigits: number[];
  hjUnit: number; hjChar: string | null; hjFresh: boolean; hjShop: number; hjReviewed: boolean;
  /** 한글 마을: hgCons 오늘 익힐 자음, hgFresh 바구니에 새로 들어간 자음, hgStamps 새로 받은 우표, hgWarm 준비 운동에서 본 낱말 */
  hgCons: string | null; hgFresh: string | null; hgStamps: string[]; hgWarm: string[] } = { op: null, think: null, write: null, clear: null, shelfSel: null, puzzleSel: null, wrFresh: [], wrDigits: [], hjUnit: 0, hjChar: null, hjFresh: false, hjShop: 0, hjReviewed: false, hgCons: null, hgFresh: null, hgStamps: [], hgWarm: [] };
