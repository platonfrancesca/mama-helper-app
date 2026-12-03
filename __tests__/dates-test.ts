import { fromIsoDate, toFormDate, toIsoDate } from '@/utils/dates';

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
