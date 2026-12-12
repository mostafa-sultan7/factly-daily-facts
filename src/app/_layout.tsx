import * as Notifications from 'expo-notifications';
import { Stack, router } from 'expo-router';
import React, { useEffect } from 'react';
import { AppState, Platform } from 'react-native';

import { AppProviders, useStackOptions } from '@/components/AppProviders';
import { LoadingView } from '@/components/ui';
import { getFact } from '@/features/content';
import { useOnboardingDone } from '@/hooks/useSettings';
import { refreshDailyFacts } from '@/services/dailyNotifications';
import { configureNotifications } from '@/services/notifications';

configureNotifications();

/** Keeps the daily-fact queue topped up and opens the fact when a notification is tapped. */
function DailyFactBridge() {
  useEffect(() => {
    if (Platform.OS === 'web') return;
    void refreshDailyFacts().catch(() => undefined);
    const app = AppState.addEventListener('change', (s) => {
      if (s === 'active') void refreshDailyFacts().catch(() => undefined);
    });
    const open = (r: Notifications.NotificationResponse | null) => {
      const id = r?.notification.request.content.data?.factId;
      if (typeof id === 'string' && getFact(id)) router.push({ pathname: '/fact/[id]', params: { id } });
    };
    void Notifications.getLastNotificationResponseAsync()
      .then(open)
      .catch(() => undefined);
    const sub = Notifications.addNotificationResponseReceivedListener(open);
    return () => {
      app.remove();
      sub.remove();
    };
  }, []);
  return null;
}

function RootStack() {
  const options = useStackOptions();
  const [done, , ready] = useOnboardingDone();
  if (!ready) return <LoadingView />;
  return (
    <>
      {done ? <DailyFactBridge /> : null}
      <Stack screenOptions={options}>
        <Stack.Protected guard={!done}>
          <Stack.Screen name="onboarding" options={{ headerShown: false }} />
        </Stack.Protected>
        <Stack.Protected guard={done}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="fact/[id]" options={{ title: '' }} />
          <Stack.Screen name="category/[id]" options={{ title: 'Category' }} />
          <Stack.Screen name="daily" options={{ title: 'Daily Fact' }} />
        </Stack.Protected>
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <AppProviders>
      <RootStack />
    </AppProviders>
  );
}
