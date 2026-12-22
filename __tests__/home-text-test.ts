import { formatLongDate, getGreeting, getTodaySummary } from '@/utils/home-text';

// Months are 0-based in new Date(year, month, day, hour, minute)
const at = (hour: number, minute = 0) => new Date(2026, 11, 4, hour, minute);

describe('getGreeting', () => {
  it.each([
    [0, 'Good morning'],
    [9, 'Good morning'],
    [11, 'Good morning'],
    [12, 'Good afternoon'],
    [17, 'Good afternoon'],
    [18, 'Good evening'],
    [23, 'Good evening'],
  ])('at %i:00 says %s', (hour, expected) => {
    expect(getGreeting(at(hour))).toBe(expected);
  });
});

describe('formatLongDate', () => {
  it('shows weekday, day and month', () => {
    expect(formatLongDate(at(9))).toBe('Friday, 4 December');
  });
});

describe('getTodaySummary', () => {
  const item = (hhmm: string, done = false) => ({ time: `2026-12-04T${hhmm}:00`, done });
  const items = [item('08:00'), item('10:30')];

  it('says nothing is planned when there are no reminders', () => {
    expect(getTodaySummary([], at(9))).toBe('Nothing planned today');
  });

  it('shows the count and the next time', () => {
    expect(getTodaySummary(items, at(7, 30))).toBe('2 reminders today, next at 08:00');
  });

  it('uses singular for one reminder', () => {
    expect(getTodaySummary([item('10:30')], at(9))).toBe('1 reminder today, next at 10:30');
  });

  it('counts a reminder at the current minute as next', () => {
    expect(getTodaySummary(items, at(10, 30))).toBe('2 reminders today, 1 overdue, next at 10:30');
  });

  it('counts overdue reminders when all times have passed', () => {
    expect(getTodaySummary(items, at(20))).toBe('2 reminders today, 2 overdue');
  });

  it('counts what is left and skips done reminders for next', () => {
    const day = [item('08:00'), item('10:30', true), item('12:00')];
    expect(getTodaySummary(day, at(9))).toBe('2 of 3 left, 1 overdue, next at 12:00');
  });

  it('shows what is left as overdue when its time has passed', () => {
    const day = [item('08:00', true), item('10:30'), item('12:00', true)];
    expect(getTodaySummary(day, at(20))).toBe('1 of 3 left, 1 overdue');
  });

  it('shows overdue and the next time together', () => {
    expect(getTodaySummary(items, at(9))).toBe('2 reminders today, 1 overdue, next at 10:30');
  });

  it('does not count a done reminder as overdue', () => {
    const day = [item('08:00', true), item('10:30')];
    expect(getTodaySummary(day, at(9))).toBe('1 of 2 left, next at 10:30');
  });

  it('says all done when every reminder is ticked', () => {
    expect(getTodaySummary([item('08:00', true), item('10:30', true)], at(9))).toBe(
      'All done for today'
    );
  });
});
