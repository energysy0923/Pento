// 셈 빵집 문제 화면
import type { ScreenProps } from '../dc/runtime';
import { makeSet, sayText, type OpProblem } from '../problems/op';
import { drawFrame, geo, opAnswer } from '../problems/opArt';
import { BREADS, problemBread, swapBreadName } from '../rewards/breads';
import { session } from '../session';
import { bakeQPath } from '../voice/common';
import { hashPick, ProblemScreen, type ProblemKit } from './ProblemScreen';
import pad from './gen/ProblemOp.css?inline';
import phone from './gen/PhoneProblemOp.css?inline';

/** 고른 빵으로 문제 풀기: the bread friend picked on the shelf replaces 식빵 in the pictures and the words.
 *  "#/ProblemOp?u=0&l=0&b=donut" forces a bread (for testing). */
function withBread(set: OpProblem[]): OpProblem[] {
  const forced = new URLSearchParams(location.hash.split('?')[1] || '').get('b');
  const key = forced && BREADS[forced] ? forced : problemBread();
  // 녹음(공통 목소리)은 빵 이름을 바꾸기 전 문장으로 찾음 (voice/common.ts: 어떤 빵이든 '빵'으로 녹음)
  // 문제 문장은 어떤 빵을 골라도 그냥 '빵' (녹음도 '빵': 2026-12-22 사용자 결정). 그림과 힌트는 고른 빵.
  const bq = (p: OpProblem) => ({ vq: sayText(p.q), q: p.q.map((x) => (typeof x === 'string' ? x.replace(/식빵/g, '빵') : x)), lead: p.lead.replace(/식빵/g, '빵') });
  if (key === 'sik') return set.map((p) => ({ ...p, ...bq(p) }));
  const name = BREADS[key].name, sw = (s: string) => swapBreadName(s, name);
  return set.map((p) => ({ ...p, ...bq(p), bread: key, hint: sw(p.hint) }));
}

const kit: ProblemKit<OpProblem> = {
  scope: 'dc-ProblemOp', css: { pad, phone }, back: 'Subject',
  kind: 'op', clearRoute: 'BakeClear',
  pick: () => hashPick(session.op || { unit: 3, level: 0 }),
  make: (unit, level) => withBread(makeSet(unit, level)),
  frame: drawFrame,
  answer: opAnswer,
  say: (p) => sayText(p.q),
  voice: (p) => bakeQPath(p.vq),
  names: (p) => p.choices.map(String),
  W: (dev) => [geo(dev).W, geo(dev).H],
  qRect: (dev) => geo(dev).q,
  backRect: (dev) => geo(dev).back,
};

export default function ProblemOpScreen(props: ScreenProps) {
  return <ProblemScreen {...props} kit={kit} />;
}
