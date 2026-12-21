// 셈 빵집 문제 자동 검사기. 유형 정의(src/problems/types/bakery.ts)를 고치거나 더한 뒤 꼭 돌릴 것 ("/문제추가"에서도 씀).
//   node tools/check-problems.mts            모든 레벨, 레벨마다 2000문제
//   node tools/check-problems.mts 2000 3 1    문제 수, 단원(0부터), 레벨(0부터)만
// 확인하는 것 (하나라도 어기면 FAIL, 끝에 exit 1):
//   - 정답이 보기 4개 안에 정확히 하나 / 보기 중복 없음 / 모두 정수
//   - 정답·보기·그림 숫자가 레벨 range 안 (보기는 0 이상, range 최대+10까지 허용: 헷갈리는 답 '10 더 큰 수')
//   - 음수·NaN·소수 없음, 문장·답 칸·도움말에 {, }, undefined, NaN 이 남지 않음
//   - 10문제 세트가 10개 다 만들어지고, 같은 문제가 2번 넘게 겹치지 않음
//   - 그림이 그릴 수 있는 크기 (접시 한 개 10개 이하, 쟁반 10칸, 수 줄 눈금 11개 등)
// 그림이 칸을 넘치는지는 눈으로: node tests/op-shots.mjs (레벨마다 패드·휴대폰 사진)
import { makeSet, sayText, SHORT } from '../src/problems/op.ts';
import { generate } from '../src/problems/engine.ts';
import { BAKERY } from '../src/problems/types/bakery.ts';

const N = Number(process.argv[2] || 2000), onlyU = process.argv[3], onlyL = process.argv[4];
let fails = 0;
const seenFail = new Map<string, number>();
// 같은 레벨·같은 종류의 실패는 처음 2개만 보여 줌
const fail = (id: string, msg: string, p?: unknown) => { fails++; const k = id + msg.replace(/\d+/g, '#'); const c = (seenFail.get(k) || 0) + 1; seenFail.set(k, c); if (c <= 2) console.log('FAIL', id, msg, p ? JSON.stringify(p) : ''); };
const isInt = (x: unknown) => typeof x === 'number' && Number.isInteger(x);

function picNums(pic: Record<string, unknown>): number[] {
  const out: number[] = [];
  const walk = (v: unknown) => { if (typeof v === 'number') out.push(v); else if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => { if (k !== 'dir') walk(x); }); };
  walk(pic);
  return out;
}
function picOk(pic: any): string | null {
  switch (pic.t) {
    case 'plates': return pic.groups.every((n: number) => n >= 0 && n <= 10) && pic.groups.length <= 3 ? null : 'plate over 10';
    case 'blocks': return pic.n >= 1 && pic.n <= 999 ? null : 'blocks n';
    case 'line': return pic.seq.length <= 6 && pic.seq.filter((x: unknown) => x === null).length === 1 ? null : 'line needs one blank';
    case 'cards': return pic.nums.length <= 3 ? null : 'cards';
    case 'jump': {
      const end = pic.from + pic.dir * pic.n;
      return pic.hi - pic.lo === 10 && pic.from >= pic.lo && pic.from <= pic.hi && end >= pic.lo && end <= pic.hi ? null : 'jump off the ruler';
    }
    case 'tenframe': {
      const add = pic.add || 0, loose = pic.loose || 0, eaten = pic.eaten || 0;
      return pic.fill + add <= 10 && loose <= 10 && eaten <= pic.fill + add + loose ? null : 'tenframe overflow';
    }
    case 'bond': return [pic.top, pic.left, pic.right].filter((x) => x === null).length === 1 ? null : 'bond needs one blank';
  }
  return 'unknown picture ' + pic.t;
}

for (const def of BAKERY) {
  if (onlyU != null && def.unit !== Number(onlyU)) continue;
  if (onlyL != null && def.level !== Number(onlyL)) continue;
  const [lo, hi] = def.range;
  const skills = new Map<string, number>();
  let made = 0;
  for (let i = 0; i < N; i++) {
    const g = generate(def);
    if (!g) { fail(def.id, 'could not make a problem (where too strict?)'); break; }
    made++;
    const { p } = g;
    skills.set(g.skill, (skills.get(g.skill) || 0) + 1);
    const c = p.choices;
    if (c.length !== 4) fail(def.id, 'not 4 choices', p);
    if (new Set(c).size !== c.length) fail(def.id, 'repeated choice', p);
    if (c.filter((x) => x === p.answer).length !== 1) fail(def.id, 'answer not exactly once in choices', p);
    if (!c.every(isInt) || !isInt(p.answer)) fail(def.id, 'not whole numbers', p);
    if (p.answer < lo || p.answer > hi) fail(def.id, `answer ${p.answer} out of range ${lo}~${hi}`, p);
    if (c.some((x) => x < 0 || x > hi + 10)) fail(def.id, 'choice out of range', p);
    const nums = picNums(p.pic as Record<string, unknown>);
    if (nums.some((x) => !isInt(x) || x < 0 || x > Math.max(hi, 20) + 1)) fail(def.id, 'picture number out of range', p.pic);
    const err = picOk(p.pic); if (err) fail(def.id, err, p.pic);
    const text = sayText(p.q) + ' | ' + p.lead + ' | ' + p.hint;
    if (/[{}]|undefined|NaN/.test(text)) fail(def.id, 'template left over: ' + text);
  }
  // 10문제 세트
  let short = 0, dup = 0;
  for (let k = 0; k < 40; k++) {
    const set = makeSet(def.unit, def.level);
    if (set.length !== 10) short++;
    const keys = set.map((p) => p.lead + p.answer + sayText(p.q) + JSON.stringify(p.pic)), cnt = new Map<string, number>();
    keys.forEach((x) => cnt.set(x, (cnt.get(x) || 0) + 1));
    if ([...cnt.values()].some((v) => v > 2)) dup++;
  }
  if (short) fail(def.id, `set shorter than 10 in ${short}/40`);
  if (dup) fail(def.id, `same problem 3+ times in a set in ${dup}/40`);
  const ex = generate(def)!.p;
  console.log(`ok  ${def.id.padEnd(18)} ${SHORT[def.unit]} L${def.level + 1} ${def.title.padEnd(14)} | ${sayText(ex.q)} | ${ex.lead} [${ex.answer}] ${ex.choices.join(',')} ${ex.pic.t} | ${made} made, ${[...skills.keys()].join('/')}`);
}
console.log(fails ? `\n${fails} FAIL` : '\nall ok');
if (fails) process.exit(1);
