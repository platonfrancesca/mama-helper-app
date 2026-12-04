import { colors } from '@/constants/theme';
import type { Reminder } from '@/services/reminder-api';
import { Link } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';

import { formatReminderDay, formatReminderTime, formatRepeat } from '@/utils/reminder-format';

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
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 22,
    alignItems: 'center',
    marginBottom: 8,
  },
  title: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.primary,
  },
  text: {
    fontSize: 14,
    color: colors.muted,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 21,
  },
});
