import type { Reminder } from '@/services/reminder-api';
import { formatReminderDay, formatReminderTime, formatRepeat } from '@/utils/reminder-format';

// Only the fields formatRepeat reads matter here
const reminder = (fields: Partial<Reminder>) => ({ repeat: 'NONE', days: [], ...fields }) as Reminder;

describe('formatRepeat', () => {
  it('returns null for a one-off reminder', () => {
    expect(formatRepeat(reminder({ repeat: 'NONE' }))).toBeNull();
  });

  it('describes a daily reminder', () => {
    expect(formatRepeat(reminder({ repeat: 'DAILY' }))).toBe('↻ Every day');
  });

  it('lists short day names for a weekly reminder', () => {
    expect(formatRepeat(reminder({ repeat: 'WEEKLY', days: ['MONDAY', 'THURSDAY'] }))).toBe('↻ Mon, Thu');
  });
});

describe('formatReminderTime', () => {
  it('keeps hours and minutes only', () => {
    expect(formatReminderTime('2026-12-03T08:30:00')).toBe('08:30');
  });
});

describe('formatReminderDay', () => {
  const now = new Date(2026, 11, 3, 10, 0); // Thursday 3 Dec 2026

  it('says "Tomorrow" for the next day', () => {
    expect(formatReminderDay('2026-12-04T09:00:00', now)).toBe('Tomorrow');
  });

  it('says "Tomorrow" across a month end', () => {
    expect(formatReminderDay('2027-01-01T09:00:00', new Date(2026, 11, 31, 22, 0))).toBe('Tomorrow');
  });

  it('shows the weekday and date for later days', () => {
    const label = formatReminderDay('2026-12-05T09:00:00', now);
    // Exact wording depends on the locale, so check the parts
    expect(label).not.toBe('Tomorrow');
    expect(label).toMatch(/5/);
    expect(label).toMatch(/Sat/);
  });
});
