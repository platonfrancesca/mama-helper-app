// "2026-12-03" in local time
export const toIsoDate = (date: Date): string =>
  [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');

// "2026-12-03" as local midnight (new Date("2026-12-03") would be UTC)
export const fromIsoDate = (value: string): Date => {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
};

// Server sends "2024-05-17", the child form uses "17.05.2024"
export const toFormDate = (isoDate: string): string => {
  const [year, month, day] = isoDate.split('-');
  return `${day}.${month}.${year}`;
};

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

// Age the way parents say it: "5 days", "3 weeks", "8 months", "2 years, 1 month".
// dateOfBirth is "2024-05-17"; today is passed in so the function is easy to test.
export const formatAge = (dateOfBirth: string, today: Date): string => {
  const birth = fromIsoDate(dateOfBirth);
  const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());

  let months =
    (todayMidnight.getFullYear() - birth.getFullYear()) * 12 +
    (todayMidnight.getMonth() - birth.getMonth());
  // The month only counts once we reach the birthday's day of the month
  if (todayMidnight.getDate() < birth.getDate()) months -= 1;

  if (months < 1) {
    const days = Math.round((todayMidnight.getTime() - birth.getTime()) / 86_400_000);
    if (days < 0) return 'Not born yet';
    return days < 7 ? plural(days, 'day') : plural(Math.floor(days / 7), 'week');
  }
  if (months < 12) return plural(months, 'month');

  const years = Math.floor(months / 12);
  const rest = months % 12;
  return rest === 0 ? plural(years, 'year') : `${plural(years, 'year')}, ${plural(rest, 'month')}`;
};
