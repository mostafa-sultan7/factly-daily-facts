import categoriesJson from '@/data/categories.json';
import factsJson from '@/data/facts.json';
import type { Category, Fact } from '@/types';

export const CATEGORIES = categoriesJson as Category[];
export const FACTS = factsJson as Fact[];

const factIndex = new Map(FACTS.map((f) => [f.id, f]));
const categoryIndex = new Map(CATEGORIES.map((c) => [c.id, c]));

export function getFact(id: string): Fact | undefined {
  return factIndex.get(id);
}

export function getCategory(id: string): Category | undefined {
  return categoryIndex.get(id);
}

export function factsInCategory(categoryId: string, facts: readonly Fact[] = FACTS): Fact[] {
  return facts.filter((f) => f.categoryId === categoryId);
}

/** Related facts listed on the fact itself, then others from the same category. */
export function relatedFacts(fact: Fact, limit = 3, facts: readonly Fact[] = FACTS): Fact[] {
  const out: Fact[] = [];
  const seen = new Set([fact.id]);
  const push = (f: Fact | undefined) => {
    if (f && !seen.has(f.id) && out.length < limit) {
      seen.add(f.id);
      out.push(f);
    }
  };
  fact.relatedFactIds.forEach((id) => push(facts.find((f) => f.id === id)));
  facts.filter((f) => f.categoryId === fact.categoryId).forEach(push);
  return out;
}

/** The list a fact is browsed within, so previous / next stay in context. */
export type BrowseContext = 'all' | `cat:${string}` | 'favorites';

export function contextList(context: BrowseContext, favoriteIds: readonly string[] = [], facts: readonly Fact[] = FACTS): Fact[] {
  if (context === 'all') return [...facts];
  if (context === 'favorites') return favoriteIds.map((id) => facts.find((f) => f.id === id)).filter((f): f is Fact => !!f);
  return facts.filter((f) => `cat:${f.categoryId}` === context);
}

/** Previous and next ids in `list`, wrapping around the ends. */
export function neighbors(list: readonly Fact[], id: string): { prev: string | null; next: string | null; index: number } {
  const i = list.findIndex((f) => f.id === id);
  if (i < 0 || list.length < 2) return { prev: null, next: null, index: i };
  return { prev: list[(i - 1 + list.length) % list.length]!.id, next: list[(i + 1) % list.length]!.id, index: i };
}

function fold(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[’']/g, "'");
}

export interface SearchHit {
  fact: Fact;
  score: number;
}

/**
 * Every term must match somewhere; matches in the title weigh most, then the
 * short description, the explanation and finally the source.
 */
export function searchFacts(query: string, categoryId: string | null = null, facts: readonly Fact[] = FACTS): SearchHit[] {
  const terms = fold(query).split(/\s+/).filter((t) => t.length > 0);
  if (!terms.length) return [];
  const hits: SearchHit[] = [];
  for (const fact of facts) {
    if (categoryId && fact.categoryId !== categoryId) continue;
    const title = fold(fact.title);
    const short = fold(fact.shortDescription);
    const body = fold(fact.description);
    const source = fold(`${fact.source.name} ${fact.source.detail}`);
    const category = fold(getCategory(fact.categoryId)?.name ?? '');
    let score = 0;
    let all = true;
    for (const t of terms) {
      const s = (title.includes(t) ? 10 : 0) + (short.includes(t) ? 5 : 0) + (category.includes(t) ? 3 : 0) + (body.includes(t) ? 2 : 0) + (source.includes(t) ? 1 : 0);
      if (!s) {
        all = false;
        break;
      }
      score += s;
    }
    if (all) hits.push({ fact, score });
  }
  return hits.sort((a, b) => b.score - a.score || a.fact.title.localeCompare(b.fact.title));
}

/** Plain-text version for sharing or copying. */
export function factAsText(fact: Fact): string {
  return `Did you know? ${fact.title}\n\n${fact.description}\n\nSource: ${fact.source.name}, ${fact.source.detail} (${fact.source.url})`;
}
