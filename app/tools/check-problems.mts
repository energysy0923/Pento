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
// ---------------------------------------------------------------- 퍼즐 탑 새 단원 (공간 감각 · 논리 퍼즐 · 시간 알기)
// 정답이 하나뿐인지 그림에서 다시 풀어 확인. 패턴·비교·시계 읽기 단원은 예전대로 눈으로.
{
  const { makeThinkSet, same, THINK_UNITS, SKY, DAYS } = await import('../src/problems/think.ts');
  const norm = (cs: number[][]) => { const mx = Math.min(...cs.map((c) => c[0])), my = Math.min(...cs.map((c) => c[1])); return JSON.stringify(cs.map(([x, y]) => [x - mx, y - my]).sort((a, b) => a[1] - b[1] || a[0] - b[0])); };
  const rot = (cs: number[][]) => cs.map(([x, y]) => [-y, x]);
  const rots = (cs: number[][]) => { const o = [cs]; for (let i = 0; i < 3; i++) o.push(rot(o[i])); return o.map(norm); };
  const solve = (p: any): ((t: any) => boolean) | null => {
    const pic = p.pic, q = p.q.join('');
    if (p.unit === 2) {
      if (pic.t === 'cubes') return (t) => t.n === pic.h.reduce((a: number, b: number) => a + b, 0);
      if (pic.t === 'shelf') {
        const from = pic.items.findIndex((t: any) => t && q.startsWith(({ circ: '동그라미', tri: '세모', sq: '네모', star: '별', heart: '하트' } as any)[t.s] + ' '));
        const [dx, dy] = q.includes('오른쪽') ? [1, 0] : q.includes('왼쪽') ? [-1, 0] : q.includes('위에') ? [0, -1] : [0, 1];
        const x = (from % pic.cols) + dx, y = Math.floor(from / pic.cols) + dy, to = pic.items[y * pic.cols + x];
        return (t) => !!to && same(t, to);
      }
      if (pic.t === 'poly' && pic.mirror) return (t) => norm(t.cells) === norm(pic.cells.map(([x, y]: number[]) => [-x, y]));
      if (pic.t === 'poly' && q.includes('돌렸')) return (t) => rots(pic.cells).includes(norm(t.cells)) && norm(t.cells) !== norm(pic.cells);
      if (pic.t === 'poly') return (t) => norm(t.cells) === norm(pic.cells);
    }
    if (p.unit === 3) {
      if (pic.t === 'eqs') {
        const r0 = pic.rows[0], a = r0.sum / r0.items.length;
        if (pic.rows.length === 1) return (t) => t.n === a;
        return (t) => t.n === pic.rows[1].sum - a;
      }
      if (pic.t === 'scales') {
        const w = new Map<string, number>(); const k = (t: any) => JSON.stringify(t);
        for (const pr of pic.pairs) { const hv = pr.heavy ? pr.b : pr.a; w.set(k(hv), (w.get(k(hv)) || 0) + 1); }
        const losers = new Set(pic.pairs.map((pr: any) => k(pr.heavy ? pr.a : pr.b)));
        const all = [...new Set(pic.pairs.flatMap((pr: any) => [k(pr.a), k(pr.b)]))] as string[];
        const top = all.filter((x) => !losers.has(x)), bottom = all.filter((x) => !w.has(x));
        return q.includes('무거운') ? (t) => top.length === 1 && k(t) === top[0] : (t) => bottom.length === 1 && k(t) === bottom[0];
      }
      if (pic.t === 'walk') {
        let [x, y] = pic.start; for (const m of pic.moves) { x += m === 'R' ? 1 : m === 'L' ? -1 : 0; y += m === 'D' ? 1 : m === 'U' ? -1 : 0; }
        if (x < 0 || y < 0 || x >= pic.n || y >= pic.n) return null;
        const hit = pic.items.filter((it: any) => it.x === x && it.y === y);
        return (t) => hit.length === 1 && same(t, hit[0].t);
      }
      if (pic.t === 'lineup') {
        const SN: any = { circ: '동그라미', tri: '세모', sq: '네모', star: '별', heart: '하트' }, CN: any = { pink: '분홍', blue: '파랑', yellow: '노랑', green: '초록', purple: '보라', orange: '주황' };
        if (q.includes('아니고')) return (t) => !q.startsWith(SN[t.s]) && !q.includes(', ' + CN[t.c] + '색도');
        return (t) => q.startsWith(CN[t.c] + '색이면서 ' + SN[t.s] + '인');
      }
    }
    if (p.unit === 5) {
      const nums = (q.match(/\d+/g) || []).map(Number);
      if (pic.t === 'clock' && q.includes('시간 뒤')) return (t) => t.h === nums[0] + nums[1] && t.m === 0;
      if (pic.t === 'clock' && q.includes('시간 전')) return (t) => t.h === nums[0] - nums[1] && t.m === 0;
      if (pic.t === 'clock' && q.includes('30분 뒤')) { const tot = pic.h * 60 + pic.m + 30; return (t) => t.h * 60 + t.m === tot; }
      if (pic.t === 'runs') { const da = pic.a[1][0] - pic.a[0][0], db = pic.b[1][0] - pic.b[0][0]; const pickA = q.includes('오래') ? da > db : da < db; return (t) => t.t === (pickA ? '가' : '나'); }
      if (pic.t === 'week') { const off = q.includes('내일') ? 1 : q.includes('어제') ? -1 : (q.includes('뒤') ? 1 : -1) * nums[0]; return (t) => t.t === DAYS[(pic.today + off + 7) % 7] + '요일'; }
      if (pic.t === 'label') { const i = SKY.indexOf(pic.text); return (t) => t.p === i; }
      if (pic.t === 'track') {
        const blank = pic.items.findIndex((x: any) => x == null);
        const want = blank === pic.items.length - 1 && pic.items.length === 2 ? (pic.items[0].p + 1) % 4 : blank;
        return (t) => t.p === want;
      }
    }
    return null;
  };
  for (const unit of [2, 3, 5]) for (let level = 0; level < 5; level++) {
    const id = `tower.${THINK_UNITS[unit]}.L${level + 1}`, kinds = new Set<string>();
    let sets = 0, dup = 0, ex: any = null;
    for (let k = 0; k < (onlyU ? 0 : 200); k++) {
      const set = makeThinkSet(unit, level);
      if (set.length !== 10) fail(id, 'set shorter than 10');
      const keys = set.map((p) => JSON.stringify([p.q, p.pic])), cnt = new Map<string, number>();
      keys.forEach((x) => cnt.set(x, (cnt.get(x) || 0) + 1));
      if ([...cnt.values()].some((v) => v > 2)) dup++;
      sets++;
      for (const p of set) {
        ex = ex || p; kinds.add(p.pic.t);
        const c = p.choices;
        if (c.length < 2 || c.length > 4) fail(id, 'choices not 2..4', p);
        if (c.some((a, i) => c.some((b, j) => i < j && same(a, b)))) fail(id, 'repeated choice', p);
        if (p.answer < 0 || p.answer >= c.length) fail(id, 'answer index', p);
        const text = p.q.join('') + ' | ' + p.hint;
        if (/[{}]|undefined|NaN/.test(text)) fail(id, 'template left over: ' + text);
        if (JSON.stringify(p).match(/null,"?NaN|NaN/)) fail(id, 'NaN in problem', p);
        const ok = solve(p);
        if (!ok) { fail(id, 'checker cannot solve ' + p.pic.t, p); continue; }
        const right = c.map(ok);
        if (right.filter(Boolean).length !== 1 || !right[p.answer]) fail(id, `not exactly one right choice (${right})`, p);
        if (c.some((t: any) => (t.k === 'clock' || t.k === 'time') && (t.h < 1 || t.h > 12))) fail(id, 'clock hour out of 1..12', p);
      }
    }
    if (dup > sets * 0.2) fail(id, `same problem 3+ times in a set in ${dup}/${sets}`);
    if (ex) console.log(`ok  ${id.padEnd(18)} ${[...kinds].join('/')} | ${ex.q.join('')}`);
  }
}
console.log(fails ? `\n${fails} FAIL` : '\nall ok');
if (fails) process.exit(1);
