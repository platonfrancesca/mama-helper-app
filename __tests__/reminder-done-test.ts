import type { Reminder } from '@/services/reminder-api';
import { getDoneHistory, isDoneOn, occursOn, withDone } from '@/utils/reminder-done';

const reminder = (completedDates: string[]): Reminder => ({
  id: 1,
  title: 'Vitamin D',
  description: '',
  time: '2026-12-04T12:00:00',
  notificationSent: false,
  child: { id: 1, name: 'Anna' },
  repeat: 'DAILY',
  days: [],
  endDate: null,
  completedDates,
  notifyMinutesBefore: 10,
});

describe('isDoneOn', () => {
  it('is true only for a day in completedDates', () => {
    const r = reminder(['2026-12-03']);
    expect(isDoneOn(r, '2026-12-03')).toBe(true);
    expect(isDoneOn(r, '2026-12-04')).toBe(false);
  });
});

describe('withDone', () => {
  it('adds the day when marking done', () => {
    expect(withDone(reminder(['2026-12-03']), '2026-12-04', true).completedDates).toEqual([
      '2026-12-03',
      '2026-12-04',
    ]);
  });

  it('does not add the same day twice', () => {
    expect(withDone(reminder(['2026-12-04']), '2026-12-04', true).completedDates).toEqual([
      '2026-12-04',
    ]);
  });

  it('removes only that day when undoing', () => {
    expect(
      withDone(reminder(['2026-12-03', '2026-12-04']), '2026-12-04', false).completedDates
    ).toEqual(['2026-12-03']);
  });

  it('leaves the original reminder unchanged', () => {
    const original = reminder(['2026-12-03']);
    const updated = withDone(original, '2026-12-04', true);
    expect(updated).not.toBe(original);
    expect(original.completedDates).toEqual(['2026-12-03']);
  });
});

describe('occursOn', () => {
  const base = reminder([]);
  // 9 Dec 2026 is a Wednesday

  it('puts a one-off reminder only on its own day', () => {
    const r = { ...base, repeat: 'NONE' as const, time: '2026-12-09T08:00:00' };
    expect(occursOn(r, '2026-12-09')).toBe(true);
    expect(occursOn(r, '2026-12-10')).toBe(false);
  });

  it('keeps a daily reminder on today after its time moved to tomorrow', () => {
    const r = { ...base, repeat: 'DAILY' as const, time: '2026-12-10T08:00:00' };
    expect(occursOn(r, '2026-12-09')).toBe(true);
  });

  it('stops a repeating reminder after its end date', () => {
    const r = { ...base, repeat: 'DAILY' as const, endDate: '2026-12-08' };
    expect(occursOn(r, '2026-12-09')).toBe(false);
    expect(occursOn(r, '2026-12-08')).toBe(true);
  });

  it('puts a weekly reminder only on its chosen days', () => {
    const r = { ...base, repeat: 'WEEKLY' as const, days: ['WEDNESDAY' as const] };
    expect(occursOn(r, '2026-12-09')).toBe(true);
    expect(occursOn(r, '2026-12-10')).toBe(false);
  });
});

describe('getDoneHistory', () => {
  const daily = { ...reminder(['2026-12-03', '2026-12-09']), repeat: 'DAILY' as const };
  // 9 Dec 2026 is a Wednesday
  const history = getDoneHistory(daily, '2026-12-09');

  it('lists the 7 days ending today, oldest first', () => {
    expect(history.map((h) => h.day)).toEqual([
      '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06',
      '2026-12-07', '2026-12-08', '2026-12-09',
    ]);
  });

  it('labels each day with its short weekday', () => {
    expect(history.map((h) => h.label)).toEqual(['Th', 'Fr', 'Sa', 'Su', 'Mo', 'Tu', 'We']);
  });

  it('marks done days from completedDates', () => {
    expect(history.filter((h) => h.done).map((h) => h.day)).toEqual(['2026-12-03', '2026-12-09']);
  });

  it('marks a weekly reminder due only on its chosen days', () => {
    const weekly = { ...reminder([]), repeat: 'WEEKLY' as const, days: ['MONDAY' as const] };
    const due = getDoneHistory(weekly, '2026-12-09').filter((h) => h.due);
    expect(due.map((h) => h.day)).toEqual(['2026-12-07']);
  });

  it('does not mark days after the end date as due', () => {
    const ended = { ...daily, endDate: '2026-12-07' };
    expect(getDoneHistory(ended, '2026-12-09').map((h) => h.due)).toEqual([
      true, true, true, true, true, false, false,
    ]);
  });

  it('works across a month boundary', () => {
    expect(getDoneHistory(daily, '2027-01-02')[0].day).toBe('2026-12-27');
  });
});
