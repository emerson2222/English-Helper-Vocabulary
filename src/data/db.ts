import * as SQLite from 'expo-sqlite';

export const db = SQLite.openDatabaseSync('vocaloop.db');
db.execSync(`PRAGMA journal_mode = WAL;
CREATE TABLE IF NOT EXISTS words(id TEXT PRIMARY KEY, en TEXT NOT NULL, fr TEXT NOT NULL, rw TEXT NOT NULL, created_at INTEGER NOT NULL, synced INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS attempts(id TEXT PRIMARY KEY, word_id TEXT NOT NULL, outcome TEXT NOT NULL, created_at INTEGER NOT NULL, synced INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS verbs(id TEXT PRIMARY KEY, infinitive TEXT NOT NULL, tenses TEXT NOT NULL, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL DEFAULT 0, deleted INTEGER NOT NULL DEFAULT 0, synced INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS meta(k TEXT PRIMARY KEY, v TEXT NOT NULL);`);

const cols = db.getAllSync<{ name: string }>('PRAGMA table_info(words)').map((x) => x.name);
if (!cols.includes('updated_at')) db.execSync('ALTER TABLE words ADD COLUMN updated_at INTEGER NOT NULL DEFAULT 0; ALTER TABLE words ADD COLUMN deleted INTEGER NOT NULL DEFAULT 0;');

export const getMeta = (k: string) => db.getFirstSync<{ v: string }>('SELECT v FROM meta WHERE k = ?', k)?.v;
export const setMeta = (k: string, v: string) => db.runSync('INSERT OR REPLACE INTO meta VALUES(?, ?)', k, v);
type Word = { id: string; en: string; fr: string; rw: string; createdAt: number; updatedAt?: number; deleted?: boolean };
// The newest edit wins, so an older copy never overwrites a newer one.
export const insertWord = (w: Word, synced = 0) =>
  db.runSync(`INSERT INTO words(id,en,fr,rw,created_at,synced,updated_at,deleted) VALUES(?,?,?,?,?,?,?,?)
    ON CONFLICT(id) DO UPDATE SET en=excluded.en, fr=excluded.fr, rw=excluded.rw, updated_at=excluded.updated_at, deleted=excluded.deleted, synced=excluded.synced
    WHERE excluded.updated_at > words.updated_at`, w.id, w.en, w.fr, w.rw, w.createdAt, synced, w.updatedAt ?? 0, w.deleted ? 1 : 0);
