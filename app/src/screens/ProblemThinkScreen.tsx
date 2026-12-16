// 퍼즐 탑 문제 화면
import type { ScreenProps } from '../dc/runtime';
import { makeThinkSet, thingName, thinkSay, type ThinkProblem } from '../problems/think';
import { drawThinkFrame, thinkAnswer, thinkGeo } from '../problems/thinkArt';
import { session } from '../session';
import { hashPick, ProblemScreen, type ProblemKit } from './ProblemScreen';
import pad from './gen/ProblemThink.css?inline';
import phone from './gen/PhoneProblemThink.css?inline';

const kit: ProblemKit<ThinkProblem> = {
  scope: 'dc-ProblemThink', css: { pad, phone }, back: 'SubjectThink',
  make: () => { const p = hashPick(session.think || { unit: 0, level: 0 }); return makeThinkSet(p.unit, p.level); },
  frame: drawThinkFrame,
  answer: thinkAnswer,
  say: thinkSay,
  names: (p) => p.choices.map(thingName),
  revealSay: (p) => `${thinkAnswer(p).reveal} 다음에 또 해 보자!`,
  W: (dev) => [thinkGeo(dev).W, thinkGeo(dev).H],
  qRect: (dev) => thinkGeo(dev).q,
  backRect: (dev) => thinkGeo(dev).back,
};

export default function ProblemThinkScreen(props: ScreenProps) {
  return <ProblemScreen {...props} kit={kit} />;
}
