// 셈 빵집 문제 화면
import type { ScreenProps } from '../dc/runtime';
import { jo, makeSet, sayText, type OpProblem } from '../problems/op';
import { drawFrame, geo, opAnswer } from '../problems/opArt';
import { BREADS, problemBread, swapBreadName } from '../rewards/breads';
import { session } from '../session';
import { hashPick, ProblemScreen, type ProblemKit } from './ProblemScreen';
import pad from './gen/ProblemOp.css?inline';
import phone from './gen/PhoneProblemOp.css?inline';

/** 고른 빵으로 문제 풀기: the bread friend picked on the shelf replaces 식빵 in the pictures and the words.
 *  "#/ProblemOp?u=0&l=0&b=donut" forces a bread (for testing). */
function withBread(set: OpProblem[]): OpProblem[] {
  const forced = new URLSearchParams(location.hash.split('?')[1] || '').get('b');
  const key = forced && BREADS[forced] ? forced : problemBread();
  if (key === 'sik') return set;
  const name = BREADS[key].name, sw = (s: string) => swapBreadName(s, name);
  return set.map((p) => ({ ...p, bread: key, q: p.q.map((x) => (typeof x === 'string' ? sw(x) : x)), lead: sw(p.lead), hint: sw(p.hint) }));
}

const kit: ProblemKit<OpProblem> = {
  scope: 'dc-ProblemOp', css: { pad, phone }, back: 'Subject',
  kind: 'op', clearRoute: 'BakeClear',
  pick: () => hashPick(session.op || { unit: 3, level: 0 }),
  make: (unit, level) => withBread(makeSet(unit, level)),
  frame: drawFrame,
  answer: opAnswer,
  say: (p) => sayText(p.q),
  names: (p) => p.choices.map(String),
  revealSay: (p) => `정답은 ${p.answer}${jo(p.answer, '이야', '야')}. 다음에 또 해 보자!`,
  W: (dev) => [geo(dev).W, geo(dev).H],
  qRect: (dev) => geo(dev).q,
  backRect: (dev) => geo(dev).back,
};

export default function ProblemOpScreen(props: ScreenProps) {
  return <ProblemScreen {...props} kit={kit} />;
}
