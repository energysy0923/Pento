// Screen registry: each screen has a tablet (1180x820) and a phone-landscape (844x390) design.
import { lazy, type ComponentType, type LazyExoticComponent } from 'react';
import type { ScreenProps } from '../dc/runtime';

type L = LazyExoticComponent<ComponentType<ScreenProps>>;
type Mod = { default: ComponentType<ScreenProps> };
const g = import.meta.glob('./gen/*.tsx');

// 새 배포 직후에는 열려 있던 옛 화면이 이미 지워진 옛 코드 조각(파일 이름에 해시가 붙음)을 찾다가 실패한다.
// 서버는 그 자리에 index.html을 돌려줘서 import가 깨지고, 화면이 멈추거나 하얘진다 (퍼즐 탑에서 보고됨, 2026-12-21).
// 한 번 실패한 import는 브라우저가 실패를 기억하므로 다시 불러도 소용없다: 지금 화면 그대로 새로고침해서 새 코드를 받는다.
export const RECOVER_KEY = 'pento-recover';
function recover(err: unknown): Promise<never> {
  let last = 0;
  try { last = Number(sessionStorage.getItem(RECOVER_KEY) || 0); } catch { /* storage off */ }
  if (Date.now() - last < 30000) return Promise.reject(err); // just tried: don't loop
  try { sessionStorage.setItem(RECOVER_KEY, String(Date.now())); } catch { /* storage off */ }
  location.reload();
  return new Promise<never>(() => {}); // keep the old screen on show until the reload
}
const safe = (f: () => Promise<unknown>) => () => (f() as Promise<Mod>).catch(recover);
const load = (n: string): L => lazy(safe(g[`./gen/${n}.tsx`]));

// screens written for the app (not converted from the design)
const CUSTOM: Record<string, () => Promise<{ default: ComponentType<ScreenProps> }>> = {
  ProblemOp: () => import('./ProblemOpScreen'),
  ProblemThink: () => import('./ProblemThinkScreen'),
  BakeClear: () => import('./BakeClearScreen'),
  BreadShelf: () => import('./BreadShelfScreen'),
  PuzzleClear: () => import('./PuzzleClearScreen'),
  PuzzleBook: () => import('./PuzzleBookScreen'),
  // 글씨 공방 (2026-12-21)
  WritingSubject: () => import('./WritingSubjectScreen'),
  WritingProblem: () => import('./WritingProblemScreen'),
  WritingClear: () => import('./WritingClearScreen'),
  WritingBook: () => import('./WritingBookScreen'),
  // 한자 마을 (2026-12-21)
  HanjaPond: () => import('./HanjaPondScreen'),
  HanjaLesson: () => import('./HanjaLessonScreen'),
  HanjaStamp: () => import('./HanjaStampScreen'),
  HanjaStampBook: () => import('./HanjaStampBookScreen'),
  HanjaReview: () => import('./HanjaReviewScreen'),
  HanjaShop: () => import('./HanjaShopScreen'),
  HanjaWord: () => import('./HanjaWordScreen'),
  HanjaMerge: () => import('./HanjaMergeScreen'),
  // 한글 마을 (2026-12-22): 한 파일에 여러 화면 → 이름으로 골라 씀
  HangulPost: () => import('./HangulPostScreen').then((m) => ({ default: m.HangulPost })),
  HangulWarmup: () => import('./HangulPostScreen').then((m) => ({ default: m.HangulWarmup })),
  HangulWarmupCheck: () => import('./HangulPostScreen').then((m) => ({ default: m.HangulWarmupCheck })),
  HangulWordFill: () => import('./HangulPostScreen').then((m) => ({ default: m.HangulWordFill })),
  HangulStampBook: () => import('./HangulPostScreen').then((m) => ({ default: m.HangulStampBook })),
  HangulGarden: () => import('./HangulGardenScreen').then((m) => ({ default: m.HangulGarden })),
  HangulLesson: () => import('./HangulGardenScreen').then((m) => ({ default: m.HangulLesson })),
  HangulCombine: () => import('./HangulGardenScreen').then((m) => ({ default: m.HangulCombine })),
  HangulBasket: () => import('./HangulGardenScreen').then((m) => ({ default: m.HangulBasket })),
  HanjaWordsIcons: () => import('./HanjaWordsIconsScreen'), // 시안용: ③ 낱말 친구 그림 모음 (?u=단원)
};

const cache = new Map<string, L>();
export function screenFor(name: string, phone: boolean): L | null {
  if (CUSTOM[name]) { if (!cache.has(name)) cache.set(name, lazy(safe(CUSTOM[name]))); return cache.get(name)!; }
  const file = (phone ? 'Phone' : '') + name;
  if (!g[`./gen/${file}.tsx`]) return null;
  if (!cache.has(file)) cache.set(file, load(file));
  return cache.get(file)!;
}

/** start loading a screen's code early (so a fade-in has something to show) */
export function preloadScreen(name: string, phone: boolean): Promise<unknown> {
  if (CUSTOM[name]) return CUSTOM[name]();
  const f = g[`./gen/${phone ? 'Phone' : ''}${name}.tsx`];
  return f ? f() : Promise.resolve();
}

// the number village's screens: loaded early, while the old code (if any) can still be found and before
// the child taps, so the trip into the bakery, the tower or the writing workshop never waits on the network
const VILLAGE = ['Home', 'Subject', 'SubjectThink', 'ProblemOp', 'ProblemThink', 'BakeClear', 'BreadShelf', 'PuzzleClear', 'PuzzleBook', 'WritingSubject', 'WritingProblem', 'WritingClear', 'WritingBook',
  'HanjaVillage', 'HanjaPond', 'HanjaLesson', 'HanjaStamp', 'HanjaStampBook', 'HanjaReview', 'HanjaShop', 'HanjaWord', 'HanjaMerge',
  'HangulVillage', 'HangulPost', 'HangulWarmup', 'HangulWarmupCheck', 'HangulWordFill', 'HangulStampBook', 'HangulGarden', 'HangulLesson', 'HangulCombine', 'HangulBasket'];
export function preloadVillage(phone: boolean) {
  for (const n of VILLAGE) preloadScreen(n, phone).catch(() => {});
}
