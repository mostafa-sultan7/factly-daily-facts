export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
}

export interface FactSource {
  /** Publisher or journal. */
  name: string;
  /** Article, page or paper the fact is based on. */
  detail: string;
  /** Publisher's website. */
  url: string;
}

export interface Fact {
  id: string;
  categoryId: string;
  title: string;
  shortDescription: string;
  description: string;
  source: FactSource;
  relatedFactIds: string[];
  /** Optional bundled image (require() key); the app falls back to the category artwork. */
  imageAsset?: string | null;
}

export interface HistoryEntry {
  id: string;
  viewedAt: string;
}

/** User state kept in AsyncStorage. Timestamps are ISO strings. */
export interface FactState {
  favorites: Record<string, string>;
  read: Record<string, string>;
  history: HistoryEntry[];
}
