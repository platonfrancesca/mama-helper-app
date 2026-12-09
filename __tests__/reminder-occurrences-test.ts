import type { Reminder } from '@/services/reminder-api';
import { getUpcomingOccurrences } from '@/utils/reminder-occurrences';
import { toIsoDate } from '@/utils/dates';

const now = new Date(2026, 11, 3, 10, 0); // Thursday 3 Dec 2026, 10:00

const reminder = (fields: Partial<Reminder>): Reminder => ({
  id: 1,
  title: 'Vitamin D',
  description: '',
  time: '2026-12-03T12:00:00',
  notificationSent: false,
  child: { id: 1, name: 'Anna' },
  repeat: 'NONE',
  days: [],
  endDate: null,
  completedDates: [],
  notifyMinutesBefore: 0, // fire at the reminder's time unless a test says otherwise
  ...fields,
});

const days = (reminders: Reminder[]) =>
  getUpcomingOccurrences(reminders, now).map((o) => toIsoDate(o.date));

describe('getUpcomingOccurrences', () => {
  it('schedules a future one-off reminder once at its time', () => {
    const [occurrence, ...rest] = getUpcomingOccurrences([reminder({})], now);
    expect(rest).toHaveLength(0);
    expect(occurrence.date).toEqual(new Date(2026, 11, 3, 12, 0));
    expect(occurrence.reminderId).toBe(1);
  });

  it('skips a one-off reminder in the past', () => {
    expect(days([reminder({ time: '2026-12-03T09:00:00' })])).toEqual([]);
  });

  it('schedules a daily reminder for each of the next 7 days', () => {
    expect(days([reminder({ repeat: 'DAILY' })])).toEqual([
      '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06',
      '2026-12-07', '2026-12-08', '2026-12-09',
    ]);
  });

  it('skips today when today’s time has already passed', () => {
    const result = days([reminder({ repeat: 'DAILY', time: '2026-12-04T08:00:00' })]);
    expect(result[0]).toBe('2026-12-04');
    expect(result).toHaveLength(6);
  });

  it('does not start before the reminder’s first occurrence', () => {
    expect(days([reminder({ repeat: 'DAILY', time: '2026-12-07T12:00:00' })])).toEqual([
      '2026-12-07', '2026-12-08', '2026-12-09',
    ]);
  });

  it('stops after the end date', () => {
    expect(days([reminder({ repeat: 'DAILY', endDate: '2026-12-05' })])).toEqual([
      '2026-12-03', '2026-12-04', '2026-12-05',
    ]);
  });

  it('only uses the chosen days for a weekly reminder', () => {
    // 3 Dec 2026 is a Thursday; Monday is the 7th
    expect(days([reminder({ repeat: 'WEEKLY', days: ['MONDAY', 'THURSDAY'] })])).toEqual([
      '2026-12-03', '2026-12-07',
    ]);
  });

  it('puts the child and description in the body', () => {
    const [withText] = getUpcomingOccurrences([reminder({ description: '2 drops' })], now);
    const [withoutText] = getUpcomingOccurrences([reminder({})], now);
    expect(withText.body).toBe('Anna · 2 drops');
    expect(withoutText.body).toBe('Anna');
  });

  it('sorts occurrences from all reminders by time', () => {
    const result = getUpcomingOccurrences(
      [reminder({ id: 1, time: '2026-12-03T15:00:00' }), reminder({ id: 2, time: '2026-12-03T11:00:00' })],
      now,
    );
    expect(result.map((o) => o.reminderId)).toEqual([2, 1]);
  });

  it('skips a day the reminder is already done', () => {
    expect(
      days([reminder({ repeat: 'DAILY', endDate: '2026-12-05', completedDates: ['2026-12-03'] })])
    ).toEqual(['2026-12-04', '2026-12-05']);
  });

  it('skips a one-off reminder that is already done', () => {
    expect(days([reminder({ completedDates: ['2026-12-03'] })])).toEqual([]);
  });

  it('fires the chosen minutes before the reminder', () => {
    const [occurrence] = getUpcomingOccurrences([reminder({ notifyMinutesBefore: 15 })], now);
    expect(occurrence.date).toEqual(new Date(2026, 11, 3, 11, 45));
    expect(occurrence.body).toBe('In 15 min · Anna');
  });

  it('says "In 1 hour" for an hour before', () => {
    const [occurrence] = getUpcomingOccurrences([reminder({ notifyMinutesBefore: 60 })], now);
    expect(occurrence.body).toBe('In 1 hour · Anna');
  });

  it('skips an occurrence whose notify time has already passed', () => {
    // Reminder at 10:30, now is 10:00: 1 hour before was 9:30
    const soon = reminder({ time: '2026-12-03T10:30:00', notifyMinutesBefore: 60 });
    expect(getUpcomingOccurrences([soon], now)).toEqual([]);
  });

  it('checks done against the reminder day, not the notify day', () => {
    // 00:15 reminder, notified 23:45 the day before; done on the 4th only
    const late = reminder({
      repeat: 'DAILY',
      time: '2026-12-04T00:15:00',
      endDate: '2026-12-05',
      notifyMinutesBefore: 30,
      completedDates: ['2026-12-04'],
    });
    expect(getUpcomingOccurrences([late], now).map((o) => o.date)).toEqual([
      new Date(2026, 11, 4, 23, 45),
    ]);
  });
});
