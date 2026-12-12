import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { Pressable, View, useWindowDimensions } from 'react-native';

import { AppText, LoadingView, ProgressBar, Screen, type IconName } from '@/components/ui';
import { CATEGORIES, factsInCategory } from '@/features/content';
import { readProgress } from '@/features/state';
import { useFactState } from '@/hooks/useFactState';
import { useTheme } from '@/theme/ThemeProvider';

export default function Categories() {
  const { colors, spacing, radius } = useTheme();
  const { width } = useWindowDimensions();
  const { state, ready } = useFactState();
  if (!ready) return <LoadingView />;
  const columns = width >= 700 ? 3 : 2;
  const gap = spacing.sm;
  return (
    <Screen>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap }}>
        {CATEGORIES.map((c) => {
          const p = readProgress(state, factsInCategory(c.id));
          return (
            <Pressable
              key={c.id}
              onPress={() => router.push({ pathname: '/category/[id]', params: { id: c.id } })}
              accessibilityRole="button"
              accessibilityLabel={`${c.name}, ${p.total} facts, ${p.read} read`}
              style={({ pressed }) => ({
                flexBasis: `${100 / columns - 3}%`,
                flexGrow: 1,
                padding: spacing.lg,
                gap: spacing.sm,
                borderRadius: radius.lg,
                backgroundColor: colors.surface,
                borderWidth: 1,
                borderColor: colors.border,
                opacity: pressed ? 0.7 : 1,
              })}
            >
              <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: c.color + '22', alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name={c.icon as IconName} size={24} color={c.color} />
              </View>
              <AppText variant="subheading" numberOfLines={1}>
                {c.name}
              </AppText>
              <AppText variant="caption" tone="muted">
                {p.read} of {p.total} read
              </AppText>
              <ProgressBar value={p.total ? p.read / p.total : 0} color={c.color} height={5} />
            </Pressable>
          );
        })}
      </View>
    </Screen>
  );
}
