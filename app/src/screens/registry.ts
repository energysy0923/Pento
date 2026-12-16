// Screen registry: each screen has a tablet (1180x820) and a phone-landscape (844x390) design.
import { lazy, type ComponentType, type LazyExoticComponent } from 'react';
import type { ScreenProps } from '../dc/runtime';

type L = LazyExoticComponent<ComponentType<ScreenProps>>;
const g = import.meta.glob('./gen/*.tsx');
const load = (n: string): L => lazy(g[`./gen/${n}.tsx`] as () => Promise<{ default: ComponentType<ScreenProps> }>);

const cache = new Map<string, L>();
export function screenFor(name: string, phone: boolean): L | null {
  const file = (phone ? 'Phone' : '') + name;
  if (!g[`./gen/${file}.tsx`]) return null;
  if (!cache.has(file)) cache.set(file, load(file));
  return cache.get(file)!;
}
