import { Ionicons } from '@expo/vector-icons';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Linking, Pressable, View } from 'react-native';

import { AppText, Button, Card, EmptyState, IconButton, LoadingView, Row, Screen, SectionHeader } from '@/components/ui';
import { CategoryArt, CategoryLabel, FactList, openFact } from '@/components/facts';
import { FACTS, contextList, factAsText, getCategory, getFact, neighbors, relatedFacts, type BrowseContext } from '@/features/content';
import { randomFactId } from '@/features/daily';
import { addHistory, favoriteIds, setRead, toggleFavorite } from '@/features/state';
import { updateFactState, useFactState } from '@/hooks/useFactState';
import { useTextSize } from '@/hooks/useSettings';
import { confirmAction, notify } from '@/lib/confirm';
import { nowISO } from '@/lib/id';
import { copyText, shareText } from '@/services/share';
import { useTheme } from '@/theme/ThemeProvider';

function parseContext(raw: string | undefined): BrowseContext {
  if (raw === 'favorites' || raw === 'all') return raw;
  if (raw?.startsWith('cat:') && getCategory(raw.slice(4))) return raw as BrowseContext;
  return 'all';
}

export default function FactDetails() {
  const params = useLocalSearchParams<{ id: string; ctx?: string }>();
  const context = parseContext(params.ctx);
  const fact = params.id ? getFact(params.id) : undefined;
  const { colors, spacing, radius } = useTheme();
  const { state, ready } = useFactState();
  const [textSize] = useTextSize();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (fact) void updateFactState((s) => addHistory(s, fact.id, nowISO()));
    setCopied(false);
  }, [fact]);

  if (!fact) {
    return (
      <Screen>
        <EmptyState icon="help-circle" title="Fact not found" message="It may have been removed in an app update." actionLabel="Back" onAction={() => router.back()} />
      </Screen>
    );
  }
  if (!ready) return <LoadingView />;

  const list = contextList(context, favoriteIds(state));
  const nav = neighbors(list, fact.id);
  const isFavorite = !!state.favorites[fact.id];
  const isRead = !!state.read[fact.id];
  const large = textSize === 'large';
  const category = getCategory(fact.categoryId);
  const contextLabel = context === 'favorites' ? 'favorites' : context === 'all' ? 'all facts' : category?.name;

  return (
    <Screen
      footer={
        <Row gap={spacing.sm}>
          <View style={{ flex: 1 }}>
            <Button title="Previous" variant="secondary" icon="chevron-back" disabled={!nav.prev} onPress={() => nav.prev && openFact(nav.prev, context, true)} fullWidth />
          </View>
          <View style={{ flex: 1 }}>
            <Button title="Next" icon="chevron-forward" disabled={!nav.next} onPress={() => nav.next && openFact(nav.next, context, true)} fullWidth />
          </View>
        </Row>
      }
    >
      <Stack.Screen
        options={{
          title: nav.index >= 0 && list.length > 1 ? `${nav.index + 1} of ${list.length}` : '',
          headerRight: () => (
            <Row gap={4}>
              <IconButton
                icon="shuffle"
                accessibilityLabel="Random fact"
                onPress={() => {
                  const id = randomFactId(FACTS, state.read, fact.id);
                  if (id) openFact(id, 'all', true);
                }}
              />
              <IconButton
                icon={isFavorite ? 'heart' : 'heart-outline'}
                color={isFavorite ? colors.danger : undefined}
                accessibilityLabel={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                onPress={() => updateFactState((s) => toggleFavorite(s, fact.id, nowISO()))}
              />
            </Row>
          ),
        }}
      />

      <CategoryArt categoryId={fact.categoryId} height={150} size={68} />
      <View style={{ gap: spacing.sm }}>
        <Pressable onPress={() => router.push({ pathname: '/category/[id]', params: { id: fact.categoryId } })} accessibilityRole="link" accessibilityLabel={`Category ${category?.name ?? ''}`} hitSlop={8}>
          <CategoryLabel categoryId={fact.categoryId} />
        </Pressable>
        <AppText variant="title" accessibilityRole="header" style={large ? { fontSize: 28, lineHeight: 34 } : undefined}>
          {fact.title}
        </AppText>
        <AppText variant="subheading" tone="muted" style={large ? { fontSize: 19, lineHeight: 26 } : undefined}>
          {fact.shortDescription}
        </AppText>
        <AppText style={{ fontSize: large ? 19 : 16, lineHeight: large ? 30 : 25, marginTop: spacing.xs }}>{fact.description}</AppText>
      </View>

      <Card tone="alt">
        <Row gap={spacing.sm} style={{ alignItems: 'flex-start' }}>
          <Ionicons name="document-text-outline" size={18} color={colors.textMuted} style={{ marginTop: 2 }} />
          <View style={{ flex: 1, gap: 2 }}>
            <AppText variant="label" tone="muted">
              SOURCE
            </AppText>
            <AppText variant="subheading">{fact.source.name}</AppText>
            <AppText tone="muted">{fact.source.detail}</AppText>
            <Pressable
              onPress={async () => {
                if (await confirmAction('Open website?', `${fact.source.url}\n\nThis opens your browser and needs an internet connection.`, 'Open')) {
                  Linking.openURL(fact.source.url).catch(() => notify('Couldn’t open the link'));
                }
              }}
              accessibilityRole="link"
              accessibilityLabel={`Open ${fact.source.name} website`}
              hitSlop={8}
              style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1, marginTop: 4, alignSelf: 'flex-start' })}
            >
              <AppText variant="label" tone="primary">
                {fact.source.url.replace(/^https:\/\//, '')} ↗
              </AppText>
            </Pressable>
          </View>
        </Row>
      </Card>

      <Row gap={spacing.sm}>
        <Button
          title={isRead ? 'Read' : 'Mark as read'}
          icon={isRead ? 'checkmark-circle' : 'checkmark-circle-outline'}
          variant={isRead ? 'secondary' : 'primary'}
          onPress={() => updateFactState((s) => setRead(s, fact.id, !isRead, nowISO()))}
          accessibilityLabel={isRead ? 'Marked as read. Tap to mark unread' : 'Mark as read'}
          style={{ flex: 1 }}
        />
      </Row>
      <Row gap={spacing.sm}>
        <View style={{ flex: 1 }}>
          <Button title="Share" variant="secondary" icon="share-outline" onPress={() => shareText(factAsText(fact), fact.title).catch(() => undefined)} fullWidth />
        </View>
        <View style={{ flex: 1 }}>
          <Button
            title={copied ? 'Copied' : 'Copy'}
            variant="secondary"
            icon={copied ? 'checkmark' : 'copy-outline'}
            onPress={async () => setCopied(await copyText(factAsText(fact)))}
            fullWidth
          />
        </View>
      </Row>

      <SectionHeader title="Related facts" />
      <Card>
        <FactList facts={relatedFacts(fact, 3)} read={state.read} favorites={state.favorites} />
      </Card>
      {contextLabel ? (
        <AppText variant="caption" tone="subtle" align="center" style={{ borderRadius: radius.sm }}>
          Previous and Next move through {contextLabel}.
        </AppText>
      ) : null}
    </Screen>
  );
}
