import { useEffect, useState } from 'react';

import { FACTS } from '@/features/content';
import { EMPTY_STATE, sanitizeState } from '@/features/state';
import { readJSON, writeJSON } from '@/lib/storage';
import type { FactState } from '@/types';

const KEY = 'factState';

let current: FactState = EMPTY_STATE;
let loaded = false;
let loading: Promise<void> | null = null;
const listeners = new Set<(s: FactState) => void>();

function load(): Promise<void> {
  loading ??= readJSON<unknown>(KEY, EMPTY_STATE).then((raw) => {
    current = sanitizeState(raw, FACTS);
    loaded = true;
    listeners.forEach((l) => l(current));
  });
  return loading;
}

/**
 * Applies an update to the latest state (never a stale copy from a render),
 * then persists it. Waits for the stored state to load first so an early
 * update can't overwrite saved favorites or history.
 */
export async function updateFactState(fn: (s: FactState) => FactState): Promise<void> {
  await load();
  const next = fn(current);
  if (next === current) return;
  current = next;
  listeners.forEach((l) => l(current));
  await writeJSON(KEY, current);
}

export async function resetFactState(): Promise<void> {
  await updateFactState(() => EMPTY_STATE);
}

/** Favorites, read marks and history, shared live across screens. */
export function useFactState(): { state: FactState; ready: boolean } {
  const [state, setState] = useState(current);
  const [ready, setReady] = useState(loaded);
  useEffect(() => {
    const l = (s: FactState) => {
      setState(s);
      setReady(true);
    };
    listeners.add(l);
    void load().then(() => l(current));
    return () => {
      listeners.delete(l);
    };
  }, []);
  return { state, ready };
}
