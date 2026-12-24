import type { Stats } from '../data/store';

export function weight(w: Stats, now = Date.now()) {
  if (!w.seen || now - w.createdAt < 2 * 86400000) return 6;
  if (w.last !== 'correct' || w.incorrect + w.revealed > w.correct) return 3 + Math.min(w.incorrect + w.revealed, 3) / 2;
  return 1 + Math.min((now - w.lastSeenAt) / (7 * 86400000), 1);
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

export function isMatch(answer: string, expected: string) {
  const a = normalize(answer), e = normalize(expected);
  if (!a || !e) return false;
  const bare = e.replace(/^(le|la|l|les|un|une|des)\s+/, '');
  return a === e || (bare.length > 1 && a === bare);
}
