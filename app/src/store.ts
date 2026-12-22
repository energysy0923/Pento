// Saved on the device (IndexedDB). Up to 3 child profiles, each with its own id.
import { clear, get, set } from 'idb-keyval';

import type { CharKey } from './chars';
export type { CharKey };
export type Profile = { id: string; name: string; char: CharKey; createdAt: number };
type Saved = { profiles: Profile[]; currentId: string | null };

export const MAX_PROFILES = 3;
const KEY = 'ssukssuk/v1';
let cache: Saved = { profiles: [], currentId: null };

export async function loadStore(): Promise<Saved> {
  const s = (await get<Saved>(KEY)) || { profiles: [], currentId: null };
  cache = s;
  return s;
}
export const profiles = () => cache.profiles;
export const currentProfile = () => cache.profiles.find((p) => p.id === cache.currentId) || null;

const newId = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2));

export async function addProfile(name: string, char: CharKey): Promise<Profile | null> {
  if (cache.profiles.length >= MAX_PROFILES) return null;
  const p: Profile = { id: newId(), name: name.trim().slice(0, 8), char, createdAt: Date.now() };
  cache = { profiles: [...cache.profiles, p], currentId: p.id };
  await set(KEY, cache);
  // ask the browser not to clear our data when space runs low
  navigator.storage?.persist?.().catch(() => {});
  return p;
}

export async function selectProfile(id: string) {
  cache = { ...cache, currentId: id };
  await set(KEY, cache);
}

// ------------------------------------------------------------------ progress (per profile)
// levels: "op:3:0" = 셈 빵집 unit 3 level 0, "think:0:2" = 퍼즐 탑 unit 0 level 2, "write:0:1" = 글씨 공방 level 1 (unit is always 0)
export type LevelRec = { clears: number; best: number; shiny: boolean; at: number };
/** bread: the bread friend picked on the shelf for 셈 빵집 problems (none = 식빵)
 *  met: 글씨 공방 숫자 친구 — digit → level where it was first written; pen: 고른 펜 (0 크레용, 1 반짝이, 2 무지개) */
export type Progress = { levels: Record<string, LevelRec>; days: string[]; bread?: string | null; met?: Record<number, number>; pen?: number; hanja?: HanjaProg; hangul?: HangulProg };
/** 한자 마을: learned = 익힌 한자 (처음 익힌 날, 마지막으로 익힌 때, 익힌 횟수), reviewDay = 복습을 마친 날, shop = 만두 가게에서 빚은 횟수 */
export type HanjaRec = { day: string; at: number; n: number };
export type HanjaProg = { learned: Record<string, HanjaRec>; reviewDay?: string; shop?: number };
/** 한글 마을: cons = 익힌 자음, seen = 준비 운동에서 본 낱말(처음 본 날), stamps = 모은 낱말 우표, syl = 가나다라 밭에서 거둔 글자, warmDay = 준비 운동을 마친 날 */
export type HangulProg = { cons: Record<string, HanjaRec>; seen: Record<string, string>; stamps: Record<string, string>; syl: Record<string, string>; warmDay?: string };
export type Kind = 'op' | 'think' | 'write';
const PKEY = (id: string) => 'ssukssuk/progress/' + id;
const prog = new Map<string, Progress>();
const empty = (): Progress => ({ levels: {}, days: [] });

/** load every profile's progress (call after loadStore) */
export async function loadProgress() {
  await Promise.all(cache.profiles.map(async (p) => prog.set(p.id, (await get<Progress>(PKEY(p.id))) || empty())));
}
export const progress = (): Progress => { const p = currentProfile(); return (p && prog.get(p.id)) || empty(); };
export const levelKey = (kind: Kind, unit: number, level: number) => `${kind}:${unit}:${level}`;
export const isCleared = (kind: Kind, unit: number, level: number) => !!progress().levels[levelKey(kind, unit, level)];
export const unitCleared = (kind: Kind, unit: number) => [0, 1, 2, 3, 4].every((l) => isCleared(kind, unit, l));
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export type SetResult = { kind: Kind; unit: number; level: number; firstTry: number; total: number; firstClear: boolean; shiny: boolean; newShiny: boolean };
/** a finished set of problems: the level counts as cleared; all first-try right = shiny */
export async function recordSet(kind: Kind, unit: number, level: number, firstTry: number, total: number): Promise<SetResult> {
  const p = currentProfile();
  const cur = progress(), k = levelKey(kind, unit, level), old = cur.levels[k];
  const shiny = firstTry === total;
  const rec: LevelRec = { clears: (old?.clears || 0) + 1, best: Math.max(old?.best || 0, firstTry), shiny: !!old?.shiny || shiny, at: Date.now() };
  const today = dayKey();
  const next: Progress = { ...cur, levels: { ...cur.levels, [k]: rec }, days: cur.days.includes(today) ? cur.days : [...cur.days, today].slice(-400) };
  if (p) { prog.set(p.id, next); await set(PKEY(p.id), next); }
  return { kind, unit, level, firstTry, total, firstClear: !old, shiny, newShiny: shiny && !old?.shiny };
}

/** the bread friend picked for 셈 빵집 problems (check it is baked before using it) */
export const chosenBread = () => progress().bread ?? null;
export async function chooseBread(key: string | null) {
  const p = currentProfile();
  if (!p) return;
  const next: Progress = { ...progress(), bread: key };
  prog.set(p.id, next);
  await set(PKEY(p.id), next);
}

/** 글씨 공방: 만난 숫자 친구 (digit → 처음 만난 레벨) */
export const metFriends = (): Record<number, number> => progress().met || {};
/** a digit written for the first time: returns true when it is a new friend */
export async function meetFriend(d: number, level: number): Promise<boolean> {
  const p = currentProfile();
  const cur = progress();
  if (cur.met && cur.met[d] != null) return false;
  const next: Progress = { ...cur, met: { ...(cur.met || {}), [d]: level } };
  if (p) { prog.set(p.id, next); await set(PKEY(p.id), next); }
  return true;
}
export const chosenPen = () => progress().pen ?? 0;
export async function choosePen(i: number) {
  const p = currentProfile();
  if (!p) return;
  const next: Progress = { ...progress(), pen: i };
  prog.set(p.id, next);
  await set(PKEY(p.id), next);
}

/** 한자 마을 */
export const hanjaProg = (): HanjaProg => progress().hanja || { learned: {} };
async function saveHanja(h: HanjaProg) {
  const p = currentProfile();
  const cur = progress();
  const today = dayKey();
  const next: Progress = { ...cur, hanja: h, days: cur.days.includes(today) ? cur.days : [...cur.days, today].slice(-400) };
  if (p) { prog.set(p.id, next); await set(PKEY(p.id), next); }
}
/** 한자 하나를 다 익힘 (도장 쾅): 처음이면 true */
export async function learnHanja(ch: string): Promise<boolean> {
  const h = hanjaProg(), old = h.learned[ch];
  await saveHanja({ ...h, learned: { ...h.learned, [ch]: { day: old?.day || dayKey(), at: Date.now(), n: (old?.n || 0) + 1 } } });
  return !old;
}
export async function setReviewDay(day = dayKey()) { await saveHanja({ ...hanjaProg(), reviewDay: day }); }
export async function shopMade() { const h = hanjaProg(); await saveHanja({ ...h, shop: (h.shop || 0) + 1 }); }
/** 한글 마을 */
export const hangulProg = (): HangulProg => ({ cons: {}, seen: {}, stamps: {}, syl: {}, ...(progress().hangul || {}) });
async function saveHangul(h: HangulProg) {
  const p = currentProfile();
  const cur = progress();
  const today = dayKey();
  const next: Progress = { ...cur, hangul: h, days: cur.days.includes(today) ? cur.days : [...cur.days, today].slice(-400) };
  if (p) { prog.set(p.id, next); await set(PKEY(p.id), next); }
}
/** 자음 하나를 다 익힘 (열매 쏙): 처음이면 true */
export async function learnCons(ch: string): Promise<boolean> {
  const h = hangulProg(), old = h.cons[ch];
  await saveHangul({ ...h, cons: { ...h.cons, [ch]: { day: old?.day || dayKey(), at: Date.now(), n: (old?.n || 0) + 1 } } });
  return !old;
}
/** 준비 운동을 끝까지 봄: 본 낱말 기록 */
export async function warmSeen(words: string[]) {
  const h = hangulProg(), seen = { ...h.seen };
  for (const w of words) seen[w] ??= dayKey();
  await saveHangul({ ...h, seen, warmDay: dayKey() });
}
/** 낱말 우표 받기: 새로 받은 낱말 목록 */
export async function addStamps(words: string[]): Promise<string[]> {
  const h = hangulProg(), stamps = { ...h.stamps }, fresh: string[] = [];
  for (const w of words) if (!stamps[w]) { stamps[w] = dayKey(); fresh.push(w); }
  await saveHangul({ ...h, stamps });
  return fresh;
}
/** 가나다라 밭에서 거둔 글자 */
export async function addSyl(list: string[]) {
  const h = hangulProg(), syl = { ...h.syl };
  for (const c of list) syl[c] ??= dayKey();
  await saveHangul({ ...h, syl });
}

/** 가장 최근에 익힌 자음 */
export function lastCons(): string | null {
  let best: [number, string] | null = null;
  for (const [ch, r] of Object.entries(hangulProg().cons)) if (!best || r.at > best[0]) best = [r.at, ch];
  return best ? best[1] : null;
}
/** 가장 최근에 익힌 한자 */
export function lastHanja(): string | null {
  let best: [number, string] | null = null;
  for (const [ch, r] of Object.entries(hanjaProg().learned)) if (!best || r.at > best[0]) best = [r.at, ch];
  return best ? best[1] : null;
}

/** the level this profile finished most recently (of one kind if given), or null */
export function lastPlayed(only?: Kind): { kind: Kind; unit: number; level: number } | null {
  let best: [number, string] | null = null;
  for (const [k, rec] of Object.entries(progress().levels)) if ((!only || k.startsWith(only + ':')) && (!best || rec.at > best[0])) best = [rec.at, k];
  if (!best) return null;
  const [kind, u, l] = best[1].split(':');
  return { kind: kind as Kind, unit: +u, level: +l };
}

/** wipe every profile and all progress (testing: start from the first-run screen) */
export async function resetAll() {
  await clear();
  cache = { profiles: [], currentId: null };
  prog.clear();
}
