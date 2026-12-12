import { addDays, diffDays, type DateKey } from '@/lib/date';
import type { Fact } from '@/types';

const EPOCH: DateKey = '2024-01-01';

export function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(items: readonly T[], rand: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

/**
 * The fact of the day. Facts are walked in a fixed shuffled order, so no fact
 * repeats until every fact has been shown; each full cycle uses a new order.
 */
export function dailyFactId(date: DateKey, facts: readonly Fact[]): string | null {
  if (!facts.length) return null;
  const ids = [...facts.map((f) => f.id)].sort();
  const day = Math.max(0, diffDays(EPOCH, date));
  const cycle = Math.floor(day / ids.length);
  const order = shuffle(ids, seededRandom(hashString(`cycle-${cycle}`)));
  return order[day % ids.length]!;
}

/** Daily facts for the `n` days ending on `date`, newest first. */
export function recentDailyFacts(date: DateKey, n: number, facts: readonly Fact[]): { date: DateKey; id: string }[] {
  const out: { date: DateKey; id: string }[] = [];
  for (let i = 0; i < n; i++) {
    const d = addDays(date, -i);
    if (diffDays(EPOCH, d) < 0) break;
    const id = dailyFactId(d, facts);
    if (id) out.push({ date: d, id });
  }
  return out;
}

/** Days (starting tomorrow or today) to schedule daily-fact notifications for. */
export function upcomingDailyFacts(from: DateKey, includeFrom: boolean, n: number, facts: readonly Fact[]): { date: DateKey; id: string }[] {
  const start = includeFrom ? from : addDays(from, 1);
  return Array.from({ length: n }, (_, i) => addDays(start, i))
    .map((d) => ({ date: d, id: dailyFactId(d, facts) }))
    .filter((x): x is { date: DateKey; id: string } => !!x.id);
}

/** A random fact, preferring unread ones and never the current fact when there is a choice. */
export function randomFactId(facts: readonly Fact[], read: Readonly<Record<string, string>>, excludeId: string | null, rand: () => number = Math.random): string | null {
  const pool = facts.filter((f) => f.id !== excludeId);
  if (!pool.length) return facts[0]?.id ?? null;
  const unread = pool.filter((f) => !read[f.id]);
  const from = unread.length ? unread : pool;
  return from[Math.floor(rand() * from.length)]!.id;
}
