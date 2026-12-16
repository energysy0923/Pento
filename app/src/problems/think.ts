// 퍼즐 탑 (사고력) problem generator. Every problem: a question, a picture, 2–4 choices drawn as pictures.
import { makeChoices, type Seg } from './op.ts';
export type { Seg };

export const THINK_UNITS = ['패턴', '비교와 분류', '공간 감각', '논리 퍼즐', '시계 읽기', '시간 알기'];
/** units that have problems now; the rest say "곧 만나요" */
export const THINK_READY = [0, 1, 4];

export type ShapeKey = 'circ' | 'tri' | 'sq' | 'star' | 'heart';
export type ColorKey = 'pink' | 'blue' | 'yellow' | 'green' | 'purple' | 'orange';
export const SHAPE_NAME: Record<ShapeKey, string> = { circ: '동그라미', tri: '세모', sq: '네모', star: '별', heart: '하트' };
export const COLOR_NAME: Record<ColorKey, string> = { pink: '분홍', blue: '파랑', yellow: '노랑', green: '초록', purple: '보라', orange: '주황' };
const SHAPES: ShapeKey[] = ['circ', 'tri', 'sq', 'star', 'heart'];
const COLORS: ColorKey[] = ['pink', 'blue', 'yellow', 'green', 'purple', 'orange'];

export type Thing =
  | { k: 'shape'; s: ShapeKey; c: ColorKey }
  | { k: 'num'; n: number }
  | { k: 'time'; h: number; m: number }   // written time, e.g. 3시 30분
  | { k: 'clock'; h: number; m: number }  // a clock face
  | { k: 'text'; t: string }
  | { k: 'pencil'; len: number; c: ColorKey } // len 2..7
  | { k: 'ball'; size: number; c: ColorKey }  // size 2..7
  | { k: 'blob'; cells: [number, number][]; c: ColorKey };

export type ThinkPic =
  | { t: 'track'; items: (Thing | null)[] }
  | { t: 'lineup'; items: Thing[] }
  | { t: 'seesaw'; a: Thing; b: Thing; heavy: 0 | 1 }
  | { t: 'scatter'; items: Thing[] }
  | { t: 'clock'; h: number; m: number }
  | { t: 'clocks'; a: [number, number]; b: [number, number] }
  | { t: 'label'; text: string };

export type ThinkProblem = {
  unit: number; level: number;
  q: Seg[];
  pic: ThinkPic;
  choices: Thing[];
  answer: number; // index into choices
  hint: string;
};
type Gen = Omit<ThinkProblem, 'unit' | 'level'>;

const ri = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
const pick = <T,>(xs: readonly T[]) => xs[Math.floor(Math.random() * xs.length)];
const shuffle = <T,>(xs: T[]) => { const a = [...xs]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const take = <T,>(xs: readonly T[], n: number) => shuffle([...xs]).slice(0, n);
/** 은/는, 을/를 … chosen by the last syllable */
export const josa = (w: string, withBatchim: string, without: string) => {
  const last = w[w.length - 1];
  if (/[0-9]/.test(last)) return '01368'.includes(last) ? withBatchim : without; // 영 일 삼 육 칠 팔
  const c = w.charCodeAt(w.length - 1) - 0xac00;
  return c >= 0 && c < 11172 && c % 28 ? withBatchim : without;
};

export const same = (a: Thing, b: Thing) => JSON.stringify(a) === JSON.stringify(b);

/** shuffle the choices and remember where the right one went */
function withAnswer(right: Thing, others: Thing[], keepOrder = false): { choices: Thing[]; answer: number } {
  const uniq: Thing[] = [];
  for (const o of others) if (!same(o, right) && !uniq.some((u) => same(u, o))) uniq.push(o);
  const choices = keepOrder ? [right, ...uniq] : shuffle([right, ...uniq]);
  return { choices, answer: choices.findIndex((c) => same(c, right)) };
}

export function thingName(t: Thing): string {
  switch (t.k) {
    case 'shape': return `${COLOR_NAME[t.c]} ${SHAPE_NAME[t.s]}`;
    case 'num': return String(t.n);
    case 'time': case 'clock': return timeText(t.h, t.m);
    case 'text': return t.t;
    case 'pencil': return `${COLOR_NAME[t.c]} 연필`;
    case 'ball': return `${COLOR_NAME[t.c]} 공`;
    case 'blob': return `${COLOR_NAME[t.c]} 조각 ${t.cells.length}칸`;
  }
}
export const timeText = (h: number, m: number) => (m ? `${h}시 ${m}분` : `${h}시`);

// ------------------------------------------------------------------ 패턴
const sh = (s: ShapeKey, c: ColorKey): Thing => ({ k: 'shape', s, c });
function pattern(level: number): Gen {
  if (level === 3) {
    // numbers growing by a rule
    const step = pick([1, 2, 2, 3, 5, 10]), a = step === 10 ? ri(1, 5) * 10 : ri(1, 10), n = 5;
    const seq = Array.from({ length: n }, (_, i) => a + i * step), ans = a + n * step;
    const nums = makeChoices(ans, [ans + 1, ans - 1, ans + step, ans - step]).filter((x) => x !== ans).slice(0, 3);
    return { q: ['규칙을 찾아 ? 자리에 올 수를 골라 보세요.'],
      pic: { t: 'track', items: [...seq.map((x) => ({ k: 'num', n: x }) as Thing), null] },
      ...withAnswer({ k: 'num', n: ans }, nums.map((x) => ({ k: 'num', n: x }) as Thing)), hint: `${step}씩 커지고 있어!` };
  }
  // shape patterns
  const unitLen = level === 0 ? pick([2, 2, 3]) : level === 1 ? 3 : level === 2 ? pick([2, 3]) : 3;
  const shapes = take(SHAPES, 3), colors = take(COLORS, 3);
  let core: Thing[];
  if (level === 0) {
    // AB, AAB or ABB with two shapes, each with its own colour
    const [A, B] = [sh(shapes[0], colors[0]), sh(shapes[1], colors[1])];
    core = unitLen === 2 ? [A, B] : pick([[A, A, B], [A, B, B]]);
  } else if (level === 2) {
    // same shape can come in two colours: colour and shape both matter
    const s = shapes[0], s2 = shapes[1];
    core = unitLen === 2 ? [sh(s, colors[0]), sh(s, colors[1])] : [sh(s, colors[0]), sh(s2, colors[0]), sh(s2, colors[1])];
  } else {
    core = [0, 1, 2].map((i) => sh(shapes[i], colors[i]));
  }
  const len = core.length * 2 + 1 + (core.length === 2 ? 1 : 0); // shown items + the blank
  const full = Array.from({ length: len }, (_, i) => core[i % core.length]);
  // blank at the end, or (level 5) somewhere in the middle
  const miss = level === 4 ? ri(1, len - 2) : len - 1;
  const ans = full[miss];
  const items: (Thing | null)[] = full.map((t, i) => (i === miss ? null : t));
  const pool: Thing[] = [...core];
  if (ans.k === 'shape') {
    pool.push(sh(ans.s, pick(COLORS.filter((c) => c !== ans.c))), sh(pick(SHAPES.filter((s) => !shapes.includes(s))), ans.c));
  }
  const others = shuffle(pool.filter((t) => !same(t, ans))).slice(0, level === 0 ? 2 : 3);
  const hint = level === 0 ? `${thingName(core[0]).split(' ')[1]} 다음엔 뭐였지?` : level === 2 ? '모양과 색을 함께 봐!' : level === 4 ? '앞뒤를 보고 규칙을 찾아봐!' : '되풀이되는 묶음을 찾아봐!';
  return { q: [level === 4 ? '빈 곳에 올 모양을 골라 보세요.' : '규칙을 찾아 ? 자리에 올 모양을 골라 보세요.'], pic: { t: 'track', items }, ...withAnswer(ans, others), hint };
}

// ------------------------------------------------------------------ 비교와 분류
function polyomino(n: number): [number, number][] {
  // n connected cells inside a 4x3 grid
  const cells: [number, number][] = [[ri(0, 3), ri(0, 2)]];
  while (cells.length < n) {
    const [x, y] = pick(cells), [dx, dy] = pick([[1, 0], [-1, 0], [0, 1], [0, -1]] as const), nx = x + dx, ny = y + dy;
    if (nx < 0 || nx > 3 || ny < 0 || ny > 2 || cells.some(([a, b]) => a === nx && b === ny)) continue;
    cells.push([nx, ny]);
  }
  return cells;
}
function compare(level: number): Gen {
  if (level === 0) {
    const cols = take(COLORS, 3), sizes = take([2, 3, 4, 5, 6, 7], 3), big = Math.random() < 0.5;
    const pencil = Math.random() < 0.5;
    const items: Thing[] = sizes.map((v, i) => (pencil ? { k: 'pencil', len: v, c: cols[i] } : { k: 'ball', size: v, c: cols[i] }));
    const target = items[sizes.indexOf(big ? Math.max(...sizes) : Math.min(...sizes))];
    const word = pencil ? (big ? '가장 긴 연필' : '가장 짧은 연필') : (big ? '가장 큰 공' : '가장 작은 공');
    return { q: [`${word}은 어느 것일까요?`], pic: { t: 'lineup', items }, choices: items, answer: items.indexOf(target), hint: pencil ? '끝을 맞춰서 비교해 봐!' : '크기를 잘 비교해 봐!' };
  }
  if (level === 1) {
    if (Math.random() < 0.5) {
      const [s1, s2] = take(SHAPES, 2), [c1, c2] = take(COLORS, 2), heavy = ri(0, 1) as 0 | 1, ask = Math.random() < 0.6;
      const a = sh(s1, c1), b = sh(s2, c2), items = [a, b];
      const target = ask ? items[heavy] : items[1 - heavy];
      return { q: [ask ? '더 무거운 것은 어느 것일까요?' : '더 가벼운 것은 어느 것일까요?'], pic: { t: 'seesaw', a, b, heavy }, choices: items, answer: items.indexOf(target), hint: '무거운 쪽이 아래로 내려가!' };
    }
    const n1 = ri(3, 8); let n2 = ri(3, 8); while (Math.abs(n1 - n2) < 2) n2 = ri(3, 8);
    const [c1, c2] = take(COLORS, 2), items: Thing[] = [{ k: 'blob', cells: polyomino(n1), c: c1 }, { k: 'blob', cells: polyomino(n2), c: c2 }];
    const wide = Math.random() < 0.6, idx = (n1 > n2) === wide ? 0 : 1;
    return { q: [wide ? '더 넓은 것은 어느 것일까요?' : '더 좁은 것은 어느 것일까요?'], pic: { t: 'lineup', items }, choices: items, answer: idx, hint: '칸이 몇 개인지 세어 봐!' };
  }
  if (level === 2) {
    // odd one out by one rule
    if (Math.random() < 0.5) {
      const s = pick(SHAPES), odd = pick(SHAPES.filter((x) => x !== s)), cols = take(COLORS, 4);
      const items = shuffle([sh(odd, cols[3]), ...cols.slice(0, 3).map((c) => sh(s, c))]);
      return { q: ['모양이 다른 하나는 어느 것일까요?'], pic: { t: 'lineup', items }, choices: items, answer: items.findIndex((t) => t.k === 'shape' && t.s === odd), hint: '색 말고 모양을 봐!' };
    }
    const c = pick(COLORS), odd = pick(COLORS.filter((x) => x !== c)), shs = take(SHAPES, 4);
    const items = shuffle([sh(shs[3], odd), ...shs.slice(0, 3).map((s) => sh(s, c))]);
    return { q: ['색이 다른 하나는 어느 것일까요?'], pic: { t: 'lineup', items }, choices: items, answer: items.findIndex((t) => t.k === 'shape' && t.c === odd), hint: '모양 말고 색을 봐!' };
  }
  // scatter of shapes in two shapes x two colours
  const [s1, s2] = take(SHAPES, 2), [c1, c2] = take(COLORS, 2);
  const total = ri(7, 10), items: Thing[] = [];
  for (let i = 0; i < total; i++) items.push(sh(pick([s1, s2]), pick([c1, c2])));
  if (level === 3) {
    const ts = pick([s1, s2]), tc = pick([c1, c2]);
    if (!items.some((t) => t.k === 'shape' && t.s === ts && t.c === tc)) items[0] = sh(ts, tc);
    const ans = items.filter((t) => t.k === 'shape' && t.s === ts && t.c === tc).length;
    const nums = makeChoices(ans).filter((x) => x !== ans).slice(0, 3);
    return { q: [`${COLOR_NAME[tc]}색 ${SHAPE_NAME[ts]}${josa(SHAPE_NAME[ts], '은', '는')} 몇 개일까요?`], pic: { t: 'scatter', items: shuffle(items) },
      ...withAnswer({ k: 'num', n: ans }, nums.map((n) => ({ k: 'num', n }) as Thing)), hint: '색과 모양이 둘 다 맞아야 해!' };
  }
  // level 5: sort by shape and compare the counts
  let a = items.filter((t) => t.k === 'shape' && t.s === s1).length;
  while (a * 2 === total || a === 0 || a === total) { items[ri(0, total - 1)] = sh(pick([s1, s2]), pick([c1, c2])); a = items.filter((t) => t.k === 'shape' && t.s === s1).length; }
  const more = a > total - a ? s1 : s2, less = more === s1 ? s2 : s1, diff = Math.abs(a - (total - a));
  const nums = makeChoices(diff).filter((x) => x !== diff).slice(0, 3);
  return { q: [`${SHAPE_NAME[more]}${josa(SHAPE_NAME[more], '은', '는')} ${SHAPE_NAME[less]}보다 몇 개 더 많을까요?`], pic: { t: 'scatter', items: shuffle(items) },
    ...withAnswer({ k: 'num', n: diff }, nums.map((n) => ({ k: 'num', n }) as Thing)), hint: '모양끼리 나누어 세어 봐!' };
}

// ------------------------------------------------------------------ 시계 읽기
const wrapH = (h: number) => ((h - 1 + 12) % 12) + 1;
function clockRead(level: number): Gen {
  if (level === 4) {
    // elapsed time
    if (Math.random() < 0.6) {
      const h1 = ri(1, 8), d = ri(1, 4), h2 = h1 + d;
      const opts = [1, 2, 3, 4, 5].filter((x) => x !== d).slice(0, 3);
      return { q: ['시작한 시각과 끝난 시각이에요. 몇 시간 걸렸을까요?'], pic: { t: 'clocks', a: [h1, 0], b: [h2, 0] },
        ...withAnswer({ k: 'text', t: `${d}시간` }, opts.map((x) => ({ k: 'text', t: `${x}시간` }) as Thing)), hint: '긴바늘이 한 바퀴 돌면 1시간!' };
    }
    const h1 = ri(1, 10), m = pick([10, 20, 30, 40]), opts = [10, 20, 30, 40, 50, 60].filter((x) => x !== m);
    return { q: ['시작한 시각과 끝난 시각이에요. 몇 분 걸렸을까요?'], pic: { t: 'clocks', a: [h1, 0], b: [h1, m] },
      ...withAnswer({ k: 'text', t: `${m}분` }, take(opts, 3).map((x) => ({ k: 'text', t: `${x}분` }) as Thing)), hint: '긴바늘이 움직인 만큼 세어 봐!' };
  }
  const h = ri(1, 12);
  const m = level === 0 ? 0 : level === 1 ? 30 : level === 2 ? pick([5, 10, 15, 20, 25, 35, 40, 45, 50, 55]) : (() => { let x = ri(1, 59); while (x % 5 === 0) x = ri(1, 59); return x; })();
  // believable misreadings
  const wrong: [number, number][] = [];
  if (level === 0) wrong.push([wrapH(h + 1), 0], [wrapH(h - 1), 0], [wrapH(h + 6), 0]);
  if (level === 1) wrong.push([h, 0], [wrapH(h + 1), 30], [wrapH(h + 1), 0]);
  if (level === 2) wrong.push([h, m / 5], [wrapH(h + 1), m], [h, m + 5 < 60 ? m + 5 : m - 5]);
  if (level === 3) wrong.push([h, m + 1 < 60 ? m + 1 : m - 2], [h, m - 1 > 0 ? m - 1 : m + 2], [wrapH(h + 1), m], [h, m + 5 < 60 ? m + 5 : m - 5]);
  const hint = level === 0 ? '짧은바늘이 가리키는 수를 봐!' : level === 1 ? '긴바늘이 6을 가리키면 30분!' : level === 2 ? '긴바늘이 한 칸 가면 5분!' : '작은 눈금 하나가 1분이야!';
  const toClock = Math.random() < 0.4 && level < 3; // sometimes: read the words, pick the clock
  const kind = toClock ? 'clock' : 'time';
  const right: Thing = { k: kind, h, m };
  const others = take(wrong.filter(([wh, wm]) => wm >= 0 && wm < 60 && wh >= 1), 3).map(([wh, wm]) => ({ k: kind, h: wh, m: wm }) as Thing);
  if (toClock) return { q: [timeText(h, m) + josa(timeText(h, m), '을', '를') + ' 나타내는 시계는 어느 것일까요?'], pic: { t: 'label', text: timeText(h, m) }, ...withAnswer(right, others), hint };
  return { q: [level === 0 ? '시계가 가리키는 시각은 몇 시일까요?' : '시계가 가리키는 시각은 몇 시 몇 분일까요?'], pic: { t: 'clock', h, m }, ...withAnswer(right, others), hint };
}

const GENS: Record<number, (level: number) => Gen> = { 0: pattern, 1: compare, 4: clockRead };

export function makeThinkSet(unit: number, level: number, n = 10): ThinkProblem[] {
  const gen = GENS[unit] || pattern;
  const out: ThinkProblem[] = [];
  let guard = 0;
  while (out.length < n && guard++ < 400) {
    const p = { unit, level, ...gen(level) };
    if (p.answer < 0 || p.choices.length < 2) continue;
    const key = JSON.stringify([p.q, p.pic]);
    if (out.some((o) => JSON.stringify([o.q, o.pic]) === key) && guard < 300) continue;
    out.push(p);
  }
  return out;
}

export const thinkSay = (p: ThinkProblem) => p.q.map((s) => (typeof s === 'string' ? s : String(s.n))).join('').replace(/ \? /g, ' 물음표 ');
