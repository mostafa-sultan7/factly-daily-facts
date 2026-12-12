import { getFact, FACTS } from '@/features/content';
import { upcomingDailyFacts } from '@/features/daily';
import type { DailyNotificationSetting } from '@/hooks/useSettings';
import { atTime, parseTime, todayKey } from '@/lib/date';
import { readJSON, writeJSON } from '@/lib/storage';
import { cancelAllNotifications, ensureNotificationPermission, scheduleAt } from '@/services/notifications';

/** How many days ahead to queue. Refreshed whenever the app is opened. */
export const DAYS_AHEAD = 14;
const KEY = 'dailyNotification';

/**
 * A repeating notification can't change its text, so each day's fact is
 * scheduled as its own one-off notification showing that day's title.
 */
export async function scheduleDailyFacts(setting: DailyNotificationSetting, askPermission: boolean): Promise<{ setting: DailyNotificationSetting; denied: boolean }> {
  // The daily fact is this app's only notification, so clearing everything
  // also removes anything left over from an older schedule.
  await cancelAllNotifications();
  const t = parseTime(setting.time);
  const off: DailyNotificationSetting = { ...setting, scheduledIds: [], scheduledUntil: null };
  if (!setting.enabled || !t) return { setting: off, denied: false };
  if (askPermission) {
    if ((await ensureNotificationPermission()) !== 'granted') return { setting: { ...off, enabled: false }, denied: true };
  }
  const today = todayKey();
  const todayFireTime = atTime(today, t.hours, t.minutes);
  const days = upcomingDailyFacts(today, todayFireTime.getTime() > Date.now(), DAYS_AHEAD, FACTS);
  const ids: string[] = [];
  for (const d of days) {
    const fact = getFact(d.id);
    if (!fact) continue;
    const id = await scheduleAt(atTime(d.date, t.hours, t.minutes), 'Did you know?', fact.title, { factId: fact.id });
    if (id) ids.push(id);
  }
  return { setting: { ...setting, scheduledIds: ids, scheduledUntil: days.at(-1)?.date ?? null }, denied: false };
}

/** Called on app start / foreground: tops up the queue without asking for permission. */
export async function refreshDailyFacts(): Promise<DailyNotificationSetting | null> {
  const setting = await readJSON<DailyNotificationSetting | null>(KEY, null);
  if (!setting?.enabled) return null;
  const { setting: next } = await scheduleDailyFacts(setting, false);
  await writeJSON(KEY, next);
  return next;
}
