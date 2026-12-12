import { router } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { AppText, Button, Card, LoadingView, ProgressBar, Row, Screen, SectionHeader, StatCard, type IconName } from '@/components/ui';
import { CategoryArt, CategoryLabel, FactList, openFact } from '@/components/facts';
import { Ionicons } from '@expo/vector-icons';
import { CATEGORIES, FACTS, factsInCategory, getFact } from '@/features/content';
import { dailyFactId, randomFactId } from '@/features/daily';
import { favoriteIds, readProgress } from '@/features/state';
import { useFactState } from '@/hooks/useFactState';
import { useToday } from '@/hooks/useToday';
import { formatDate } from '@/lib/date';
import { useTheme } from '@/theme/ThemeProvider';

export default function Home() {
  const today = useToday();
  const { colors, spacing, radius } = useTheme();
  const { state, ready } = useFactState();
  if (!ready) return <LoadingView />;

  const daily = getFact(dailyFactId(today, FACTS) ?? '');
  const progress = readProgress(state, FACTS);
  const recent = state.history
    .slice(0, 3)
    .map((h) => getFact(h.id))
    .filter((f): f is NonNullable<typeof f> => !!f);

  return (
    <Screen>
      <AppText tone="muted">{formatDate(today, 'long')}</AppText>

      {daily ? (
        <Card onPress={() => router.push('/daily')} accessibilityLabel={`Fact of the day: ${daily.title}. Open`}>
          <CategoryArt categoryId={daily.categoryId} height={140} size={64} />
          <View style={{ gap: spacing.xs, marginTop: spacing.md }}>
            <Row style={{ justifyContent: 'space-between' }}>
              <AppText variant="label" tone="primary">
                FACT OF THE DAY
              </AppText>
              {state.read[daily.id] ? <Ionicons name="checkmark-circle" size={18} color={colors.success} accessibilityLabel="Read" /> : null}
            </Row>
            <AppText variant="title">{daily.title}</AppText>
            <AppText tone="muted">{daily.shortDescription}</AppText>
            <CategoryLabel categoryId={daily.categoryId} />
          </View>
        </Card>
      ) : null}

      <Button
        title="Surprise me"
        icon="shuffle"
        variant="secondary"
        onPress={() => {
          const id = randomFactId(FACTS, state.read, null);
          if (id) openFact(id);
        }}
      />

      <Row gap={spacing.sm}>
        <StatCard label="Facts read" value={`${progress.read}/${progress.total}`} icon="checkmark-done" tone="success" />
        <StatCard label="Favorites" value={String(favoriteIds(state).length)} icon="heart" tone="danger" />
      </Row>
      <ProgressBar value={progress.total ? progress.read / progress.total : 0} color={colors.success} />

      <SectionHeader title="Explore" actionLabel="All categories" onAction={() => router.navigate('/categories')} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm, paddingRight: spacing.lg }}>
        {CATEGORIES.map((c) => {
          const p = readProgress(state, factsInCategory(c.id));
          return (
            <Pressable
              key={c.id}
              onPress={() => router.push({ pathname: '/category/[id]', params: { id: c.id } })}
              accessibilityRole="button"
              accessibilityLabel={`${c.name}, ${p.read} of ${p.total} read`}
              style={({ pressed }) => ({
                width: 120,
                padding: spacing.md,
                gap: spacing.sm,
                borderRadius: radius.lg,
                backgroundColor: c.color + '1F',
                opacity: pressed ? 0.7 : 1,
              })}
            >
              <Ionicons name={c.icon as IconName} size={26} color={c.color} />
              <AppText variant="label" numberOfLines={1}>
                {c.name}
              </AppText>
              <AppText variant="caption" tone="muted">
                {p.read}/{p.total} read
              </AppText>
            </Pressable>
          );
        })}
      </ScrollView>

      {recent.length ? (
        <>
          <SectionHeader title="Recently viewed" actionLabel="History" onAction={() => router.navigate({ pathname: '/saved', params: { tab: 'history' } })} />
          <Card>
            <FactList facts={recent} read={state.read} favorites={state.favorites} />
          </Card>
        </>
      ) : null}
    </Screen>
  );
}
