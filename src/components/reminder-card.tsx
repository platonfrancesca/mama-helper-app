import type { Reminder } from '@/services/reminder-api';
import { Link } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';

const formatRepeat = (reminder: Reminder): string | null => {
  if (reminder.repeat === 'DAILY') {
    return '↻ Every day';
  }
  if (reminder.repeat === 'WEEKLY') {
    // "MONDAY" -> "Mon"
    const days = reminder.days.map((d) => d[0] + d.slice(1, 3).toLowerCase());
    return `↻ ${days.join(', ')}`;
  }
  return null;
};

const formatReminderTime = (time: string): string => {
  return time.split('T')[1].slice(0, 5);
};

// "Tomorrow", or e.g. "Fri, 5 Dec" in the phone's language
const formatReminderDay = (time: string): string => {
  const [year, month, day] = time.split('T')[0].split('-').map(Number);
  const date = new Date(year, month - 1, day);

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);

  if (date.toDateString() === tomorrow.toDateString()) {
    return 'Tomorrow';
  }

  return date.toLocaleDateString(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
};

type ReminderCardProps = {
  reminder: Reminder;
  // Upcoming cards need the day, Today cards don't
  showDay?: boolean;
};

// Tapping the card opens Edit reminder
export function ReminderCard({ reminder, showDay = false }: ReminderCardProps) {
  const repeatText = formatRepeat(reminder);

  return (
    <Link
      href={{ pathname: '/edit-reminder/[id]', params: { id: reminder.id } }}
      asChild
    >
      {/* Link's Slot drops function styles, so use a plain style here */}
      <TouchableOpacity style={styles.card} activeOpacity={0.7}>
        <Text style={styles.text}>
          {showDay && `${formatReminderDay(reminder.time)} · `}
          {formatReminderTime(reminder.time)}
        </Text>

        <Text style={styles.title}>
          {reminder.title}
        </Text>

        <Text style={styles.text}>
          {reminder.description}
        </Text>

        <Text style={styles.text}>
          {reminder.child.name}
        </Text>

        {repeatText && (
          <Text style={styles.text}>
            {repeatText}
          </Text>
        )}
      </TouchableOpacity>
    </Link>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 22,
    alignItems: 'center',
    marginBottom: 8,
  },
  title: {
    fontSize: 17,
    fontWeight: '600',
    color: '#536B55',
  },
  text: {
    fontSize: 14,
    color: '#938A7F',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 21,
  },
});
