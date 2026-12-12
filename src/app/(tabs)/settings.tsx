import React from 'react';
import { Platform, View } from 'react-native';

import { AppText, Button, Card, Screen, SectionHeader, SegmentedControl, SwitchRow, ThemeModePicker, TimeField } from '@/components/ui';
import { AboutSection } from '@/components/AboutSection';
import { APP_CONFIG } from '@/constants/app';
import { CATEGORIES, FACTS } from '@/features/content';
import { resetFactState, updateFactState } from '@/hooks/useFactState';
import { useDailyNotification, useTextSize, type DailyNotificationSetting, type TextSize } from '@/hooks/useSettings';
import { confirmDestructive, notify } from '@/lib/confirm';
import { formatDate } from '@/lib/date';
import { DAYS_AHEAD, scheduleDailyFacts } from '@/services/dailyNotifications';

export default function Settings() {
  const [daily, setDaily] = useDailyNotification();
  const [textSize, setTextSize] = useTextSize();

  const apply = async (next: DailyNotificationSetting) => {
    const { setting, denied } = await scheduleDailyFacts(next, true);
    setDaily(setting);
    if (denied) notify('Notifications are off', 'Allow notifications for Factly in your device settings to get the daily fact.');
  };

  return (
    <Screen>
      <SectionHeader title="Appearance" />
      <Card>
        <View style={{ gap: 16 }}>
          <ThemeModePicker />
          <SegmentedControl<TextSize>
            label="Fact text size"
            value={textSize}
            onChange={setTextSize}
            options={[
              { value: 'standard', label: 'Standard' },
              { value: 'large', label: 'Large' },
            ]}
          />
        </View>
      </Card>

      <SectionHeader title="Daily fact" />
      <Card>
        <View style={{ gap: 12 }}>
          <SwitchRow
            label="Daily notification"
            description={
              Platform.OS === 'web'
                ? 'Notifications are available in the iOS and Android app.'
                : 'Shows the day’s fact title at your chosen time. Scheduled on this device; nothing is sent online.'
            }
            value={daily.enabled}
            disabled={Platform.OS === 'web'}
            onValueChange={(enabled) => apply({ ...daily, enabled })}
          />
          {daily.enabled ? (
            <>
              <TimeField label="Time" value={daily.time} onChange={(time) => apply({ ...daily, time })} />
              <AppText variant="caption" tone="muted">
                {daily.scheduledUntil
                  ? `Scheduled through ${formatDate(daily.scheduledUntil)}. The next ${DAYS_AHEAD} days are queued again each time you open the app.`
                  : 'Couldn’t schedule notifications. Check that notifications are allowed for this app.'}
              </AppText>
            </>
          ) : null}
        </View>
      </Card>

      <SectionHeader title="Data" />
      <Card>
        <View style={{ gap: 10 }}>
          <Button
            title="Mark all as unread"
            variant="secondary"
            icon="refresh"
            onPress={async () => {
              if (await confirmDestructive('Mark all as unread?', 'Read marks are cleared. Favorites and history stay.', 'Mark unread')) {
                await updateFactState((s) => ({ ...s, read: {} }));
              }
            }}
          />
          <Button
            title="Delete all data"
            variant="danger"
            icon="trash"
            onPress={async () => {
              if (await confirmDestructive('Delete everything?', 'Favorites, read marks, history and the daily notification are removed.', 'Delete everything')) {
                await resetFactState();
                await apply({ ...daily, enabled: false });
                notify('All data deleted');
              }
            }}
          />
        </View>
      </Card>

      <AppText variant="caption" tone="subtle" align="center">
        {APP_CONFIG.name} · {FACTS.length} facts in {CATEGORIES.length} categories, each with a source. Works fully offline.
      </AppText>
      <AboutSection />
    </Screen>
  );
}
