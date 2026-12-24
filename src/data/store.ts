import AsyncStorage from '@react-native-async-storage/async-storage';
import { db, getMeta, insertWord, setMeta } from './db';
import { mock } from './mock';
import { syncNow } from './sync';

export type Voca = { id: string; en: string; fr: string; rw: string; createdAt: number };
export type Stats = Voca & { seen: number; correct: number; incorrect: number; revealed: number; last: Outcome | null; streak: number; lastSeenAt: number };
export type Outcome = 'correct' | 'incorrect' | 'revealed';

const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

let ready: Promise<void> | null = null;
// First run: keep words saved by the previous version, otherwise use the starter words.
const init = () => (ready ??= (async () => {
  if (getMeta('seeded')) return;
  let old: Voca[] = [];
  try { old = JSON.parse((await AsyncStorage.getItem('vocaloop_library_v1')) ?? '[]'); } catch {}
  db.withTransactionSync(() => {
    (old.length ? old : mock()).forEach((w) => insertWord(w));
    setMeta('seeded', '1');
  });
})().catch((e) => { ready = null; throw e; }));

export async function load(): Promise<Stats[]> {
  await init();
  const words = db.getAllSync<Stats>(`SELECT w.id, w.en, w.fr, w.rw, w.created_at AS createdAt,
    COUNT(a.id) AS seen, COALESCE(SUM(a.outcome='correct'),0) AS correct,
    COALESCE(SUM(a.outcome='incorrect'),0) AS incorrect, COALESCE(SUM(a.outcome='revealed'),0) AS revealed,
    (SELECT outcome FROM attempts WHERE word_id = w.id ORDER BY created_at DESC LIMIT 1) AS last,
    COALESCE(MAX(a.created_at),0) AS lastSeenAt
    FROM words w LEFT JOIN attempts a ON a.word_id = w.id WHERE w.deleted = 0 GROUP BY w.id ORDER BY w.created_at DESC`);
  const streaks: Record<string, number> = {};
  db.getAllSync<{ word_id: string; outcome: string }>('SELECT word_id, outcome FROM attempts ORDER BY created_at')
    .forEach((a) => { streaks[a.word_id] = a.outcome === 'correct' ? (streaks[a.word_id] ?? 0) + 1 : 0; });
  return words.map((w) => ({ ...w, streak: streaks[w.id] ?? 0 }));
}
export async function add(en: string, fr: string, rw: string) {
  await init();
  insertWord({ id: newId(), en, fr, rw, createdAt: Date.now() });
  syncNow();
}
export async function record(wordId: string, outcome: Outcome) {
  db.runSync('INSERT INTO attempts(id, word_id, outcome, created_at) VALUES(?,?,?,?)', newId(), wordId, outcome, Date.now());
  syncNow();
}
export async function update(w: Voca) {
  db.runSync('UPDATE words SET en=?, fr=?, rw=?, updated_at=?, synced=0 WHERE id=?', w.en.trim(), w.fr.trim(), w.rw.trim(), Date.now(), w.id);
  syncNow();
}
export async function remove(id: string) {
  db.runSync('UPDATE words SET deleted=1, updated_at=?, synced=0 WHERE id=?', Date.now(), id);
  syncNow();
}
/** Consecutive days with practice, ending today or yesterday. */
export function dayStreak(now = new Date()) {
  const days = new Set(db.getAllSync<{ t: number }>('SELECT created_at AS t FROM attempts').map((a) => new Date(a.t).toDateString()));
  const day = new Date(now);
  day.setHours(12, 0, 0, 0);
  if (!days.has(day.toDateString())) day.setDate(day.getDate() - 1);
  let n = 0;
  while (days.has(day.toDateString())) { n++; day.setDate(day.getDate() - 1); }
  return n;
}
