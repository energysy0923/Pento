// 셈 빵집 문제 화면
import type { ScreenProps } from '../dc/runtime';
import { jo, makeSet, sayText, type OpProblem } from '../problems/op';
import { drawFrame, geo, opAnswer } from '../problems/opArt';
import { session } from '../session';
import { hashPick, ProblemScreen, type ProblemKit } from './ProblemScreen';
import pad from './gen/ProblemOp.css?inline';
import phone from './gen/PhoneProblemOp.css?inline';

const kit: ProblemKit<OpProblem> = {
  scope: 'dc-ProblemOp', css: { pad, phone }, back: 'Subject',
  kind: 'op', clearRoute: 'BakeClear',
  pick: () => hashPick(session.op || { unit: 3, level: 0 }),
  make: makeSet,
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
