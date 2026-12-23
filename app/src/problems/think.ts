// 퍼즐 탑 (사고력) problem generator. Every problem: a question, a picture, 2–4 choices drawn as pictures.
import { makeChoices, type Seg } from './op.ts';
export type { Seg };

export const THINK_UNITS = ['패턴', '비교와 분류', '공간 감각', '논리 퍼즐', '시계 읽기', '시간 알기'];
/** units that have problems now; the rest say "곧 만나요" */
export const THINK_READY = [0, 1, 2, 3, 4, 5];

export type ShapeKey = 'circ' | 'tri' | 'sq' | 'star' | 'heart';
export type ColorKey = 'pink' | 'blue' | 'yellow' | 'green' | 'purple' | 'orange';
export const SHAPE_NAME: Record<ShapeKey, string> = { circ: '동그라미', tri: '세모', sq: '네모', star: '별', heart: '하트' };
export const COLOR_NAME: Record<ColorKey, string> = { pink: '분홍', blue: '파랑', yellow: '노랑', green: '초록', purple: '보라', orange: '주황' };
/** 문장에 쓰는 색 이름 ('노랑색·파랑색'은 틀린 말 → 노란색·파란색) */
export const COLOR_WORD: Record<ColorKey, string> = { pink: '분홍색', blue: '파란색', yellow: '노란색', green: '초록색', purple: '보라색', orange: '주황색' };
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
  | { k: 'blob'; cells: [number, number][]; c: ColorKey }
  | { k: 'sky'; p: number }                         // 0 아침 1 낮 2 저녁 3 밤
  | { k: 'tag'; t: string; c: ColorKey }            // a coloured name badge (가, 나)
  | { k: 'poly'; cells: [number, number][]; c: ColorKey }; // a shape made of squares, inside 3 x 3

export type ThinkPic =
  | { t: 'track'; items: (Thing | null)[] }
  | { t: 'lineup'; items: Thing[] }
  | { t: 'seesaw'; a: Thing; b: Thing; heavy: 0 | 1 }
  | { t: 'scatter'; items: Thing[] }
  | { t: 'clock'; h: number; m: number; tag?: string }
  | { t: 'runs'; a: [[number, number], [number, number]]; b: [[number, number], [number, number]] }
  | { t: 'week'; today: number }
  | { t: 'shelf'; cols: number; items: (Thing | null)[] }
  | { t: 'poly'; cells: [number, number][]; c: ColorKey; mirror?: boolean }
  | { t: 'cubes'; h: number[] }
  | { t: 'scales'; pairs: { a: Thing; b: Thing; heavy: 0 | 1 }[] }
  | { t: 'eqs'; rows: { items: Thing[]; sum: number }[] }
  | { t: 'walk'; n: number; start: [number, number]; moves: string; items: { x: number; y: number; t: Thing }[] }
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
    case 'sky': return SKY[t.p];
    case 'tag': return t.t;
    case 'poly': return `${COLOR_NAME[t.c]} 조각`;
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
    return { q: [`${COLOR_WORD[tc]} ${SHAPE_NAME[ts]}${josa(SHAPE_NAME[ts], '은', '는')} 몇 개일까요?`], pic: { t: 'scatter', items: shuffle(items) },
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

// ------------------------------------------------------------------ 시간 알기
export const SKY = ['아침', '낮', '저녁', '밤'];
export const DAYS = ['월', '화', '수', '목', '금', '토', '일'];
const sky = (p: number): Thing => ({ k: 'sky', p });
/** 아침 and 저녁 both have a low sun, so they never sit together among the choices */
const skyOthers = (p: number) => [0, 1, 2, 3].filter((x) => x !== p && !(p === 0 && x === 2) && !(p === 2 && x === 0));
const clk = (h: number, m: number, kind: 'clock' | 'time'): Thing => ({ k: kind, h, m });
function timeKnow(level: number): Gen {
  if (level === 0) {
    const mode = ri(0, 2), p = ri(0, 3);
    if (mode === 0) {
      const qs = ['해가 떠오르는 아침은 어느 그림일까요?', '해가 하늘 높이 뜬 낮은 어느 그림일까요?', '해가 지는 저녁은 어느 그림일까요?', '달과 별이 뜬 밤은 어느 그림일까요?'];
      return { q: [qs[p]], pic: { t: 'label', text: SKY[p] }, ...withAnswer(sky(p), skyOthers(p).map(sky)), hint: ['아침엔 해가 막 떠올라!', '낮엔 해가 제일 높아!', '저녁엔 하늘이 주황빛이야!', '밤엔 달과 별이 떠!'][p] };
    }
    if (mode === 1) {
      return { q: ['하루가 흘러가는 순서예요. ? 에 올 그림은 어느 것일까요?'], pic: { t: 'track', items: [0, 1, 2, 3].map((i) => (i === p ? null : sky(i))) },
        ...withAnswer(sky(p), skyOthers(p).map(sky)), hint: '아침, 낮, 저녁, 밤 순서야!' };
    }
    const nx = (p + 1) % 4;
    return { q: [`${SKY[p]} 다음에 오는 때는 어느 그림일까요?`], pic: { t: 'track', items: [sky(p), null] }, ...withAnswer(sky(nx), skyOthers(nx).map(sky)), hint: '아침, 낮, 저녁, 밤 순서야!' };
  }
  if (level === 1) {
    // n hours later, on the hour: pick the clock
    const d = ri(1, 3), h = ri(1, 12 - d), a = h + d;
    const wrong = [a + 1, a - 1, h - d, a + 2].filter((x) => x >= 1 && x <= 12 && x !== a && x !== h);
    return { q: [`지금은 ${h}시예요. ${d}시간 뒤는 몇 시일까요?`], pic: { t: 'clock', h, m: 0, tag: `${d}시간 뒤` },
      ...withAnswer(clk(a, 0, 'clock'), take(wrong, 3).map((x) => clk(x, 0, 'clock'))), hint: '짧은바늘이 한 칸 가면 1시간!' };
  }
  if (level === 2) {
    if (Math.random() < 0.5) {
      // n hours earlier
      const d = ri(1, 3), h = ri(d + 1, 12), a = h - d;
      const wrong = [h + d, a + 1, a - 1, h].filter((x) => x >= 1 && x <= 12 && x !== a);
      return { q: [`지금은 ${h}시예요. ${d}시간 전은 몇 시였을까요?`], pic: { t: 'clock', h, m: 0, tag: `${d}시간 전` },
        ...withAnswer(clk(a, 0, 'time'), take(wrong, 3).map((x) => clk(x, 0, 'time'))), hint: '시간 전은 거꾸로 세어 봐!' };
    }
    // 30 minutes later
    const h = ri(1, 11), half = Math.random() < 0.5;
    const [ah, am] = half ? [h + 1, 0] : [h, 30];
    const wrong: [number, number][] = half ? [[h, 0], [h + 1, 30], [h, 30]] : [[h, 0], [h + 1, 30], [h + 1, 0]];
    return { q: [`지금은 ${timeText(h, half ? 30 : 0)}${josa(timeText(h, half ? 30 : 0), '이에요', '예요')}. 30분 뒤는 몇 시 몇 분일까요?`], pic: { t: 'clock', h, m: half ? 30 : 0, tag: '30분 뒤' },
      ...withAnswer(clk(ah, am, 'time'), wrong.map(([x, y]) => clk(x, y, 'time'))), hint: '긴바늘이 반 바퀴 돌면 30분!' };
  }
  if (level === 3) {
    // which took longer
    const da = ri(1, 4); let db = ri(1, 4); while (db === da) db = ri(1, 4);
    const ha = ri(1, 12 - da), hb = ri(1, 12 - db), long = Math.random() < 0.6;
    const tags: Thing[] = [{ k: 'tag', t: '가', c: 'pink' }, { k: 'tag', t: '나', c: 'blue' }];
    const idx = (da > db) === long ? 0 : 1;
    return { q: [long ? '가와 나 중에서 더 오래 걸린 것은 어느 것일까요?' : '가와 나 중에서 더 빨리 끝난 것은 어느 것일까요?'],
      pic: { t: 'runs', a: [[ha, 0], [ha + da, 0]], b: [[hb, 0], [hb + db, 0]] }, choices: tags, answer: idx, hint: '몇 시간 걸렸는지 하나씩 세어 봐!' };
  }
  // days of the week
  const today = ri(0, 6), off = pick([1, -1, 2, -2, 3]);
  const ans = (today + off + 7) % 7, word = off === 1 ? '내일은' : off === -1 ? '어제는' : off > 0 ? `${off}일 뒤는` : `${-off}일 전은`;
  const wrong = [ans + 1, ans - 1, (today - off + 14) % 7, today].map((x) => (x + 7) % 7).filter((x) => x !== ans);
  const day = (i: number): Thing => ({ k: 'text', t: DAYS[i] + '요일' });
  return { q: [`오늘은 ${DAYS[today]}요일이에요. ${word} 무슨 요일일까요?`], pic: { t: 'week', today },
    ...withAnswer(day(ans), take([...new Set(wrong)], 3).map(day)), hint: off > 0 ? '오른쪽으로 한 칸씩 세어 봐!' : '왼쪽으로 한 칸씩 세어 봐!' };
}

// ------------------------------------------------------------------ 공간 감각
type Cells = [number, number][];
const norm = (cs: Cells): Cells => { const mx = Math.min(...cs.map((c) => c[0])), my = Math.min(...cs.map((c) => c[1])); return cs.map(([x, y]) => [x - mx, y - my] as [number, number]).sort((a, b) => a[1] - b[1] || a[0] - b[0]); };
const ckey = (cs: Cells) => JSON.stringify(norm(cs));
const rot = (cs: Cells): Cells => norm(cs.map(([x, y]) => [-y, x] as [number, number]));
const flipX = (cs: Cells): Cells => norm(cs.map(([x, y]) => [-x, y] as [number, number]));
const flipY = (cs: Cells): Cells => norm(cs.map(([x, y]) => [x, -y] as [number, number]));
const rots = (cs: Cells) => { const out = [norm(cs)]; for (let i = 0; i < 3; i++) out.push(rot(out[out.length - 1])); return out; };
/** same shape up to turning and flipping */
const canon = (cs: Cells) => [...rots(cs), ...rots(flipX(cs))].map(ckey).sort()[0];
const chiral = (cs: Cells) => !rots(cs).some((r2) => ckey(r2) === ckey(flipX(cs)));
function poly3(n: number): Cells {
  // n connected cells inside a 3 x 3 grid
  const cells: Cells = [[ri(0, 2), ri(0, 2)]];
  while (cells.length < n) {
    const [x, y] = pick(cells), [dx, dy] = pick([[1, 0], [-1, 0], [0, 1], [0, -1]] as const), nx = x + dx, ny = y + dy;
    if (nx < 0 || nx > 2 || ny < 0 || ny > 2 || cells.some(([a, b]) => a === nx && b === ny)) continue;
    cells.push([nx, ny]);
  }
  return norm(cells);
}
const poly = (cells: Cells, c: ColorKey): Thing => ({ k: 'poly', cells, c });
function space(level: number): Gen {
  if (level === 0) {
    // up, down, left, right on a 3 x 2 shelf
    const cols = 3, items: (Thing | null)[] = shuffle([...take(SHAPES, 5).map((s) => sh(s, pick(COLORS))), null]);
    const dirs = [['오른쪽', 1, 0], ['왼쪽', -1, 0], ['위', 0, -1], ['아래', 0, 1]] as const;
    for (let g = 0; g < 50; g++) {
      const i = ri(0, 5), [word, dx, dy] = pick(dirs), x = (i % cols) + dx, y = Math.floor(i / cols) + dy;
      const from = items[i];
      if (!from || x < 0 || x >= cols || y < 0 || y > 1) continue;
      const to = items[y * cols + x];
      if (!to || from.k !== 'shape') continue;
      const others = items.filter((t): t is Thing => !!t && t !== to && t !== from);
      const nm = SHAPE_NAME[from.s];
      return { q: [`${nm} 바로 ${word}에 있는 친구는 어느 것일까요?`], pic: { t: 'shelf', cols, items }, ...withAnswer(to, take(others, 3)),
        hint: dy ? '위아래로 붙어 있는 칸을 봐!' : '내가 보는 쪽으로 왼쪽, 오른쪽이야!' };
    }
    return space(level);
  }
  if (level === 2) {
    // count the stacked cubes (one row, every cube can be seen)
    const n = ri(2, 4), h = Array.from({ length: n }, () => ri(1, 3)), ans = h.reduce((a, b) => a + b, 0);
    if (ans < 3) return space(level);
    const nums = makeChoices(ans).filter((x) => x !== ans && x > 0).slice(0, 3);
    return { q: ['쌓기나무는 모두 몇 개일까요?'], pic: { t: 'cubes', h }, ...withAnswer({ k: 'num', n: ans }, nums.map((x) => ({ k: 'num', n: x }) as Thing)), hint: '한 줄씩 위에서부터 세어 봐!' };
  }
  const c = pick(COLORS);
  const n = level === 1 ? ri(4, 5) : level === 3 ? 4 + (Math.random() < 0.5 ? 1 : 0) : ri(4, 6);
  let base = poly3(n);
  while ((level >= 3 && !chiral(base)) || (level === 1 && norm(base).length < 4)) base = poly3(n);
  const others: Cells[] = [];
  const addOther = (cs: Cells, banned: string[]) => { const k = ckey(cs); if (!banned.includes(k) && !others.some((o) => ckey(o) === k)) others.push(norm(cs)); };
  if (level === 1) {
    // find the same shape: the others are really different shapes
    for (let g = 0; others.length < 3 && g < 200; g++) { const o = poly3(n); if (canon(o) !== canon(base) && !others.some((x) => canon(x) === canon(o))) others.push(o); }
    return { q: ['이 모양과 똑같은 모양은 어느 것일까요?'], pic: { t: 'poly', cells: base, c }, ...withAnswer(poly(base, c), others.map((o) => poly(o, c))), hint: '칸 수와 모양을 하나씩 맞춰 봐!' };
  }
  if (level === 3) {
    // turned: the answer is the shape turned; the others are flipped (can't be made by turning) or different
    const turned = rots(base).filter((x) => ckey(x) !== ckey(base));
    const ans = pick(turned);
    const rotKeys = rots(base).map(ckey);
    rots(flipX(base)).forEach((f) => { if (others.length < 2) addOther(f, rotKeys); });
    for (let g = 0; others.length < 3 && g < 200; g++) { const o = poly3(n); if (canon(o) !== canon(base)) addOther(o, rotKeys); }
    return { q: ['이 모양을 빙글 돌렸을 때 나올 수 있는 모양은 어느 것일까요?'], pic: { t: 'poly', cells: base, c }, ...withAnswer(poly(ans, c), take(others, 3).map((o) => poly(o, c))), hint: '종이를 빙글 돌린다고 생각해 봐!' };
  }
  // mirror: left and right swap
  const ans = flipX(base);
  [base, flipY(base), rot(rot(base))].forEach((o) => addOther(o, [ckey(ans)]));
  for (let g = 0; others.length < 3 && g < 200; g++) addOther(poly3(n), [ckey(ans)]);
  return { q: ['거울에 비친 모양은 어느 것일까요?'], pic: { t: 'poly', cells: base, c, mirror: true }, ...withAnswer(poly(ans, c), take(others, 3).map((o) => poly(o, c))), hint: '거울에서는 왼쪽과 오른쪽이 바뀌어!' };
}

// ------------------------------------------------------------------ 논리 퍼즐
const DIRS: Record<string, [number, number]> = { R: [1, 0], L: [-1, 0], U: [0, -1], D: [0, 1] };
function logic(level: number): Gen {
  if (level === 0 || level === 4) {
    // same shape, same number
    const [sA, sB] = take(SHAPES, 2), [cA, cB] = take(COLORS, 2), A = sh(sA, cA), B = sh(sB, cB);
    if (level === 0) {
      const three = Math.random() < 0.35, v = three ? ri(1, 3) : ri(1, 5), k = three ? 3 : 2;
      const nums = makeChoices(v, [v * k], 10).filter((x) => x !== v && x > 0).slice(0, 3);
      return { q: [`같은 모양은 같은 수예요. ${SHAPE_NAME[sA]} 하나는 얼마일까요?`], pic: { t: 'eqs', rows: [{ items: Array(k).fill(A), sum: v * k }] },
        ...withAnswer({ k: 'num', n: v }, nums.map((x) => ({ k: 'num', n: x }) as Thing)), hint: '똑같이 나누어 봐!' };
    }
    const a = ri(1, 5), b = pick(Array.from({ length: 9 - a }, (_, i) => i + 1).filter((x) => x !== a));
    const nums = makeChoices(b, [a, a + b], 10).filter((x) => x !== b && x > 0).slice(0, 3);
    return { q: [`같은 모양은 같은 수예요. ${SHAPE_NAME[sB]} 하나는 얼마일까요?`], pic: { t: 'eqs', rows: [{ items: [A, A], sum: a * 2 }, { items: [A, B], sum: a + b }] },
      ...withAnswer({ k: 'num', n: b }, nums.map((x) => ({ k: 'num', n: x }) as Thing)), hint: `먼저 ${SHAPE_NAME[sA]}의 수를 알아내 봐!` };
  }
  if (level === 1) {
    // two seesaws, three friends: who is heaviest / lightest
    const ss = take(SHAPES, 3), cs = take(COLORS, 3), [H, M, L] = ss.map((s, i) => sh(s, cs[i]));
    const p1 = Math.random() < 0.5 ? { a: H, b: M, heavy: 0 as const } : { a: M, b: H, heavy: 1 as const };
    const p2 = Math.random() < 0.5 ? { a: M, b: L, heavy: 0 as const } : { a: L, b: M, heavy: 1 as const };
    const heavy = Math.random() < 0.55, items = shuffle([H, M, L]);
    return { q: [heavy ? '가장 무거운 친구는 어느 것일까요?' : '가장 가벼운 친구는 어느 것일까요?'], pic: { t: 'scales', pairs: shuffle([p1, p2]) },
      choices: items, answer: items.indexOf(heavy ? H : L), hint: '무거운 쪽이 아래로 내려가!' };
  }
  if (level === 2) {
    // a friend that fits the rules
    const ans = sh(pick(SHAPES), pick(COLORS));
    if (ans.k !== 'shape') throw 0;
    const notMode = Math.random() < 0.5;
    const X = pick(SHAPES.filter((s) => s !== ans.s)), Y = pick(COLORS.filter((c) => c !== ans.c));
    const others: Thing[] = [];
    for (let g = 0; others.length < 3 && g < 200; g++) {
      // not-mode: each wrong one is an X or is Y-coloured. and-mode: each wrong one keeps only one of the two
      const o = notMode
        ? (Math.random() < 0.5 ? sh(X, pick(COLORS)) : sh(pick(SHAPES), Y))
        : (Math.random() < 0.5 ? sh(ans.s, pick(COLORS.filter((c) => c !== ans.c))) : sh(pick(SHAPES.filter((s) => s !== ans.s)), ans.c));
      if (!same(o, ans) && !others.some((x) => same(x, o)) && (!notMode || (o.k === 'shape' && (o.s === X || o.c === Y)))) others.push(o);
    }
    const items = shuffle([ans, ...others]);
    const q = notMode ? `${SHAPE_NAME[X]}${josa(SHAPE_NAME[X], '이', '가')} 아니고, ${COLOR_WORD[Y]}도 아닌 친구는 어느 것일까요?` : `${COLOR_WORD[ans.c]}이면서 ${SHAPE_NAME[ans.s]}인 친구는 어느 것일까요?`;
    return { q: [q], pic: { t: 'lineup', items }, choices: items, answer: items.findIndex((t) => same(t, ans)), hint: notMode ? '아닌 친구를 하나씩 지워 봐!' : '색과 모양을 둘 다 봐!' };
  }
  // level 3: follow the arrows on a 4 x 4 map
  const n = 4;
  for (let g = 0; g < 200; g++) {
    const start: [number, number] = [ri(0, n - 1), ri(0, n - 1)], len = ri(2, 4);
    let [x, y] = start, moves = '';
    const seen = new Set([`${x},${y}`]);
    for (let i = 0; i < len; i++) {
      const opts = Object.entries(DIRS).filter(([, [dx, dy]]) => x + dx >= 0 && x + dx < n && y + dy >= 0 && y + dy < n && !seen.has(`${x + dx},${y + dy}`));
      if (!opts.length) break;
      const [m, [dx, dy]] = pick(opts); x += dx; y += dy; moves += m; seen.add(`${x},${y}`);
    }
    if (moves.length < 2) continue;
    const free: [number, number][] = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (!seen.has(`${i},${j}`)) free.push([i, j]);
    const ss = take(SHAPES, 4), cs = take(COLORS, 4), things = ss.map((s, i) => sh(s, cs[i]));
    const spots = take(free, 3);
    const items = [{ x, y, t: things[0] }, ...spots.map(([a, b], i) => ({ x: a, y: b, t: things[i + 1] }))];
    return { q: ['깃발에서 출발해 화살표대로 가면 어느 친구를 만날까요?'], pic: { t: 'walk', n, start, moves, items },
      ...withAnswer(things[0], things.slice(1)), hint: '화살표 하나에 한 칸씩 가 봐!' };
  }
  return logic(1);
}

const GENS: Record<number, (level: number) => Gen> = { 0: pattern, 1: compare, 2: space, 3: logic, 4: clockRead, 5: timeKnow };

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
