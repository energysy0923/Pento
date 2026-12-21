// 유형 정의(데이터)로 문제를 만드는 엔진. 형식은 커리큘럼 지도 문서의 "유형 정의 파일(JSON) 형식 초안"을 따름.
//
// 레벨 하나 = LevelDef (JSON으로 그대로 옮길 수 있는 모양):
//   id      "seed.count.L1" 같은 고유 이름          stage  'seed'(씨앗 4~5세) | 'sprout'(새싹 6~7세) | 'leaf' | 'tree'
//   unit    단원(0부터)   level  레벨(0부터)         title  과목 화면 레벨 설명 카드 문구
//   range   [최소, 최대] 정답·보기·그림 숫자가 들어갈 범위 (검사기가 확인)
//   noRepeat 같은 세트에서 겹치면 안 되는 변수 이름 (없으면 문제 전체로 비교)
//   ref     참고한 커리큘럼 위치 (개발 메모용, 화면에 안 나옴)
//   아래 Spec 필드는 레벨에 바로 쓰거나 variants: [Spec, …] 로 여러 모양을 섞음 (weight로 비율)
// Spec:
//   skill   유형 이름 (카탈로그)
//   vars    { a: [1, 9] } 범위(양끝 포함) | { n: { of: [1, 2] } } 후보 중 하나 | { n: [3] } 고정
//   let     { b: "t - a" } 앞의 변수로 계산하는 값 (차례대로)
//   where   ["a + b <= 5"] 변수가 지켜야 할 조건
//   answer  정답 식 "a + b"
//   prompt  문제 문장 틀: {식} = 강조 숫자, {식|과|와} = 숫자 뒤 조사만
//   lead    답 칸 앞 글자 틀 "{a} + {b} ="
//   pic     그림 설정. "=식"은 숫자로 계산, "?"는 빈칸(null), 다른 글자는 틀. seq/nums에 blank: "=m"이면 그 자리를 비움
//   near    헷갈리는 보기 후보 식 ["a", "ans + 10"] (ans = 정답)
//   hint    도우미 말풍선 틀
// 식에서 쓸 수 있는 것: 숫자, 변수, + - * / %, ( ), < <= > >= == !=, && ||, min(), max(), abs()
import { jo, makeChoices, type OpProblem, type Pic, type Seg } from './op.ts';

export type VarSpec = number[] | { of: number[] };
export type Spec = {
  skill: string;
  vars?: Record<string, VarSpec>;
  let?: Record<string, string>;
  where?: string[];
  answer: string;
  prompt: string;
  lead: string;
  pic: Record<string, unknown>;
  near?: string[];
  hint: string;
  weight?: number;
};
export type LevelDef = Partial<Spec> & {
  id: string;
  stage: 'seed' | 'sprout' | 'leaf' | 'tree';
  unit: number;
  level: number;
  title: string;
  range: [number, number];
  noRepeat?: string[];
  ref?: string;
  variants?: Partial<Spec>[];
};

// ------------------------------------------------------------------ expressions
type Env = Record<string, number>;
type Fn = (e: Env) => number;
const FUNCS: Record<string, (...a: number[]) => number> = { min: Math.min, max: Math.max, abs: Math.abs };
const cache = new Map<string, Fn>();

/** 식 문자열을 함수로 바꿈 (한 번 만든 것은 기억) */
export function compile(src: string): Fn {
  const hit = cache.get(src);
  if (hit) return hit;
  const toks = src.match(/\d+(?:\.\d+)?|[A-Za-z_]\w*|<=|>=|==|!=|&&|\|\||[-+*/%()<>,]/g) || [];
  if (toks.join('').replace(/\s/g, '') !== src.replace(/\s/g, '')) throw new Error('식을 읽을 수 없어요: ' + src);
  let i = 0;
  const peek = () => toks[i], next = () => toks[i++];
  const BIN: Record<string, [number, (a: number, b: number) => number]> = {
    '||': [1, (a, b) => +(a || b)], '&&': [2, (a, b) => +(a && b)],
    '==': [3, (a, b) => +(a === b)], '!=': [3, (a, b) => +(a !== b)],
    '<': [4, (a, b) => +(a < b)], '<=': [4, (a, b) => +(a <= b)], '>': [4, (a, b) => +(a > b)], '>=': [4, (a, b) => +(a >= b)],
    '+': [5, (a, b) => a + b], '-': [5, (a, b) => a - b], '*': [6, (a, b) => a * b], '/': [6, (a, b) => a / b], '%': [6, (a, b) => a % b],
  };
  const atom = (): Fn => {
    const t = next();
    if (t === undefined) throw new Error('식이 끝났어요: ' + src);
    if (t === '-') { const f = atom(); return (e) => -f(e); }
    if (t === '(') { const f = expr(0); if (next() !== ')') throw new Error(') 가 없어요: ' + src); return f; }
    if (/^\d/.test(t)) { const v = Number(t); return () => v; }
    if (/^[A-Za-z_]/.test(t)) {
      if (peek() === '(') {
        next();
        const fn = FUNCS[t];
        if (!fn) throw new Error('모르는 함수: ' + t);
        const args: Fn[] = [];
        if (peek() !== ')') { do { args.push(expr(0)); } while (peek() === ',' && next()); }
        if (next() !== ')') throw new Error(') 가 없어요: ' + src);
        return (e) => fn(...args.map((a) => a(e)));
      }
      return (e) => { if (!(t in e)) throw new Error('모르는 변수: ' + t + ' (' + src + ')'); return e[t]; };
    }
    throw new Error('읽을 수 없는 글자: ' + t + ' (' + src + ')');
  };
  const expr = (min: number): Fn => {
    let left = atom();
    for (;;) {
      const op = peek(), b = op ? BIN[op] : undefined;
      if (!b || b[0] < min) return left;
      next();
      const right = expr(b[0] + 1), l = left, f = b[1];
      left = (e) => f(l(e), right(e));
    }
  };
  const f = expr(0);
  if (i !== toks.length) throw new Error('식 뒤에 남은 글자: ' + src);
  cache.set(src, f);
  return f;
}
export const evalExpr = (src: string, env: Env) => compile(src)(env);

// ------------------------------------------------------------------ templates
/** "{a}개와 {b|과|와}" → 강조 숫자·조사가 들어간 Seg 배열 */
export function fillSegs(tpl: string, env: Env): Seg[] {
  const out: Seg[] = [];
  let last = 0;
  for (const m of tpl.matchAll(/\{([^{}|]+)(?:\|([^{}|]*)\|([^{}|]*))?\}/g)) {
    if (m.index! > last) out.push(tpl.slice(last, m.index));
    const v = evalExpr(m[1], env);
    if (m[2] !== undefined) out.push(jo(v, m[2], m[3]));
    else out.push({ n: v });
    last = m.index! + m[0].length;
  }
  if (last < tpl.length) out.push(tpl.slice(last));
  // 붙은 글자는 한 덩어리로
  return out.reduce<Seg[]>((a, s) => { if (typeof s === 'string' && typeof a[a.length - 1] === 'string') a[a.length - 1] += s; else a.push(s); return a; }, []);
}
export const fillText = (tpl: string, env: Env) => fillSegs(tpl, env).map((s) => (typeof s === 'string' ? s : String(s.n))).join('');

function fillPic(v: unknown, env: Env): unknown {
  if (typeof v === 'string') return v === '?' ? null : v.startsWith('=') ? evalExpr(v.slice(1), env) : fillText(v, env);
  if (Array.isArray(v)) return v.map((x) => fillPic(x, env));
  if (v && typeof v === 'object') {
    const o: Record<string, unknown> = {};
    for (const [k, x] of Object.entries(v)) o[k] = fillPic(x, env);
    // blank: 줄(seq)·카드(nums)의 그 자리를 빈칸으로
    if (typeof o.blank === 'number') { for (const key of ['seq', 'nums']) if (Array.isArray(o[key])) (o[key] as unknown[])[o.blank as number] = null; delete o.blank; }
    return o;
  }
  return v;
}

// ------------------------------------------------------------------ generate
const ri = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
function sample(spec: VarSpec): number {
  if (!Array.isArray(spec)) return spec.of[Math.floor(Math.random() * spec.of.length)];
  if (spec.length === 1) return spec[0];
  return ri(spec[0], spec[1]);
}
/** 레벨 정의에서 쓰일 Spec 하나 (variants가 있으면 weight 비율로 하나 고름) */
export function pickSpec(def: LevelDef): Spec {
  const base = { ...def } as Partial<Spec> & LevelDef;
  if (!def.variants?.length) return base as Spec;
  const total = def.variants.reduce((t, v) => t + (v.weight ?? 1), 0);
  let r = Math.random() * total;
  for (const v of def.variants) { r -= v.weight ?? 1; if (r < 0) return { ...base, ...v, vars: { ...base.vars, ...v.vars }, let: { ...base.let, ...v.let } } as Spec; }
  const v = def.variants[def.variants.length - 1];
  return { ...base, ...v, vars: { ...base.vars, ...v.vars }, let: { ...base.let, ...v.let } } as Spec;
}

export type Made = { p: Omit<OpProblem, 'unit' | 'level'>; key: string; env: Env; skill: string };
/** 문제 하나 (조건을 못 맞추면 null) */
export function generate(def: LevelDef, tries = 200): Made | null {
  for (let t = 0; t < tries; t++) {
    const s = pickSpec(def);
    const env: Env = {};
    for (const [k, v] of Object.entries(s.vars || {})) env[k] = sample(v);
    for (const [k, e] of Object.entries(s.let || {})) env[k] = evalExpr(e, env);
    if ((s.where || []).some((w) => !evalExpr(w, env))) continue;
    const ans = evalExpr(s.answer, env);
    env.ans = ans;
    const near = (s.near || []).map((e) => evalExpr(e, env));
    const p = {
      q: fillSegs(s.prompt, env), lead: fillText(s.lead, env), answer: ans, choices: makeChoices(ans, near, Math.max(def.range[1], 20)),
      pic: fillPic(s.pic, env) as Pic, hint: fillText(s.hint, env),
    };
    const key = def.noRepeat ? s.skill + ':' + def.noRepeat.map((k) => env[k]).join(',') : s.skill + ':' + p.lead + '|' + ans + '|' + p.q.map((x) => (typeof x === 'string' ? x : x.n)).join('');
    return { p, key, env, skill: s.skill };
  }
  return null;
}
