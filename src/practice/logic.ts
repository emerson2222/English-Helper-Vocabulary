import type { Stats } from '../data/store';

const DAY = 86400000;
// Known words return after 1, 3, 7, then 14 days; missed words return sooner.
export function weight(w: Stats, now = Date.now()) {
  if (!w.seen) return 6;
  if (w.last !== 'correct') return 5;
  return now - w.lastSeenAt >= [1, 3, 7, 14][Math.min(w.streak, 4) - 1] * DAY ? 3 : 0.3;
}

/** Weighted sample without replacement; differs from the previous round when possible. */
export function buildQueue(library: Stats[], previous: string[] = [], size = 10, random = Math.random): Stats[] {
  const queue = library
    .map((w) => ({ w, k: Math.pow(random(), 1 / weight(w)) }))
    .sort((a, b) => b.k - a.k)
    .slice(0, size)
    .map((x) => x.w);
  if (queue.length > 1 && queue.map((w) => w.id).join() === previous.join()) queue.push(queue.shift()!);
  if (queue.length > 1 && queue[0].id === previous[previous.length - 1]) queue.push(queue.shift()!);
  return queue;
}

const normalize = (t: string) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, ' ').replace(/[.,!?;:"()\-]/g, '').replace(/\s+/g, ' ').trim();

const stripArticle = (t: string) => t.replace(/^(le|la|l|les|un|une|des)\s+/, '');
function oneEdit(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const skipA = a.length >= b.length ? 1 : 0, skipB = b.length >= a.length ? 1 : 0;
  return a.slice(i + skipA) === b.slice(i + skipB);
}

export type Verdict = 'correct' | 'almost' | 'incorrect';
export function judge(answer: string, expected: string): Verdict {
  const a = normalize(answer), e = normalize(expected);
  if (!a || !e) return 'incorrect';
  if (a === e) return 'correct';
  const x = stripArticle(a), y = stripArticle(e);
  return x === y || (y.length >= 4 && oneEdit(x, y)) ? 'almost' : 'incorrect';
}
export const sameWord = (a: string, b: string) => normalize(a) === normalize(b);

/** Fewest edits needed to find the query anywhere inside the text; null when too different. */
export function fuzzyScore(query: string, text: string): number | null {
  const q = normalize(query), t = normalize(text);
  let row: number[] = new Array(t.length + 1).fill(0);
  for (let i = 1; i <= q.length; i++) {
    const next = [i];
    for (let j = 1; j <= t.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (q[i - 1] === t[j - 1] ? 0 : 1));
    row = next;
  }
  const best = Math.min(...row);
  return best <= (q.length < 4 ? 0 : q.length < 8 ? 1 : 2) ? best : null;
}
