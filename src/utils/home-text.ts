// Texts for the top of the home screen. Pure functions (they take the time
// as an argument instead of reading the clock) so they are easy to test.

export const getGreeting = (date: Date): string => {
  const hour = date.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
};

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'];

// "Friday, 4 December". Built by hand: toLocaleDateString output differs
// between Node (tests) and Hermes (phone).
export const formatLongDate = (date: Date): string =>
  `${WEEKDAYS[date.getDay()]}, ${date.getDate()} ${MONTHS[date.getMonth()]}`;

// items: today's reminders, time as ISO string ("2026-12-04T10:30:00").
// The ones not done must be in time order (home sorts them that way).
export type TodayItem = { time: string; done: boolean };

export const getTodaySummary = (items: TodayItem[], now: Date): string => {
  if (items.length === 0) return 'Nothing planned today';

  const left = items.filter((item) => !item.done);
  if (left.length === 0) return 'All done for today';

  // Nothing ticked yet: "3 reminders today"; after the first tick: "2 of 3 left"
  const count =
    left.length === items.length
      ? `${items.length} ${items.length === 1 ? 'reminder' : 'reminders'} today`
      : `${left.length} of ${items.length} left`;

  const nowHHMM = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const times = left.map((item) => item.time.slice(11, 16));
  // Same rule as isOverdue: past its minute and not ticked
  const overdue = times.filter((hhmm) => hhmm < nowHHMM).length;
  // Done reminders don't count as next
  const next = times.find((hhmm) => hhmm >= nowHHMM);

  return [count, overdue > 0 ? `${overdue} overdue` : null, next ? `next at ${next}` : null]
    .filter(Boolean)
    .join(', ');
};
