// Minimal runtime that lets converted design screens run inside React.
// A design screen keeps its original logic class (renderVals/setState); useDc drives it.
import { createContext, useContext, useEffect, useReducer, useRef, type ReactNode } from 'react';

/** Values every screen can show (profile name, today's date…). */
export const AppVals = createContext<Record<string, unknown>>({});

export type ScreenProps = {
  /** navigate to another screen by its base name (e.g. "Subject") */
  go?: (screen: string) => void;
  /** phone-landscape layout (844x390) instead of tablet (1180x820) */
  phone?: boolean;
  /** rendered inside another screen (e.g. Home behind onboarding) */
  embedded?: boolean;
  /** initial state for the screen logic */
  init?: Record<string, unknown>;
  /** called by app-level code to read/replace the values the logic produces */
  patch?: (v: Record<string, any>, setState: (p: Record<string, unknown>) => void, state: Record<string, any> | undefined) => Record<string, any>;
  /** drawn on top of the screen, inside its frame */
  extra?: (v: Record<string, any>, setState: (p: Record<string, unknown>) => void) => ReactNode;
};

export class DCLogic {
  state: any;
  props: any;
  [k: string]: any;
  setState(_p: any) {}
  renderVals(): Record<string, any> { return {}; }
}

export function useDc(Logic: new () => DCLogic, props: ScreenProps) {
  const [, force] = useReducer((x: number) => x + 1, 0);
  const app = useContext(AppVals);
  const ref = useRef<DCLogic | null>(null);
  if (!ref.current) {
    const o = new Logic();
    o.props = props;
    o.state = props.init ? { ...props.init } : undefined;
    o.setState = (p: any) => {
      const next = typeof p === 'function' ? p(o.state) : p;
      o.state = { ...(o.state || {}), ...next };
      force();
    };
    ref.current = o;
  }
  const o = ref.current;
  o.props = props;
  useEffect(() => {
    o.componentDidMount?.();
    return () => o.componentWillUnmount?.();
  }, [o]);
  let v = { ...app, ...(o.renderVals() || {}) };
  if (props.patch) v = props.patch(v, (p) => o.setState(p), o.state);
  const go = props.go || (() => {});
  return { v, go, setState: (p: any) => o.setState(p) };
}

const camel = (s: string) => s.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
const cache = new Map<string, Record<string, string>>();
/** style="a: b; c: {{x}}" with runtime values -> React style object */
export function sx(s: string, kf: Record<string, string>) {
  const hit = cache.get(s);
  if (hit) return hit;
  const o: Record<string, string> = {};
  for (const d of String(s).split(';')) {
    const i = d.indexOf(':');
    if (i < 0) continue;
    const prop = d.slice(0, i).trim();
    let val = d.slice(i + 1).trim();
    if (!prop) continue;
    if (/^animation(-name)?$/.test(prop)) val = val.replace(/[A-Za-z_][\w-]*/g, (w) => kf[w] || w);
    o[prop.startsWith('--') ? prop : camel(prop)] = val;
  }
  if (cache.size > 500) cache.clear();
  cache.set(s, o);
  return o;
}
