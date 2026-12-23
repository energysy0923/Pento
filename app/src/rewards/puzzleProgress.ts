// 퍼즐 탑에서 모은 조각: 줄 = 단원, 칸 = 레벨. 통과 화면과 퍼즐 도감이 같이 쓴다.
import { isCleared, levelKey, progress } from '../store';
import { COLS, ROWS } from './puzzleArt';

export const pieceOwned = (row: number, col: number) => isCleared('think', row, col);
export const pieceShiny = (row: number, col: number) => !!progress().levels[levelKey('think', row, col)]?.shiny;
export function pieceCount(owned = pieceOwned) {
  let n = 0;
  for (let a = 0; a < ROWS; a++) for (let b = 0; b < COLS; b++) if (owned(a, b)) n++;
  return n;
}
