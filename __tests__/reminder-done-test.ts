import type { Reminder } from '@/services/reminder-api';
import { isDoneOn, withDone } from '@/utils/reminder-done';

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
