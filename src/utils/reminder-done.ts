import type { DayOfWeek, Reminder } from '@/services/reminder-api';
import { fromIsoDate, toIsoDate } from '@/utils/dates';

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

export type HistoryDay = {
  day: string; // "2026-12-09"
  label: string; // "We"
  due: boolean; // the reminder happens that day
  done: boolean;
};

const SHORT_DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

// The 7 days up to and including today, oldest first. Matches the backend,
// which sends completedDates for the same 7 days.
export const getDoneHistory = (reminder: Reminder, today: string): HistoryDay[] => {
  const end = fromIsoDate(today);
  return Array.from({ length: 7 }, (_, i) => {
    const date = new Date(end);
    date.setDate(end.getDate() - (6 - i));
    const day = toIsoDate(date);
    return {
      day,
      label: SHORT_DAYS[date.getDay()],
      due: occursOn(reminder, day),
      done: isDoneOn(reminder, day),
    };
  });
};

// "08:05" from a Date, in local time
const hoursAndMinutes = (date: Date): string =>
  `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;

/**
 * Is today's occurrence of the reminder past its time and still not ticked?
 * Compares only the time of day ("HH:mm"): for repeating reminders `time`
 * may already point at tomorrow, but its time of day is still today's.
 * A reminder is overdue from the minute after its time (08:00 is due at 08:00).
 */
export const isOverdue = (reminder: Reminder, now: Date): boolean => {
  const today = toIsoDate(now);
  if (!occursOn(reminder, today) || isDoneOn(reminder, today)) return false;
  return reminder.time.slice(11, 16) < hoursAndMinutes(now);
};
