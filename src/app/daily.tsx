import React from 'react';
import { View } from 'react-native';

import { AppText, Button, Card, Divider, ListRow, LoadingView, Screen, SectionHeader } from '@/components/ui';
import { CategoryArt, CategoryLabel, openFact } from '@/components/facts';
import { FACTS, getCategory, getFact } from '@/features/content';
import { recentDailyFacts } from '@/features/daily';
import { useFactState } from '@/hooks/useFactState';
import { useToday } from '@/hooks/useToday';
import { formatDate, relativeDay } from '@/lib/date';
import { useTheme } from '@/theme/ThemeProvider';

export default function DailyFact() {
  const today = useToday();
  const { colors, spacing } = useTheme();
  const { state, ready } = useFactState();
  if (!ready) return <LoadingView />;
  const days = recentDailyFacts(today, 8, FACTS);
  const todayFact = getFact(days[0]?.id ?? '');
  const previous = days.slice(1);

  return (
    <Screen>
      {todayFact ? (
        <Card>
          <CategoryArt categoryId={todayFact.categoryId} height={150} size={68} />
          <View style={{ gap: spacing.sm, marginTop: spacing.md }}>
            <AppText variant="label" tone="primary">
              {formatDate(today, 'long').toUpperCase()}
            </AppText>
            <AppText variant="title" accessibilityRole="header">
              {todayFact.title}
            </AppText>
            <AppText>{todayFact.shortDescription}</AppText>
            <CategoryLabel categoryId={todayFact.categoryId} />
          </View>
          <Button title={state.read[todayFact.id] ? 'Read again' : 'Read the full fact'} icon="book-outline" style={{ marginTop: spacing.lg }} onPress={() => openFact(todayFact.id)} />
        </Card>
      ) : null}
      <AppText variant="caption" tone="subtle" align="center">
        A new fact appears every day at midnight. No fact repeats until you’ve seen them all.
      </AppText>
      {previous.length ? (
        <>
          <SectionHeader title="Previous days" />
          <Card>
            {previous.map((d, i) => {
              const f = getFact(d.id);
              if (!f) return null;
              return (
                <View key={d.date}>
                  {i ? <Divider /> : null}
                  <ListRow
                    title={f.title}
                    subtitle={`${relativeDay(d.date, today)} · ${getCategory(f.categoryId)?.name ?? ''}`}
                    icon={state.read[f.id] ? 'checkmark-circle' : 'ellipse-outline'}
                    iconColor={state.read[f.id] ? colors.success : colors.textSubtle}
                    chevron
                    onPress={() => openFact(f.id)}
                  />
                </View>
              );
            })}
          </Card>
        </>
      ) : null}
    </Screen>
  );
}
