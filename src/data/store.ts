import AsyncStorage from '@react-native-async-storage/async-storage';
import { db, getMeta, insertWord, setMeta } from './db';
import { mock } from './mock';
import { syncNow } from './sync';

export type Voca = { id: string; en: string; fr: string; rw: string; createdAt: number };
export type Stats = Voca & { seen: number; correct: number; incorrect: number; revealed: number; last: Outcome | null; lastSeenAt: number };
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
  return db.getAllSync<Stats>(`SELECT w.id, w.en, w.fr, w.rw, w.created_at AS createdAt,
    COUNT(a.id) AS seen, COALESCE(SUM(a.outcome='correct'),0) AS correct,
    COALESCE(SUM(a.outcome='incorrect'),0) AS incorrect, COALESCE(SUM(a.outcome='revealed'),0) AS revealed,
    (SELECT outcome FROM attempts WHERE word_id = w.id ORDER BY created_at DESC LIMIT 1) AS last,
    COALESCE(MAX(a.created_at),0) AS lastSeenAt
    FROM words w LEFT JOIN attempts a ON a.word_id = w.id GROUP BY w.id ORDER BY w.created_at DESC`);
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
