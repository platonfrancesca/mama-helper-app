import type { Reminder } from '@/services/reminder-api';

// true if the reminder was marked done on that day ("yyyy-MM-dd")
export const isDoneOn = (reminder: Reminder, date: string): boolean =>
  reminder.completedDates.includes(date);

// A new reminder object (React needs a new object to re-render) with that day
// added to or removed from completedDates. Never adds the same day twice.
export const withDone = (reminder: Reminder, date: string, done: boolean): Reminder => {
  const others = reminder.completedDates.filter((d) => d !== date);
  return { ...reminder, completedDates: done ? [...others, date] : others };
};
