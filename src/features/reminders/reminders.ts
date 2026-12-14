import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { REMINDER_INTERVAL_SECONDS } from './reminder-plan';

const REMINDER_ID = 'tazala-cleanup-reminder';
const CHANNEL_ID = 'reminders';

export async function requestReminderPermission(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  const next = await Notifications.requestPermissionsAsync({
    ios: { allowAlert: true, allowSound: false, allowBadge: false },
  });
  return next.granted;
}

async function ensureChannel(name: string): Promise<void> {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name,
    importance: Notifications.AndroidImportance.DEFAULT,
  });
}

export async function cancelReminder(): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(REMINDER_ID);
}

export async function scheduleReminder(
  content: { title: string; body: string },
  channelName: string,
): Promise<void> {
  const permission = await Notifications.getPermissionsAsync();
  if (!permission.granted) {
    await cancelReminder();
    return;
  }
  await ensureChannel(channelName);
  await cancelReminder();
  await Notifications.scheduleNotificationAsync({
    identifier: REMINDER_ID,
    content: { title: content.title, body: content.body, sound: false },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: REMINDER_INTERVAL_SECONDS,
      repeats: false,
      channelId: CHANNEL_ID,
    },
  });
}
