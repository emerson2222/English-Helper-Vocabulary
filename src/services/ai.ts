import { supabase } from '../data/sync';

export type Suggestion = { english: string; kinyarwanda: string; explanation: string };
const cache = new Map<string, Suggestion>();

export async function suggest(french: string, english = ''): Promise<Suggestion> {
  const id = french.trim().toLowerCase();
  const hit = cache.get(id);
  if (hit) return hit;
  if (!supabase) throw new Error('AI is not configured. Type manually.');
  if (!(await supabase.auth.getSession()).data.session) throw new Error('Sign in to use AI (long-press the title).');
  const { data, error } = await supabase.functions.invoke('vocaloop-ai', { body: { french, english }, timeout: 12000 });
  if (error || typeof data?.english !== 'string') throw new Error('AI is unavailable. Type manually.');
  const result = { english: data.english, kinyarwanda: String(data.kinyarwanda ?? ''), explanation: String(data.explanation ?? '') };
  cache.set(id, result);
  return result;
}
