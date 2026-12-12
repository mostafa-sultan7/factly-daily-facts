import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { Pressable, View } from 'react-native';

import { AppText, Divider, type IconName } from '@/components/ui';
import { getCategory, type BrowseContext } from '@/features/content';
import { useTheme } from '@/theme/ThemeProvider';
import type { Fact } from '@/types';

export function openFact(id: string, context: BrowseContext = 'all', replace = false) {
  const target = { pathname: '/fact/[id]' as const, params: { id, ctx: context } };
  if (replace) router.replace(target);
  else router.push(target);
}

/** Category artwork used in place of photos: a tinted panel with the category icon. */
export function CategoryArt({ categoryId, height = 120, size = 56 }: { categoryId: string; height?: number; size?: number }) {
  const { radius } = useTheme();
  const c = getCategory(categoryId);
  const color = c?.color ?? '#7C3AED';
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ height, borderRadius: radius.md, backgroundColor: color + '22', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}
    >
      <View style={{ position: 'absolute', width: height * 1.6, height: height * 1.6, borderRadius: height, backgroundColor: color + '18', right: -height * 0.6, top: -height * 0.7 }} />
      <View style={{ position: 'absolute', width: height, height: height, borderRadius: height, backgroundColor: color + '14', left: -height * 0.3, bottom: -height * 0.5 }} />
      <Ionicons name={(c?.icon ?? 'bulb') as IconName} size={size} color={color} />
    </View>
  );
}

export function CategoryLabel({ categoryId }: { categoryId: string }) {
  const c = getCategory(categoryId);
  if (!c) return null;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <Ionicons name={c.icon as IconName} size={14} color={c.color} />
      <AppText variant="label" color={c.color}>
        {c.name.toUpperCase()}
      </AppText>
    </View>
  );
}

export function FactRow({ fact, context, read, favorite, subtitle }: { fact: Fact; context?: BrowseContext; read?: boolean; favorite?: boolean; subtitle?: string }) {
  const { colors, spacing, radius } = useTheme();
  const c = getCategory(fact.categoryId);
  return (
    <Pressable
      onPress={() => openFact(fact.id, context)}
      accessibilityRole="button"
      accessibilityLabel={`${fact.title}${read ? ', read' : ''}${favorite ? ', favorite' : ''}`}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md, minHeight: 56, opacity: pressed ? 0.6 : 1 })}
    >
      <View style={{ width: 40, height: 40, borderRadius: radius.md, backgroundColor: (c?.color ?? colors.primary) + '22', alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name={(c?.icon ?? 'bulb') as IconName} size={20} color={c?.color ?? colors.primary} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <AppText variant="subheading" numberOfLines={2}>
          {fact.title}
        </AppText>
        <AppText variant="caption" tone="muted" numberOfLines={2}>
          {subtitle ?? fact.shortDescription}
        </AppText>
      </View>
      <View style={{ alignItems: 'center', gap: 4 }}>
        {favorite ? <Ionicons name="heart" size={16} color={colors.danger} /> : null}
        {read ? <Ionicons name="checkmark-circle" size={16} color={colors.success} /> : null}
      </View>
    </Pressable>
  );
}

export function FactList({
  facts,
  context,
  read,
  favorites,
  subtitles,
}: {
  facts: readonly Fact[];
  context?: BrowseContext;
  read: Readonly<Record<string, string>>;
  favorites: Readonly<Record<string, string>>;
  subtitles?: Readonly<Record<string, string>>;
}) {
  return (
    <View>
      {facts.map((f, i) => (
        <View key={f.id}>
          {i ? <Divider /> : null}
          <FactRow fact={f} context={context} read={!!read[f.id]} favorite={!!favorites[f.id]} subtitle={subtitles?.[f.id]} />
        </View>
      ))}
    </View>
  );
}
