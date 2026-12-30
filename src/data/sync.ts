import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { db, getMeta, insertWord, setMeta } from './db';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const supabase = url && key && !key.startsWith('sb_secret_')
  ? createClient(url, key, { auth: { storage: AsyncStorage, persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } })
  : null;

const tables = [
  { local: 'words', remote: 'vocaloop_words', cols: ['id', 'en', 'fr', 'rw', 'created_at', 'updated_at', 'deleted'] },
  { local: 'attempts', remote: 'vocaloop_attempts', cols: ['id', 'word_id', 'outcome', 'created_at'] },
  { local: 'verbs', remote: 'vocaloop_verbs', cols: ['id', 'infinitive', 'tenses', 'created_at', 'updated_at', 'deleted'] },
];

async function run(): Promise<string> {
  if (!supabase) return 'Supabase is not configured.';
  const uid = (await supabase.auth.getSession()).data.session?.user.id;
  if (!uid) return 'Saved on this phone. Sign in to sync.';
  if ((getMeta('owner') ?? uid) !== uid) return 'This phone is linked to another account.';
  setMeta('owner', uid);

  // Push. Rows are never edited, so duplicates are ignored and nothing is overwritten.
  for (const t of tables) {
    for (;;) {
      const rows = db.getAllSync<Record<string, any>>(`SELECT ${t.cols} FROM ${t.local} WHERE synced = 0 LIMIT 200`);
      if (!rows.length) break;
      const { error } = await supabase.from(t.remote).upsert(rows.map((r) => ({ ...r, owner_id: uid, ...(t.local !== 'attempts' && { deleted: !!r.deleted }), ...(t.local === 'verbs' && { tenses: JSON.parse(r.tenses) }) })), { onConflict: 'owner_id,id', ignoreDuplicates: t.local === 'attempts' });
      if (error) throw error;
      db.withTransactionSync(() => rows.forEach((r) => t.local !== 'attempts'
        ? db.runSync(`UPDATE ${t.local} SET synced = 1 WHERE id = ? AND updated_at = ?`, r.id, r.updated_at)
        : db.runSync('UPDATE attempts SET synced = 1 WHERE id = ?', r.id)));
    }
  }
  // Pull rows newer than the last sync, with a 5 minute overlap.
  for (const t of tables) {
    const since = getMeta('cursor_' + t.local) ?? '1970-01-01T00:00:00Z';
    let newest = 0;
    for (let from = 0; ; from += 500) {
      const { data, error } = await supabase.from(t.remote).select('*').gt('synced_at', since).order('synced_at').order('id').range(from, from + 499);
      if (error) throw error;
      db.withTransactionSync(() => data.forEach((r: any) => {
        if (t.local === 'words') insertWord({ ...r, createdAt: r.created_at, updatedAt: r.updated_at }, 1);
        else if (t.local === 'verbs') db.runSync(`INSERT INTO verbs VALUES(?,?,?,?,?,?,1) ON CONFLICT(id) DO UPDATE SET infinitive=excluded.infinitive, tenses=excluded.tenses,
          updated_at=excluded.updated_at, deleted=excluded.deleted, synced=1 WHERE excluded.updated_at > verbs.updated_at`, r.id, r.infinitive, JSON.stringify(r.tenses), r.created_at, r.updated_at, r.deleted ? 1 : 0);
        else db.runSync('INSERT OR IGNORE INTO attempts VALUES(?,?,?,?,1)', r.id, r.word_id, r.outcome, r.created_at);
        newest = Math.max(newest, Date.parse(r.synced_at));
      }));
      if (data.length < 500) break;
    }
    if (newest) setMeta('cursor_' + t.local, new Date(newest - 300000).toISOString());
  }
  return 'Synced.';
}

let running: Promise<string> | null = null;
let again = false;
export function syncNow(): Promise<string> {
  if (running) { again = true; return running; }
  running = run()
    .catch(() => 'Offline. Changes are saved and will sync later.')
    .finally(() => { running = null; if (again) { again = false; syncNow(); } });
  return running;
}
