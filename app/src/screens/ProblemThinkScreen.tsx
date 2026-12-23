// 퍼즐 탑 문제 화면
import type { ScreenProps } from '../dc/runtime';
import { makeThinkSet, thingName, thinkSay, type ThinkProblem } from '../problems/think';
import { drawThinkFrame, thinkAnswer, thinkGeo } from '../problems/thinkArt';
import { glossify, type AnswerSpec } from '../problems/kit';

// the 사고력 pictures were drawn with ink outlines: soften them into the glossy style
const glossyAnswer = (p: ThinkProblem): AnswerSpec => { const a = thinkAnswer(p); return { ...a, choices: a.choices.map((d) => (x: number, y: number, b: number) => glossify(d(x, y, b))) }; };
import { session } from '../session';
import { puzzleQPath } from '../voice/common';
import { hashPick, ProblemScreen, type ProblemKit } from './ProblemScreen';
import pad from './gen/ProblemThink.css?inline';
import phone from './gen/PhoneProblemThink.css?inline';

const kit: ProblemKit<ThinkProblem> = {
  scope: 'dc-ProblemThink', css: { pad, phone }, back: 'SubjectThink',
  kind: 'think', clearRoute: 'PuzzleClear',
  pick: () => hashPick(session.think || { unit: 0, level: 0 }),
  make: makeThinkSet,
  frame: (...a) => glossify(drawThinkFrame(...a)),
  answer: glossyAnswer,
  say: thinkSay,
  voice: (p) => puzzleQPath(thinkSay(p)),
  names: (p) => p.choices.map(thingName),
  W: (dev) => [thinkGeo(dev).W, thinkGeo(dev).H],
  qRect: (dev) => thinkGeo(dev).q,
  backRect: (dev) => thinkGeo(dev).back,
};

export default function ProblemThinkScreen(props: ScreenProps) {
  return <ProblemScreen {...props} kit={kit} />;
}
