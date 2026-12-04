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

// times: today's reminder times as ISO strings ("2026-12-04T10:30:00"), sorted
export const getTodaySummary = (times: string[], now: Date): string => {
  if (times.length === 0) return 'Nothing planned today';

  const count = `${times.length} ${times.length === 1 ? 'reminder' : 'reminders'} today`;
  const nowHHMM = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const next = times.map((time) => time.slice(11, 16)).find((hhmm) => hhmm >= nowHHMM);

  return next ? `${count}, next at ${next}` : `${count}, none left`;
};
