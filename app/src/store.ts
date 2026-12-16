// Saved on the device (IndexedDB). Up to 3 child profiles, each with its own id.
import { get, set } from 'idb-keyval';

export type CharKey = 'pento' | 'eraser' | 'scissors' | 'glue' | 'ruler';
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
