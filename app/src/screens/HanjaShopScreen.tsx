// 만두 가게 입구: 낱말 만두 / 합체 만두 고르기. 연못에서 배운 한자로만 열림.
import { useMemo, useState } from 'react';
import type { ScreenProps } from '../dc/runtime';
import { session } from '../session';
import { draw } from '../hanja/base';
import { shopEntry } from '../hanja/art';
import { canMerge, canWord, learnedList } from '../hanja/logic';
import { HanjaStage } from '../hanja/HanjaStage';

export default function HanjaShopScreen({ go = () => {}, phone }: ScreenProps) {
  const P = !phone;
  const [mode, setMode] = useState(session.hjShop);
  const cw = canWord(), cm = canMerge();
  const { svg, hits } = useMemo(() => draw(() => shopEntry(P, { mode, learned: learnedList(), canWord: cw, canMerge: cm })), [P, mode]); // eslint-disable-line react-hooks/exhaustive-deps
  const pickMode = (i: number) => { session.hjShop = i; setMode(i); };
  const on: Record<string, (() => void) | undefined> = {
    close: () => go('HanjaVillage'),
    m0: () => pickMode(0),
    m1: () => pickMode(1),
    go: () => { if (mode ? cm : cw) go(mode ? 'HanjaMerge' : 'HanjaWord'); },
  };
  return <HanjaStage P={P} name="HanjaShop" svg={svg} hits={hits} on={on} data={{ mode, word: cw ? 1 : 0, merge: cm ? 1 : 0 }} />;
}
