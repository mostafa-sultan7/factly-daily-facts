import React, { useMemo, useState } from 'react';

import { AppText, Card, Chip, ChipRow, EmptyState, LoadingView, Screen, TextField } from '@/components/ui';
import { FactList } from '@/components/facts';
import { CATEGORIES, searchFacts } from '@/features/content';
import { useFactState } from '@/hooks/useFactState';
import { plural } from '@/lib/format';

const SUGGESTIONS = ['moon', 'heart', 'ocean', 'memory', 'record', 'Britannica'];

export default function Search() {
  const { state, ready } = useFactState();
  const [query, setQuery] = useState('');
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const hits = useMemo(() => searchFacts(query, categoryId), [query, categoryId]);
  if (!ready) return <LoadingView />;
  const hasQuery = query.trim().length > 0;
  return (
    <Screen>
      <TextField
        placeholder="Search facts, topics or sources"
        value={query}
        onChangeText={setQuery}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        accessibilityLabel="Search facts"
        clearButtonMode="while-editing"
      />
      <ChipRow>
        <Chip label="All" selected={!categoryId} onPress={() => setCategoryId(null)} />
        {CATEGORIES.map((c) => (
          <Chip key={c.id} label={c.name} color={c.color} selected={categoryId === c.id} onPress={() => setCategoryId(categoryId === c.id ? null : c.id)} />
        ))}
      </ChipRow>
      {!hasQuery ? (
        <>
          <AppText variant="label" tone="muted">
            Try searching for
          </AppText>
          <ChipRow>
            {SUGGESTIONS.map((s) => (
              <Chip key={s} label={s} icon="search" onPress={() => setQuery(s)} />
            ))}
          </ChipRow>
        </>
      ) : hits.length ? (
        <>
          <AppText variant="label" tone="muted">
            {plural(hits.length, 'result')}
          </AppText>
          <Card>
            <FactList facts={hits.map((h) => h.fact)} read={state.read} favorites={state.favorites} />
          </Card>
        </>
      ) : (
        <EmptyState icon="search" title="No facts found" message={categoryId ? 'Try another word, or search all categories.' : 'Try a different or shorter word.'} />
      )}
    </Screen>
  );
}
