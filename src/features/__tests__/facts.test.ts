import { CATEGORIES, FACTS, contextList, factAsText, factsInCategory, getFact, neighbors, relatedFacts, searchFacts } from '../content';
import { dailyFactId, randomFactId, recentDailyFacts, seededRandom, upcomingDailyFacts } from '../daily';
import { EMPTY_STATE, MAX_HISTORY, addHistory, favoriteIds, readProgress, sanitizeState, setRead, toggleFavorite } from '../state';
import { addDays } from '@/lib/date';

describe('content integrity', () => {
  it('has unique ids, valid categories and related facts', () => {
    expect(new Set(FACTS.map((f) => f.id)).size).toBe(FACTS.length);
    const cats = new Set(CATEGORIES.map((c) => c.id));
    for (const f of FACTS) {
      expect(cats.has(f.categoryId)).toBe(true);
      expect(f.relatedFactIds.length).toBeGreaterThan(0);
      for (const r of f.relatedFactIds) {
        expect(getFact(r)).toBeDefined();
        expect(r).not.toBe(f.id);
      }
    }
  });

  it('gives every fact a title, explanation and an https source', () => {
    for (const f of FACTS) {
      expect(f.title.length).toBeGreaterThan(10);
      expect(f.shortDescription.length).toBeGreaterThan(10);
      expect(f.description.length).toBeGreaterThan(f.shortDescription.length);
      expect(f.source.name.length).toBeGreaterThan(2);
      expect(f.source.detail.length).toBeGreaterThan(2);
      expect(f.source.url).toMatch(/^https:\/\/[a-z0-9.-]+\.[a-z]{2,}(\/\S*)?$/);
    }
  });

  it('covers all ten categories with at least six facts each', () => {
    expect(CATEGORIES).toHaveLength(10);
    for (const c of CATEGORIES) expect(factsInCategory(c.id).length).toBeGreaterThanOrEqual(6);
  });
});

describe('navigation', () => {
  it('wraps previous and next within a context', () => {
    const list = contextList('cat:space');
    const first = list[0]!.id;
    const last = list[list.length - 1]!.id;
    expect(neighbors(list, first)).toEqual({ prev: last, next: list[1]!.id, index: 0 });
    expect(neighbors(list, last).next).toBe(first);
    expect(neighbors(list, 'missing')).toEqual({ prev: null, next: null, index: -1 });
    expect(neighbors(list.slice(0, 1), first)).toMatchObject({ prev: null, next: null });
  });

  it('builds the favorites context in the given order and skips unknown ids', () => {
    expect(contextList('favorites', ['rec-bolt', 'nope', 'sci-ice']).map((f) => f.id)).toEqual(['rec-bolt', 'sci-ice']);
  });

  it('lists explicit related facts first, then fills from the category', () => {
    const fact = getFact('sci-ice')!;
    const rel = relatedFacts(fact, 4);
    expect(rel.slice(0, 2).map((f) => f.id)).toEqual(fact.relatedFactIds);
    expect(rel).toHaveLength(4);
    expect(rel.map((f) => f.id)).not.toContain('sci-ice');
  });
});

describe('searchFacts', () => {
  it('requires every term and ranks title matches first', () => {
    const hits = searchFacts('venus day');
    expect(hits[0]?.fact.id).toBe('space-venus');
    expect(searchFacts('venus zzzz')).toEqual([]);
  });

  it('is case and accent insensitive and searches sources', () => {
    expect(searchFacts('JONSSON').map((h) => h.fact.id)).toContain('ani-tardigrade');
    expect(searchFacts('nasa').length).toBeGreaterThan(3);
  });

  it('filters by category and ignores empty queries', () => {
    expect(searchFacts('the', 'records').every((h) => h.fact.categoryId === 'records')).toBe(true);
    expect(searchFacts('   ')).toEqual([]);
  });
});

describe('daily fact', () => {
  it('is stable for a date and does not repeat within a cycle', () => {
    expect(dailyFactId('2026-05-01', FACTS)).toBe(dailyFactId('2026-05-01', FACTS));
    const start = '2024-01-01';
    const cycle = Array.from({ length: FACTS.length }, (_, i) => dailyFactId(addDays(start, i), FACTS));
    expect(new Set(cycle).size).toBe(FACTS.length);
  });

  it('lists recent and upcoming days', () => {
    const recent = recentDailyFacts('2026-05-10', 7, FACTS);
    expect(recent).toHaveLength(7);
    expect(recent[0]).toEqual({ date: '2026-05-10', id: dailyFactId('2026-05-10', FACTS) });
    expect(upcomingDailyFacts('2026-05-10', false, 3, FACTS).map((d) => d.date)).toEqual(['2026-05-11', '2026-05-12', '2026-05-13']);
    expect(upcomingDailyFacts('2026-05-10', true, 2, FACTS)[0]?.date).toBe('2026-05-10');
  });

  it('handles an empty library', () => {
    expect(dailyFactId('2026-05-10', [])).toBeNull();
  });
});

describe('randomFactId', () => {
  it('prefers unread facts and avoids the current one', () => {
    const read = Object.fromEntries(FACTS.slice(1).map((f) => [f.id, 'x']));
    expect(randomFactId(FACTS, read, null, seededRandom(1))).toBe(FACTS[0]!.id);
    for (let i = 0; i < 20; i++) expect(randomFactId(FACTS, {}, 'sci-ice', seededRandom(i))).not.toBe('sci-ice');
    expect(randomFactId(FACTS.slice(0, 1), {}, FACTS[0]!.id)).toBe(FACTS[0]!.id);
  });
});

describe('user state', () => {
  it('toggles favorites and orders them newest first', () => {
    let s = toggleFavorite(EMPTY_STATE, 'a', '2026-01-01T00:00:00Z');
    s = toggleFavorite(s, 'b', '2026-01-02T00:00:00Z');
    expect(favoriteIds(s)).toEqual(['b', 'a']);
    s = toggleFavorite(s, 'a', '2026-01-03T00:00:00Z');
    expect(favoriteIds(s)).toEqual(['b']);
  });

  it('keeps the first read time and can unmark', () => {
    let s = setRead(EMPTY_STATE, 'a', true, 't1');
    s = setRead(s, 'a', true, 't2');
    expect(s.read.a).toBe('t1');
    expect(setRead(s, 'a', false, 't3').read.a).toBeUndefined();
  });

  it('dedupes and caps history', () => {
    let s = EMPTY_STATE;
    s = addHistory(s, 'a', '1');
    s = addHistory(s, 'b', '2');
    s = addHistory(s, 'a', '3');
    expect(s.history.map((h) => h.id)).toEqual(['a', 'b']);
    expect(addHistory(s, 'a', '4')).toBe(s);
    for (let i = 0; i < 150; i++) s = addHistory(s, `x${i}`, String(i));
    expect(s.history).toHaveLength(MAX_HISTORY);
  });

  it('sanitizes stored state against current content', () => {
    const s = sanitizeState({ favorites: { 'sci-ice': 't', gone: 't', 'rec-bolt': 5 }, read: null, history: [{ id: 'sci-ice', viewedAt: 't' }, { id: 'gone', viewedAt: 't' }, 'junk'] }, FACTS);
    expect(s).toEqual({ favorites: { 'sci-ice': 't' }, read: {}, history: [{ id: 'sci-ice', viewedAt: 't' }] });
    expect(sanitizeState(null, FACTS)).toEqual(EMPTY_STATE);
  });

  it('counts read progress', () => {
    const s = setRead(EMPTY_STATE, 'sci-ice', true, 't');
    expect(readProgress(s, factsInCategory('science'))).toEqual({ read: 1, total: 6 });
  });
});

describe('factAsText', () => {
  it('includes title, explanation and source', () => {
    const t = factAsText(getFact('rec-bolt')!);
    expect(t).toContain('9.58');
    expect(t).toContain('Source: World Athletics');
  });
});
