import type { DayOfWeek, Reminder } from '@/services/reminder-api';
import { fromIsoDate, toIsoDate } from '@/utils/dates';
import { isDoneOn } from '@/utils/reminder-done';

export type Occurrence = {
  reminderId: number;
  date: Date;
  title: string;
  body: string;
};

// How far ahead repeating reminders are scheduled. The app resyncs on every
// open, and 7 days keeps us well under iOS's 64 pending notifications.
export const SCHEDULE_DAYS = 7;

// Date.getDay(): 0 = Sunday ... 6 = Saturday
const DAY_NAMES: DayOfWeek[] = [
  'SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY',
];

// "2026-12-03T08:30:00" (local time, no zone) -> Date
const parseLocalDateTime = (time: string): Date => {
  const [datePart, timePart] = time.split('T');
  const [hours, minutes] = timePart.split(':').map(Number);
  const date = fromIsoDate(datePart);
  date.setHours(hours, minutes, 0, 0);
  return date;
};

const notificationBody = (reminder: Reminder): string =>
  reminder.description ? `${reminder.child.name} · ${reminder.description}` : reminder.child.name;

// Every moment a notification should fire, from now until SCHEDULE_DAYS ahead
export const getUpcomingOccurrences = (reminders: Reminder[], now: Date = new Date()): Occurrence[] => {
  const occurrences: Occurrence[] = [];

  for (const reminder of reminders) {
    const first = parseLocalDateTime(reminder.time);
    const add = (date: Date) => {
      // Already ticked off for that day (e.g. done early): no notification
      if (isDoneOn(reminder, toIsoDate(date))) return;
      occurrences.push({
        reminderId: reminder.id,
        date,
        title: reminder.title,
        body: notificationBody(reminder),
      });
    };

    if (reminder.repeat === 'NONE') {
      if (first > now) {
        add(first);
      }
      continue;
    }

    // Repeating: `time` is the next occurrence, so start from its day
    for (let offset = 0; offset < SCHEDULE_DAYS; offset++) {
      const candidate = new Date(now);
      candidate.setDate(now.getDate() + offset);
      candidate.setHours(first.getHours(), first.getMinutes(), 0, 0);

      const day = toIsoDate(candidate);
      const isWrongWeekday =
        reminder.repeat === 'WEEKLY' && !reminder.days.includes(DAY_NAMES[candidate.getDay()]);

      if (
        candidate <= now ||
        day < toIsoDate(first) ||
        (reminder.endDate !== null && day > reminder.endDate) ||
        isWrongWeekday
      ) {
        continue;
      }
      add(candidate);
    }
  }

  return occurrences.sort((a, b) => a.date.getTime() - b.date.getTime());
};
