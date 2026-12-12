import { usePreference } from '@/hooks/usePreference';

export function useOnboardingDone() {
  return usePreference<boolean>('onboardingDone', false);
}

export interface DailyNotificationSetting {
  enabled: boolean;
  /** HH:mm local time */
  time: string;
  /** Ids of the scheduled notifications, so they can be replaced. */
  scheduledIds: string[];
  /** Last day a notification is scheduled for, used to top the queue up. */
  scheduledUntil: string | null;
}

export const DEFAULT_DAILY_NOTIFICATION: DailyNotificationSetting = { enabled: false, time: '09:00', scheduledIds: [], scheduledUntil: null };

export function useDailyNotification() {
  return usePreference<DailyNotificationSetting>('dailyNotification', DEFAULT_DAILY_NOTIFICATION);
}

export type TextSize = 'standard' | 'large';

export function useTextSize() {
  return usePreference<TextSize>('textSize', 'standard');
}
