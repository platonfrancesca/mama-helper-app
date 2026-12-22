import type { Reminder } from '@/services/reminder-api';
import { isOverdue } from '@/utils/reminder-done';

// Only the fields isOverdue reads matter here
const reminder = (fields: Partial<Reminder>) =>
  ({ repeat: 'NONE', days: [], endDate: null, completedDates: [], ...fields }) as Reminder;

const now = new Date(2026, 11, 22, 10, 30); // Tuesday 22 Dec 2026, 10:30

describe('isOverdue', () => {
  it('is overdue when today’s time has passed and it isn’t done', () => {
    expect(isOverdue(reminder({ time: '2026-12-22T08:00:00' }), now)).toBe(true);
  });

  it('is not overdue later today', () => {
    expect(isOverdue(reminder({ time: '2026-12-22T18:00:00' }), now)).toBe(false);
  });

  it('is not overdue during its own minute', () => {
    expect(isOverdue(reminder({ time: '2026-12-22T10:30:00' }), now)).toBe(false);
  });

  it('is not overdue once ticked off today', () => {
    expect(
      isOverdue(reminder({ time: '2026-12-22T08:00:00', completedDates: ['2026-12-22'] }), now)
    ).toBe(false);
  });

  it('ignores reminders that are not on today', () => {
    expect(isOverdue(reminder({ time: '2026-12-21T08:00:00' }), now)).toBe(false);
  });

  it('uses the time of day for a daily reminder whose time already moved to tomorrow', () => {
    expect(isOverdue(reminder({ repeat: 'DAILY', time: '2026-12-23T08:00:00' }), now)).toBe(true);
  });

  it('only counts a weekly reminder on its days', () => {
    const weekly = (days: Reminder['days']) =>
      reminder({ repeat: 'WEEKLY', days, time: '2026-12-29T08:00:00' });
    expect(isOverdue(weekly(['TUESDAY']), now)).toBe(true);
    expect(isOverdue(weekly(['MONDAY']), now)).toBe(false);
  });
});
