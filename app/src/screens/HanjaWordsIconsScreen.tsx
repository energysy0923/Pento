// 시안용 화면: ③ 낱말 친구 그림 모음 ("#/HanjaWordsIcons?u=1" — 단원 번호 0~4). 앱 흐름에서는 열리지 않는다.
import { useMemo } from 'react';
import type { ScreenProps } from '../dc/runtime';
import { draw } from '../hanja/base';
import { wordsIconsBoard } from '../hanja/words';
import { HanjaStage } from '../hanja/HanjaStage';

export default function HanjaWordsIconsScreen({ phone }: ScreenProps) {
  const P = !phone;
  const u = useMemo(() => Number(new URLSearchParams(location.hash.split('?')[1] || '').get('u') || 0), []);
  const art = useMemo(() => draw(() => wordsIconsBoard(P, u)), [P, u]);
  return <HanjaStage P={P} name="HanjaWordsIcons" svg={art.svg} hits={art.hits} on={{}} />;
}
