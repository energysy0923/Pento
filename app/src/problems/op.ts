// 셈 빵집 문제: 단원 6개 × 레벨 5개, 한 세트 10문제 (유아 씨앗·새싹 단계, 2026-12-21 새 레벨표).
// 문제 틀은 데이터(./types/bakery.ts)에 있고, ./engine.ts가 그 데이터를 읽어 문제를 만든다.
// 예전 생성기(큰 수·두 자리 셈·곱셈)는 ./opLegacy.ts에 남겨 둠 (잎·나무 단계용, 화면에는 안 나옴).
import { generate } from './engine.ts';
import { BAKERY } from './types/bakery.ts';

/** A word or a highlighted number in the question sentence. */
export type Seg = string | { n: number | string };

/** What the left picture panel shows. */
export type Pic =
  | { t: 'plates'; groups: number[]; sym?: '+' | '×' | null; eaten?: number; tags?: string[]; unknown?: number; total?: number }
  | { t: 'blocks'; n: number }
  | { t: 'line'; seq: (number | null)[] }
  | { t: 'cards'; nums: (number | null)[]; sym: '+' | '−' | '×' | null; total?: number }
  /** 수 줄 뛰기: from에서 n칸 (dir 1 앞으로, -1 뒤로), 눈금 lo~hi */
  | { t: 'jump'; from: number; n: number; dir: 1 | -1; lo: number; hi: number; land?: boolean }
  /** 10칸 쟁반: fill개 채움, add개는 반짝이는 새 빵(쟁반 빈칸부터), loose는 쟁반 밖 낱개, eaten개는 끝에서부터 먹은 빵 */
  | { t: 'tenframe'; fill: number; add?: number; loose?: number; eaten?: number; ask?: 'empty' }
  /** 가르기 나무: top 아래 left·right, null이 물음표 */
  | { t: 'bond'; top: number | null; left: number | null; right: number | null };

export type OpProblem = {
  unit: number;
  level: number;
  q: Seg[];
  lead: string; // the text left of the answer box, e.g. "3 + 4 ="
  answer: number;
  choices: number[];
  pic: Pic;
  hint: string;
  vq?: string; // 녹음 찾는 문장 (빵 이름 바꾸기 전)
  /** bread friend drawn instead of 식빵 (picked on the shelf); missing = 식빵 */
  bread?: string;
};

export const UNITS = ['수 세기', '수의 순서', '1·2 더하기 빼기', '모으기·가르기', '10 만들기', '10 넘는 더하기·빼기'];
/** 진열장 이름표·문제 제목·보상 문구에 쓰는 짧은 이름 */
export const SHORT = ['수 세기', '순서', '더하기 빼기', '모으기 가르기', '10 만들기', '10 넘는 셈']; // 2026-12-21 사용자 결정: 4·5·6 이름 바꿈

/** Korean particle after a number read aloud: 3(삼)과, 2(이)와 … */
export function jo(n: number, withBatchim: string, without: string) {
  const d = n % 10;
  return d === 0 || [1, 3, 6, 7, 8].includes(d) ? withBatchim : without;
}

/** Four choices: the answer and three believable mistakes, smallest first. */
export function makeChoices(ans: number, extra: number[] = [], max = Infinity): number[] {
  const cand = new Set<number>([...extra, ans + 1, ans - 1, ans + 2, ans - 2]);
  if (ans >= 10) [ans + 10, ans - 10].forEach((x) => cand.add(x));
  if (ans >= 12 && ans < 100 && ans % 10 !== Math.floor(ans / 10)) cand.add((ans % 10) * 10 + Math.floor(ans / 10));
  const ok = [...cand].filter((x) => Number.isInteger(x) && x !== ans && x >= 0 && x <= max && (ans > 0 ? x > 0 : true));
  const near = ok.filter((x) => Math.abs(x - ans) <= 2), far = ok.filter((x) => Math.abs(x - ans) > 2);
  const out: number[] = [];
  // at least two near misses, then anything else
  for (const pool of [near, [...far, ...near]]) {
    while (pool.length && out.length < (pool === near ? 2 : 3)) {
      const x = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
      if (!out.includes(x)) out.push(x);
    }
  }
  let k = 3;
  // 모자라면 정답 가까이에서 (범위 안 먼저)
  for (const x of [ans + 3, ans - 3, ans + 4, ans - 4, ans + 5, ans - 5]) if (out.length < 3 && x > 0 && x <= max && !out.includes(x)) out.push(x);
  while (out.length < 3) { if (!out.includes(ans + k)) out.push(ans + k); k++; }
  return [...out, ans].sort((a, b) => a - b);
}

/** 레벨 정의 (단원·레벨 0부터) */
export const levelDef = (unit: number, level: number) => BAKERY.find((d) => d.unit === unit && d.level === level);
/** 과목 화면 레벨 설명 카드 문구 */
export const levelTitle = (unit: number, level: number) => levelDef(unit, level)?.title ?? '';

/** One set of 10 problems for a unit and level (0-based), no problem twice. */
export function makeSet(unit: number, level: number, n = 10): OpProblem[] {
  const def = levelDef(unit, level);
  if (!def) return [];
  const out: OpProblem[] = [];
  const seen = new Map<string, number>();
  for (let tries = 0; out.length < n && tries < 400; tries++) {
    const g = generate(def);
    if (!g) continue;
    const { p, key } = g;
    // 같은 세트에서 같은 문제는 한 번만 (변수 조합이 10개보다 적은 레벨은 다 쓴 뒤 두 번까지)
    const used = seen.get(key) || 0;
    if (used >= 2 || (used && tries < 300)) continue;
    if (p.choices.length !== 4 || new Set(p.choices).size !== 4 || !p.choices.includes(p.answer)) continue;
    seen.set(key, used + 1);
    out.push({ ...p, unit, level });
  }
  return out;
}

export const sayText = (q: Seg[]) => q.map((s) => (typeof s === 'string' ? s : String(s.n))).join('');
