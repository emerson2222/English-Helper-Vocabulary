import * as SQLite from 'expo-sqlite';

export const db = SQLite.openDatabaseSync('vocaloop.db');
db.execSync(`PRAGMA journal_mode = WAL;
CREATE TABLE IF NOT EXISTS words(id TEXT PRIMARY KEY, en TEXT NOT NULL, fr TEXT NOT NULL, rw TEXT NOT NULL, created_at INTEGER NOT NULL, synced INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS attempts(id TEXT PRIMARY KEY, word_id TEXT NOT NULL, outcome TEXT NOT NULL, created_at INTEGER NOT NULL, synced INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS meta(k TEXT PRIMARY KEY, v TEXT NOT NULL);`);

export const getMeta = (k: string) => db.getFirstSync<{ v: string }>('SELECT v FROM meta WHERE k = ?', k)?.v;
export const setMeta = (k: string, v: string) => db.runSync('INSERT OR REPLACE INTO meta VALUES(?, ?)', k, v);
export const insertWord = (w: { id: string; en: string; fr: string; rw: string; createdAt: number }, synced = 0) =>
  db.runSync('INSERT OR IGNORE INTO words VALUES(?,?,?,?,?,?)', w.id, w.en, w.fr, w.rw, w.createdAt, synced);
