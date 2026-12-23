import AsyncStorage from '@react-native-async-storage/async-storage';
import { mock } from './mock';

export type Voca = { id: string; en: string; fr: string; rw: string; createdAt: number; seenCount: number; missedCount: number; revealedCount: number; lastSeenAt: number };
export type Outcome = 'correct' | 'incorrect' | 'revealed';
const KEY = 'vocaloop_library_v1';

export async function load(): Promise<Voca[]> {
  try {
    const items = JSON.parse((await AsyncStorage.getItem(KEY)) ?? '[]');
    return Array.isArray(items) && items.length ? items : mock();
  } catch { return mock(); }
}
const save = (items: Voca[]) => AsyncStorage.setItem(KEY, JSON.stringify(items));

export async function add(en: string, fr: string, rw: string) {
  const id = `v_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  await save([{ id, en, fr, rw, createdAt: Date.now(), seenCount: 0, missedCount: 0, revealedCount: 0, lastSeenAt: 0 }, ...(await load())]);
}
export async function record(id: string, outcome: Outcome) {
  const items = await load();
  const t = items.find((i) => i.id === id);
  if (!t) return;
  t.seenCount += 1;
  t.lastSeenAt = Date.now();
  if (outcome === 'correct') t.missedCount = Math.max(0, t.missedCount - 1);
  else if (outcome === 'incorrect') t.missedCount += 2;
  else { t.revealedCount += 1; t.missedCount += 1; }
  await save(items);
}
