import { Stack, router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { View } from 'react-native';

import { AppText, Button, Card, EmptyState, LoadingView, ProgressBar, Row, Screen, SegmentedControl } from '@/components/ui';
import { CategoryArt, FactList, openFact } from '@/components/facts';
import { factsInCategory, getCategory } from '@/features/content';
import { randomFactId } from '@/features/daily';
import { readProgress } from '@/features/state';
import { useFactState } from '@/hooks/useFactState';
import { useTheme } from '@/theme/ThemeProvider';

type Filter = 'all' | 'unread' | 'read';

export default function CategoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { spacing } = useTheme();
  const { state, ready } = useFactState();
  const [filter, setFilter] = useState<Filter>('all');
  const category = id ? getCategory(id) : undefined;
  if (!category) {
    return (
      <Screen>
        <EmptyState icon="alert-circle" title="Category not found" actionLabel="Back" onAction={() => router.back()} />
      </Screen>
    );
  }
  if (!ready) return <LoadingView />;
  const facts = factsInCategory(category.id);
  const p = readProgress(state, facts);
  const shown = facts.filter((f) => (filter === 'all' ? true : filter === 'read' ? !!state.read[f.id] : !state.read[f.id]));
  const ctx = `cat:${category.id}` as const;
  return (
    <Screen>
      <Stack.Screen options={{ title: category.name }} />
      <CategoryArt categoryId={category.id} height={110} />
      <View style={{ gap: spacing.xs }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <AppText variant="label" tone="muted">
            {p.read} of {p.total} read
          </AppText>
          {p.read === p.total ? (
            <AppText variant="label" tone="success">
              Category complete
            </AppText>
          ) : null}
        </Row>
        <ProgressBar value={p.total ? p.read / p.total : 0} color={category.color} />
      </View>
      <Row gap={spacing.sm}>
        <View style={{ flex: 1 }}>
          <Button title="Start reading" icon="book-outline" onPress={() => openFact((facts.find((f) => !state.read[f.id]) ?? facts[0])!.id, ctx)} fullWidth />
        </View>
        <View style={{ flex: 1 }}>
          <Button
            title="Random"
            variant="secondary"
            icon="shuffle"
            onPress={() => {
              const rid = randomFactId(facts, state.read, null);
              if (rid) openFact(rid, ctx);
            }}
            fullWidth
          />
        </View>
      </Row>
      <SegmentedControl
        value={filter}
        onChange={setFilter}
        options={[
          { value: 'all', label: `All (${facts.length})` },
          { value: 'unread', label: `Unread (${p.total - p.read})` },
          { value: 'read', label: `Read (${p.read})` },
        ]}
      />
      {shown.length ? (
        <Card>
          <FactList facts={shown} context={ctx} read={state.read} favorites={state.favorites} />
        </Card>
      ) : (
        <EmptyState icon={filter === 'read' ? 'book-outline' : 'checkmark-done'} title={filter === 'read' ? 'Nothing read yet' : 'All read!'} message={filter === 'read' ? 'Facts you mark as read appear here.' : 'You’ve read every fact in this category.'} />
      )}
    </Screen>
  );
}
