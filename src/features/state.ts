import type { Fact, FactState } from '@/types';

export const MAX_HISTORY = 100;

export const EMPTY_STATE: FactState = { favorites: {}, read: {}, history: [] };

export function toggleFavorite(state: FactState, id: string, now: string): FactState {
  const favorites = { ...state.favorites };
  if (favorites[id]) delete favorites[id];
  else favorites[id] = now;
  return { ...state, favorites };
}

export function setRead(state: FactState, id: string, read: boolean, now: string): FactState {
  const next = { ...state.read };
  if (read) next[id] = state.read[id] ?? now;
  else delete next[id];
  return { ...state, read: next };
}

/** Moves the fact to the top of the history, keeping one entry per fact. */
export function addHistory(state: FactState, id: string, now: string): FactState {
  if (state.history[0]?.id === id) return state;
  return { ...state, history: [{ id, viewedAt: now }, ...state.history.filter((h) => h.id !== id)].slice(0, MAX_HISTORY) };
}

/** Ids sorted by when they were favorited, newest first. */
export function favoriteIds(state: FactState): string[] {
  return Object.entries(state.favorites)
    .sort((a, b) => b[1].localeCompare(a[1]))
    .map(([id]) => id);
}

/** Drops ids that no longer exist in the bundled content (e.g. after an app update). */
export function sanitizeState(raw: unknown, facts: readonly Fact[]): FactState {
  const known = new Set(facts.map((f) => f.id));
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Partial<FactState>;
  const pick = (r: unknown) =>
    Object.fromEntries(Object.entries(r && typeof r === 'object' ? (r as Record<string, unknown>) : {}).filter(([k, v]) => known.has(k) && typeof v === 'string')) as Record<string, string>;
  const history = Array.isArray(obj.history) ? obj.history.filter((h) => h && typeof h.id === 'string' && known.has(h.id) && typeof h.viewedAt === 'string') : [];
  return { favorites: pick(obj.favorites), read: pick(obj.read), history: history.slice(0, MAX_HISTORY) };
}

export function readProgress(state: FactState, facts: readonly Fact[]): { read: number; total: number } {
  return { read: facts.filter((f) => state.read[f.id]).length, total: facts.length };
}
