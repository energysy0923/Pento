// 예전 셈 빵집 생성기 (2026-12-16~12-21). 새 레벨표로 바꾸면서 화면에서는 뺐고, 잎(초1)·나무(초2) 단계에서 다시 쓸 코드.
//  - count L2~L4: 21~50 / 51~99 / 101~999 수 세기 (10개 쟁반·100개 상자)
//  - order L3~L4: 100까지 빈칸, 10씩·100씩 뛰어 세기
//  - add/sub L2~L4: 두 자리 덧셈·뺄셈, 받아올림·받아내림
//  - mul: 곱셈구구 (나무 단계)
import { jo, makeChoices, type OpProblem, type Pic, type Seg } from './op.ts';

const ri = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
const pick = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)];

// ---------------------------------------------------------------- units
export function count(level: number): Omit<OpProblem, 'unit' | 'level'> {
  const range = [[1, 10], [10, 20], [21, 50], [51, 99], [101, 999]][level];
  let n = ri(range[0], range[1]);
  if (level >= 2 && n % 10 === 0) n += n % 100 === 90 || n === 20 ? -ri(1, 9) : ri(1, 9);
  if (level === 0) {
    return { q: ['식빵은 모두 몇 개일까요?'], lead: '식빵 =', answer: n, choices: makeChoices(n),
      pic: n <= 5 ? { t: 'plates', groups: [n] } : { t: 'plates', groups: [Math.ceil(n / 2), Math.floor(n / 2)] }, hint: '식빵을 하나씩 세어 봐!' };
  }
  const h = Math.floor(n / 100), t = Math.floor((n % 100) / 10), o = n % 10;
  const parts: Seg[] = [];
  ([['100개 상자 ', h], ['10개 쟁반 ', t], ['낱개 ', o]] as [string, number][]).filter(([, c]) => c).forEach(([w, c], i) => { if (i) parts.push(', '); parts.push(w, { n: c }, '개'); });
  const q: Seg[] = h ? [...parts, '예요. 모두 몇 개?']
    : o ? ['10개 쟁반 ', { n: t }, '개와 낱개 ', { n: o }, '개가 있어요. 모두 몇 개일까요?'] : ['10개 쟁반이 ', { n: t }, '개 있어요. 모두 몇 개일까요?'];
  return { q, lead: '식빵 =', answer: n, choices: makeChoices(n, [t * 10 + o + (h ? 0 : 1), h * 100 + o * 10 + t]), pic: { t: 'blocks', n },
    hint: h ? '큰 상자부터 세어 봐!' : '10개 쟁반부터 세어 봐!' };
}

export function order(level: number): Omit<OpProblem, 'unit' | 'level'> {
  if (level === 0) {
    const a = ri(1, 9), after = Math.random() < 0.7 || a === 1;
    const ans = after ? a + 1 : a - 1;
    const seq = after ? [a - 1 > 0 ? a - 1 : null, a, null].filter((x, i) => !(i === 0 && x === null)) as (number | null)[] : [null, a, a + 1];
    return { q: [{ n: a }, after ? ' 다음에 오는 수는 무엇일까요?' : ' 바로 앞에 오는 수는 무엇일까요?'], lead: after ? `${a} 다음 수 =` : `${a} 앞의 수 =`,
      answer: ans, choices: makeChoices(ans, [a]), pic: { t: 'line', seq }, hint: '하나, 둘, 셋… 소리 내어 세어 봐!' };
  }
  if (level === 1) {
    const a = ri(2, 19), after = Math.random() < 0.5;
    const ans = after ? a + 1 : a - 1;
    return { q: [{ n: a }, after ? '보다 1 큰 수는 무엇일까요?' : '보다 1 작은 수는 무엇일까요?'], lead: after ? `${a} 다음 수 =` : `${a} 앞의 수 =`,
      answer: ans, choices: makeChoices(ans, [a]), pic: { t: 'line', seq: after ? [a - 1, a, null] : [null, a, a + 1] }, hint: '수를 차례로 세어 봐!' };
  }
  if (level === 2) {
    const a = ri(1, 48);
    return { q: [{ n: a }, jo(a, '과 ', '와 '), { n: a + 2 }, ' 사이에 있는 수는 무엇일까요?'], lead: '사이의 수 =',
      answer: a + 1, choices: makeChoices(a + 1, [a, a + 2]), pic: { t: 'line', seq: [a, null, a + 2] }, hint: '두 수 사이를 찾아봐!' };
  }
  if (level === 3) {
    const a = ri(1, 95), miss = ri(1, 3), seq: (number | null)[] = [a, a + 1, a + 2, a + 3, a + 4];
    const ans = seq[miss] as number; seq[miss] = null;
    return { q: ['빈 곳에 들어갈 수는 무엇일까요?'], lead: '빈 곳의 수 =', answer: ans, choices: makeChoices(ans), pic: { t: 'line', seq }, hint: '1씩 커지고 있어!' };
  }
  const step = pick([10, 100]), a = step === 10 ? ri(10, 95) * 10 : ri(1, 5) * 100, miss = ri(1, 3);
  const seq: (number | null)[] = [0, 1, 2, 3, 4].map((i) => a + i * step);
  const ans = seq[miss] as number; seq[miss] = null;
  return { q: [{ n: step }, '씩 커지고 있어요. 빈 곳에 들어갈 수는?'], lead: '빈 곳의 수 =', answer: ans, choices: choicesStep(ans, step),
    pic: { t: 'line', seq }, hint: `${step}씩 뛰어 세어 봐!` };
}
export function choicesStep(ans: number, step: number) {
  const pool = [ans + 1, ans - 1, ans + step, ans - step, ans + step / 10 || 1].filter((x) => x > 0 && x !== ans);
  const out = [...new Set(pool)].sort(() => Math.random() - 0.5).slice(0, 3);
  return [...out, ans].sort((a, b) => a - b);
}

export function split(level: number): Omit<OpProblem, 'unit' | 'level'> {
  const max = [5, 10, 10, 20, 10][level];
  if (level === 2) return tenMake(ri(1, 9));
  if (level === 4) {
    const total = ri(6, 10), a = ri(1, total - 2), b = ri(1, total - a - 1), c = total - a - b;
    return { q: ['식빵 ', { n: total }, '개를 세 접시에 나눴어요. ', { n: a }, '개, ', { n: b }, '개, 그리고 몇 개?'], lead: `${total} = ${a} + ${b} +`,
      answer: c, choices: makeChoices(c, [a, b]), pic: { t: 'plates', groups: [a, b, c], unknown: 2, tags: [`${a}개`, `${b}개`, '?'] }, hint: '전체에서 하나씩 빼 봐!' };
  }
  const total = ri(level === 3 ? 11 : 2, max), a = ri(1, total - 1), b = total - a;
  if (Math.random() < 0.5) {
    // 가르기
    return { q: ['식빵 ', { n: total }, '개를 두 접시에 나눴어요. 한 접시에 ', { n: a }, '개면 다른 접시에는?'], lead: `${total} = ${a} +`,
      answer: b, choices: makeChoices(b, [a, total]), pic: total <= 20 && a <= 10 && b <= 10 ? { t: 'plates', groups: [a, b], unknown: 1, tags: [`${a}개`, '?'] } : { t: 'cards', nums: [a, null], sym: null, total },
      hint: '전체에서 한 접시를 빼 봐!' };
  }
  // 모으기
  return { q: ['식빵 ', { n: a }, '개와 ', { n: b }, '개를 모으면 모두 몇 개일까요?'], lead: `${a} + ${b} =`,
    answer: total, choices: makeChoices(total, [a, b]), pic: a <= 10 && b <= 10 ? { t: 'plates', groups: [a, b], tags: [`${a}개`, `${b}개`] } : { t: 'cards', nums: [a, b], sym: '+' },
    hint: '두 접시를 합쳐서 세어 봐!' };
}
export function tenMake(a: number): Omit<OpProblem, 'unit' | 'level'> {
  if (Math.random() < 0.5) {
    // 10 가르기: 식빵 10개를 두 접시에
    return { q: ['식빵 ', { n: 10 }, '개를 나눴어요. 한 접시에 ', { n: a }, '개면 다른 접시에는?'], lead: `10 = ${a} +`, answer: 10 - a, choices: makeChoices(10 - a, [a]),
      pic: { t: 'plates', groups: [a, 10 - a], unknown: 1, tags: [`${a}개`, '?'] }, hint: '10개가 되려면 몇 개 더 있어야 할까?' };
  }
  return { q: [{ n: a }, jo(a, '과', '와') + ' 몇을 모으면 ', { n: 10 }, '이 될까요?'], lead: `10 = ${a} +`, answer: 10 - a, choices: makeChoices(10 - a, [a]),
    pic: { t: 'plates', groups: [a, 10 - a], unknown: 1, tags: [`${a}개`, '?'] }, hint: '10개가 되려면 몇 개 더 있어야 할까?' };
}

export function add(level: number): Omit<OpProblem, 'unit' | 'level'> {
  let a = 0, b = 0;
  if (level === 0) { a = ri(1, 9); b = ri(1, 10 - a); }
  else if (level === 1) { a = ri(2, 9); b = ri(Math.max(1, 11 - a), 9); }
  else if (level === 2) { const t = ri(1, 8), o = ri(0, 8); a = t * 10 + o; b = ri(1, 9 - o); }
  else if (level === 3) { const at = ri(1, 7), ao = ri(0, 8); a = at * 10 + ao; b = ri(1, 8 - at) * 10 + ri(0, 9 - ao); }
  else { const ao = ri(2, 9); a = ri(1, 7) * 10 + ao; b = (Math.random() < 0.4 ? 0 : ri(1, 8 - Math.floor(a / 10)) * 10) + ri(10 - ao, 9); }
  const ans = a + b;
  const pic: Pic = a <= 10 && b <= 10 ? { t: 'plates', groups: [a, b], sym: '+', tags: [`${a}개`, `${b}개`] } : { t: 'cards', nums: [a, b], sym: '+' };
  const q: Seg[] = level <= 1 ? ['식빵 ', { n: a }, '개와 식빵 ', { n: b }, '개가 있어요. 모두 몇 개일까요?'] : [{ n: a }, ' 더하기 ', { n: b }, jo(b, '은', '는') + ' 얼마일까요?'];
  const extra = level === 4 ? [ans - 10] : [];
  return { q, lead: `${a} + ${b} =`, answer: ans, choices: makeChoices(ans, extra), pic,
    hint: level <= 1 ? '두 접시를 합치면 몇 개일까?' : level === 4 ? '10이 넘으면 받아올려!' : '일의 자리부터 더해 봐!' };
}

export function sub(level: number): Omit<OpProblem, 'unit' | 'level'> {
  let a = 0, b = 0;
  if (level === 0) { a = ri(2, 10); b = ri(1, a - 1); }
  else if (level === 1) { a = ri(11, 19); b = ri(Math.max(1, a - 10), 9); }
  else if (level === 2) { const t = ri(1, 9), o = ri(1, 9); a = t * 10 + o; b = ri(1, o); }
  else if (level === 3) { const at = ri(2, 9), ao = ri(1, 9); a = at * 10 + ao; b = ri(1, at - 1) * 10 + ri(0, ao); }
  else { const at = ri(2, 9), ao = ri(0, 8); a = at * 10 + ao; b = ri(0, at - 1) * 10 + ri(ao + 1, 9); if (b >= a) b = a - ri(1, 9); }
  const ans = a - b;
  const pic: Pic = a <= 10 ? { t: 'plates', groups: [a], eaten: b, tags: [`${a}개`] } : { t: 'cards', nums: [a, b], sym: '−' };
  const q: Seg[] = level <= 1 ? ['식빵 ', { n: a }, '개 중에서 ', { n: b }, '개를 먹었어요. 몇 개 남았을까요?'] : [{ n: a }, ' 빼기 ', { n: b }, jo(b, '은', '는') + ' 얼마일까요?'];
  return { q, lead: `${a} − ${b} =`, answer: ans, choices: makeChoices(ans, level === 4 ? [ans + 10] : []), pic,
    hint: level <= 1 ? '먹은 식빵을 빼고 세어 봐!' : level === 4 ? '모자라면 10을 빌려 와!' : '일의 자리부터 빼 봐!' };
}

export function mul(level: number): Omit<OpProblem, 'unit' | 'level'> {
  const tables = [[2, 3, 4, 5], [2, 5], [3, 4], [6, 7, 8, 9], [2, 3, 4, 5, 6, 7, 8, 9]][level];
  const k = pick(tables), g = level === 0 ? ri(2, 5) : ri(1, 9);
  const ans = k * g;
  const drawable = k <= 5 && g <= 5;
  const q: Seg[] = level === 0 ? ['한 접시에 식빵이 ', { n: k }, '개씩 ', { n: g }, '접시 있어요. 모두 몇 개?'] : [{ n: k }, ' 곱하기 ', { n: g }, jo(g, '은', '는') + ' 얼마일까요?'];
  const near = [ans + k, ans - k, k * (g + 1), (k + 1) * g].filter((x) => x > 0);
  return { q, lead: `${k} × ${g} =`, answer: ans, choices: makeChoices(ans, near), pic: drawable ? { t: 'plates', groups: Array(g).fill(k), sym: null } : { t: 'cards', nums: [k, g], sym: '×' },
    hint: level === 0 ? `${k}개씩 묶어서 세어 봐!` : `${k}단을 외워 봐!` };
}

/** 예전 단원 이름 순서 그대로: 수 세기, 수의 순서, 가르기·모으기, 덧셈, 뺄셈, 곱셈 */
export const LEGACY = { count, order, split, add, sub, mul };
export const LEGACY_UNITS = ['수 세기', '수의 순서', '가르기·모으기', '덧셈', '뺄셈', '곱셈'];
