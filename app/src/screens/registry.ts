// Screen registry: each screen has a tablet (1180x820) and a phone-landscape (844x390) design.
import { lazy, type ComponentType, type LazyExoticComponent } from 'react';
import type { ScreenProps } from '../dc/runtime';

type L = LazyExoticComponent<ComponentType<ScreenProps>>;
const g = import.meta.glob('./gen/*.tsx');
const load = (n: string): L => lazy(g[`./gen/${n}.tsx`] as () => Promise<{ default: ComponentType<ScreenProps> }>);

// screens written for the app (not converted from the design)
const CUSTOM: Record<string, () => Promise<{ default: ComponentType<ScreenProps> }>> = {
  ProblemOp: () => import('./ProblemOpScreen'),
  ProblemThink: () => import('./ProblemThinkScreen'),
  BakeClear: () => import('./BakeClearScreen'),
  BreadShelf: () => import('./BreadShelfScreen'),
  PuzzleClear: () => import('./PuzzleClearScreen'),
};

const cache = new Map<string, L>();
export function screenFor(name: string, phone: boolean): L | null {
  if (CUSTOM[name]) { if (!cache.has(name)) cache.set(name, lazy(CUSTOM[name])); return cache.get(name)!; }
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
