import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';

import { Button, Card, EmptyState, LoadingView, Screen, SegmentedControl } from '@/components/ui';
import { FactList } from '@/components/facts';
import { getFact } from '@/features/content';
import { favoriteIds } from '@/features/state';
import { updateFactState, useFactState } from '@/hooks/useFactState';
import { confirmDestructive } from '@/lib/confirm';
import { formatDateTime } from '@/lib/date';
import type { Fact } from '@/types';

type Tab = 'favorites' | 'history';

export default function Saved() {
  const params = useLocalSearchParams<{ tab?: string }>();
  const [tab, setTab] = useState<Tab>('favorites');
  const { state, ready } = useFactState();
  useEffect(() => {
    if (params.tab === 'history' || params.tab === 'favorites') setTab(params.tab);
  }, [params.tab]);
  if (!ready) return <LoadingView />;

  const favorites = favoriteIds(state).map(getFact).filter((f): f is Fact => !!f);
  const history = state.history.map((h) => getFact(h.id)).filter((f): f is Fact => !!f);
  const viewedAt = Object.fromEntries(state.history.map((h) => [h.id, `Viewed ${formatDateTime(h.viewedAt)}`]));

  return (
    <Screen>
      <SegmentedControl
        value={tab}
        onChange={setTab}
        options={[
          { value: 'favorites', label: `Favorites (${favorites.length})` },
          { value: 'history', label: `History (${history.length})` },
        ]}
      />
      {tab === 'favorites' ? (
        favorites.length ? (
          <Card>
            <FactList facts={favorites} context="favorites" read={state.read} favorites={state.favorites} />
          </Card>
        ) : (
          <EmptyState icon="heart-outline" title="No favorites yet" message="Tap the heart on any fact to save it here." actionLabel="Browse categories" onAction={() => router.navigate('/categories')} />
        )
      ) : history.length ? (
        <>
          <Card>
            <FactList facts={history} read={state.read} favorites={state.favorites} subtitles={viewedAt} />
          </Card>
          <Button
            title="Clear history"
            variant="ghost"
            icon="trash-outline"
            onPress={async () => {
              if (await confirmDestructive('Clear history?', 'Your list of viewed facts is removed. Favorites and read marks stay.', 'Clear')) {
                await updateFactState((s) => ({ ...s, history: [] }));
              }
            }}
          />
        </>
      ) : (
        <EmptyState icon="time-outline" title="No history yet" message="Facts you open appear here, newest first." />
      )}
    </Screen>
  );
}
