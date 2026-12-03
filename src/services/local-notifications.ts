import type { Reminder } from '@/services/reminder-api';
import { getUpcomingOccurrences } from '@/utils/reminder-occurrences';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Show notifications as a banner even while the app is open
export const setUpNotificationHandler = () => {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
};

// Asks only the first time; after that iOS remembers the answer
const hasPermission = async (): Promise<boolean> => {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) {
    return true;
  }
  if (!current.canAskAgain) {
    return false;
  }
  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
};

const resync = async (reminders: Reminder[]) => {
  if (Platform.OS === 'web' || !(await hasPermission())) {
    return;
  }

  // Start from a clean slate, then schedule what the current list needs
  await Notifications.cancelAllScheduledNotificationsAsync();

  for (const occurrence of getUpcomingOccurrences(reminders)) {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: occurrence.title,
        body: occurrence.body,
        data: { reminderId: occurrence.reminderId },
      },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: occurrence.date },
    });
  }
};

// Syncs run one after another: two overlapping syncs could otherwise
// interleave cancel/schedule and leave duplicates behind.
let queue: Promise<void> = Promise.resolve();

export const syncReminderNotifications = (reminders: Reminder[]): Promise<void> => {
  queue = queue
    .then(() => resync(reminders))
    .catch((e) => console.error('Error scheduling notifications:', e));
  return queue;
};
