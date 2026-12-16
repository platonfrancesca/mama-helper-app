import { formatAge, formatWhen, fromIsoDate, toFormDate, toIsoDate } from '@/utils/dates';

describe('toIsoDate', () => {
  it('pads month and day with zeros', () => {
    expect(toIsoDate(new Date(2026, 0, 5))).toBe('2026-01-05');
  });

  it('uses local time, not UTC', () => {
    // 23:30 local is still the same day locally, whatever the time zone
    expect(toIsoDate(new Date(2026, 11, 31, 23, 30))).toBe('2026-12-31');
  });
});

describe('fromIsoDate', () => {
  it('gives local midnight of that day', () => {
    const date = fromIsoDate('2026-12-03');
    expect([date.getFullYear(), date.getMonth(), date.getDate(), date.getHours()]).toEqual([2026, 11, 3, 0]);
  });

  it('round-trips with toIsoDate', () => {
    expect(toIsoDate(fromIsoDate('2024-02-29'))).toBe('2024-02-29');
  });
});

describe('toFormDate', () => {
  it('turns "2024-05-17" into "17.05.2024"', () => {
    expect(toFormDate('2024-05-17')).toBe('17.05.2024');
  });
});

describe('formatAge', () => {
  const today = new Date(2026, 11, 4); // 4 December 2026

  it.each([
    ['2026-12-04', '0 days'],
    ['2026-12-03', '1 day'],
    ['2026-11-29', '5 days'],
    ['2026-11-13', '3 weeks'],
    ['2026-11-04', '1 month'],
    ['2026-11-05', '4 weeks'], // one day short of a month
    ['2026-04-04', '8 months'],
    ['2025-12-04', '1 year'],
    ['2025-12-05', '11 months'], // birthday is tomorrow
    ['2024-11-04', '2 years, 1 month'],
    ['2024-08-01', '2 years, 4 months'],
    ['2026-12-10', 'Not born yet'],
  ])('born %s is %s', (dateOfBirth, expected) => {
    expect(formatAge(dateOfBirth, today)).toBe(expected);
  });
});

describe('formatWhen', () => {
  const now = new Date(2026, 11, 16, 9, 0); // 16 Dec 2026

  it('says Today for today', () => {
    expect(formatWhen('2026-12-16T08:00:00', now)).toBe('Today 08:00');
  });

  it('says Yesterday for the day before', () => {
    expect(formatWhen('2026-12-15T21:15:30', now)).toBe('Yesterday 21:15');
  });

  it('works across a month boundary', () => {
    expect(formatWhen('2026-11-30T07:00:00', new Date(2026, 11, 1))).toBe('Yesterday 07:00');
  });

  it('shows the full date for anything older', () => {
    expect(formatWhen('2026-12-03T08:00:00', now)).toBe('03.12.2026 08:00');
  });
});
