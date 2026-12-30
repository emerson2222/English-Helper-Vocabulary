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

export type Message = { role: 'user' | 'assistant'; content: string };

export async function ask(french: string, english: string, messages: Message[]): Promise<string> {
  if (!supabase) throw new Error('AI is not configured.');
  if (!(await supabase.auth.getSession()).data.session) throw new Error('Sign in to use AI (long-press the title).');
  const { data, error } = await supabase.functions.invoke('vocaloop-ai', { body: { french, english, messages }, timeout: 12000 });
  if (error || typeof data?.reply !== 'string') throw new Error('AI is unavailable. Try again.');
  return data.reply;
}
