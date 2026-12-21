// 글씨 공방 문제 세트 (레벨마다 10문제).
// 1 점선 따라쓰기 0~9 차례로 · 2 화살표 보고 쓰기 0~9 섞어서 · 3 혼자 쓰기(잠깐 보고) · 4 빵 세고 쓰기 1~9 · 5 수 기차 빈칸(10~20, 두 자리를 한 칸씩)
export type WMode = 'trace' | 'arrow' | 'free';
export type WProblem = {
  level: number;
  mode: WMode;
  /** 써야 할 숫자들 (두 자리 수면 두 개, 한 칸씩) */
  digits: number[];
  /** 레벨 4: 빵 개수 / 레벨 5: 기차 숫자들(빈칸은 '?') */
  count?: number;
  train?: string[];
  /** 레벨 3: 처음에 흐린 숫자를 잠깐 보여 줌 */
  peek?: boolean;
};

const shuffle = <T,>(a: T[]) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const D10 = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

export function makeWriteSet(level: number): WProblem[] {
  if (level === 0) return D10.map((d) => ({ level, mode: 'trace', digits: [d] }));
  if (level === 1) return shuffle(D10).map((d) => ({ level, mode: 'arrow', digits: [d] }));
  if (level === 2) return shuffle(D10).map((d) => ({ level, mode: 'free', digits: [d], peek: true }));
  if (level === 3) {
    const ns = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    ns.push(1 + Math.floor(Math.random() * 9));
    for (let i = 1; i < ns.length; i++) if (ns[i] === ns[i - 1]) { const k = (i + 3) % ns.length; [ns[i], ns[k]] = [ns[k], ns[i]]; }
    return ns.map((n) => ({ level, mode: 'free', digits: [n], count: n }));
  }
  // 레벨 5: 10부터 시작하는 수 기차 네 칸 중 하나(첫 칸은 빼고)가 빈칸
  const out: WProblem[] = [];
  const seen = new Set<number>();
  let guard = 0;
  while (out.length < 10 && guard++ < 200) {
    const s = 10 + Math.floor(Math.random() * 8); // 10..17 → 마지막 칸 최대 20
    const hole = 1 + Math.floor(Math.random() * 3);
    const ans = s + hole;
    if (seen.has(ans) && guard < 120) continue;
    seen.add(ans);
    const train = [0, 1, 2, 3].map((i) => (i === hole ? '?' : String(s + i)));
    out.push({ level, mode: 'free', digits: String(ans).split('').map(Number), train });
  }
  return out;
}

export const answerOf = (p: WProblem) => Number(p.digits.join(''));
