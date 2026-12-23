import type { Voca } from '../data/store';

export function buildQueue(library: Voca[], count = 6): Voca[] {
  const total = Math.min(count, library.length * 2);
  const queue: Voca[] = [];
  const now = Date.now();
  for (let i = 0; i < total; i++) {
    const pool = library.length > 1 ? library.filter((v) => v.id !== queue[i - 1]?.id) : library;
    const weights = pool.map((v) => {
      const novelty = v.seenCount === 0 ? 4 : 1 / (1 + v.seenCount * 0.45);
      const recency = now - v.createdAt < 86400000 ? 1.8 : 1;
      return Math.max(0.25, novelty * recency * (1 + v.missedCount * 1.75));
    });
    let t = Math.random() * weights.reduce((a, b) => a + b, 0);
    const index = weights.findIndex((w) => (t -= w) <= 0);
    queue.push(pool[index < 0 ? pool.length - 1 : index]);
  }
  return queue;
}

const normalize = (t: string) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, ' ').replace(/[.,!?;:"()\-]/g, '').replace(/\s+/g, ' ').trim();

export function isMatch(answer: string, expected: string) {
  const a = normalize(answer), e = normalize(expected);
  if (!a || !e) return false;
  const bare = e.replace(/^(le|la|l|les|un|une|des)\s+/, '');
  return a === e || (bare.length > 1 && a === bare);
}
