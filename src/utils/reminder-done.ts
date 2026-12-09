import type { DayOfWeek, Reminder } from '@/services/reminder-api';
import { fromIsoDate } from '@/utils/dates';

// Date.getDay(): 0 = Sunday ... 6 = Saturday
const DAY_NAMES: DayOfWeek[] = [
  'SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY',
];

/**
 * Does the reminder happen on that day ("yyyy-MM-dd")? Same rule as the
 * backend's occursOnDate, so the app never offers a tick the server refuses.
 * For repeating reminders `time` is only the NEXT occurrence: once today's
 * notification fires it moves to tomorrow, so it can't tell us about today.
 */
export const occursOn = (reminder: Reminder, day: string): boolean => {
  if (reminder.repeat === 'NONE') return reminder.time.split('T')[0] === day;
  if (reminder.endDate !== null && day > reminder.endDate) return false;
  return (
    reminder.repeat === 'DAILY' ||
    reminder.days.includes(DAY_NAMES[fromIsoDate(day).getDay()])
  );
};

// true if the reminder was marked done on that day ("yyyy-MM-dd")
export const isDoneOn = (reminder: Reminder, date: string): boolean =>
  reminder.completedDates.includes(date);

// A new reminder object (React needs a new object to re-render) with that day
// added to or removed from completedDates. Never adds the same day twice.
export const withDone = (reminder: Reminder, date: string, done: boolean): Reminder => {
  const others = reminder.completedDates.filter((d) => d !== date);
  return { ...reminder, completedDates: done ? [...others, date] : others };
};
