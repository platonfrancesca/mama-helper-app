import type { Reminder } from '@/services/reminder-api';
import { fromIsoDate } from '@/utils/dates';

export const formatRepeat = (reminder: Reminder): string | null => {
  if (reminder.repeat === 'DAILY') {
    return '↻ Every day';
  }
  if (reminder.repeat === 'WEEKLY') {
    // "MONDAY" -> "Mon"
    const days = reminder.days.map((d) => d[0] + d.slice(1, 3).toLowerCase());
    return `↻ ${days.join(', ')}`;
  }
  return null;
};

// "2026-12-03T08:30:00" -> "08:30"
export const formatReminderTime = (time: string): string => {
  return time.split('T')[1].slice(0, 5);
};

// "Tomorrow", or e.g. "Fri, 5 Dec" in the phone's language.
// `now` is a parameter so tests can pick what "today" is.
export const formatReminderDay = (time: string, now: Date = new Date()): string => {
  const date = fromIsoDate(time.split('T')[0]);

  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);

  if (date.toDateString() === tomorrow.toDateString()) {
    return 'Tomorrow';
  }

  return date.toLocaleDateString(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
};
