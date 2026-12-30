import { db } from './db';
import { syncNow } from './sync';
import { supabase } from './sync';

export const TENSES = { present: 'Présent', passe_compose: 'Passé composé', en_train: 'En train de (continuous)', imparfait: 'Imparfait', futur: 'Futur simple' };
export const PRONOUNS = ['je', 'tu', 'il/elle', 'nous', 'vous', 'ils/elles'];
export type Tense = keyof typeof TENSES;
export type Forms = Record<Tense, string[]>;
export type Verb = { id: string; infinitive: string; tenses: Forms };

/** Always 5 tenses of 6 strings, whatever the source sent. */
export const shape = (t: any): Forms => Object.fromEntries(Object.keys(TENSES).map((k) => [k, PRONOUNS.map((_, i) => String(t?.[k]?.[i] ?? ''))])) as Forms;
/** Fills only empty forms, so typed text is never overwritten. */
export const fill = (mine: Forms, other: Forms): Forms => Object.fromEntries(Object.entries(mine).map(([k, v]) => [k, v.map((x, i) => x.trim() ? x : other[k as Tense][i])])) as Forms;

export const listVerbs = (): Verb[] => db.getAllSync<{ id: string; infinitive: string; tenses: string }>('SELECT id, infinitive, tenses FROM verbs WHERE deleted = 0 ORDER BY infinitive')
  .map((v) => ({ ...v, tenses: shape(JSON.parse(v.tenses)) }));

export function saveVerb(v: Verb) {
  const now = Date.now();
  db.runSync(`INSERT INTO verbs(id,infinitive,tenses,created_at,updated_at) VALUES(?,?,?,?,?)
    ON CONFLICT(id) DO UPDATE SET infinitive=excluded.infinitive, tenses=excluded.tenses, updated_at=excluded.updated_at, synced=0`,
    v.id, v.infinitive.trim(), JSON.stringify(v.tenses), now, now);
  syncNow();
}
export function removeVerb(id: string) {
  db.runSync('UPDATE verbs SET deleted=1, updated_at=?, synced=0 WHERE id=?', Date.now(), id);
  syncNow();
}
export const newVerb = (infinitive = ''): Verb => ({ id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`, infinitive, tenses: shape(null) });

export async function conjugate(verb: string): Promise<{ infinitive: string; tenses: Forms }> {
  if (!supabase || !(await supabase.auth.getSession()).data.session) throw new Error('Sign in to use AI (long-press the title).');
  const { data, error } = await supabase.functions.invoke('vocaloop-conjugate', { body: { verb }, timeout: 18000 });
  if (data?.error) throw new Error(data.error);
  if (error || !data?.tenses) throw new Error('AI is unavailable. Try again.');
  return { infinitive: String(data.infinitive || verb), tenses: shape(data.tenses) };
}
