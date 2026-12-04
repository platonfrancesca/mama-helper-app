import { useMemo } from 'react';
import { spacing, radius, fontSize, type ThemeColors } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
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
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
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

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.xl,
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  title: {
    fontSize: fontSize.cardTitle,
    fontWeight: '600',
    color: colors.primary,
  },
  text: {
    fontSize: fontSize.caption,
    color: colors.muted,
    textAlign: 'center',
    marginTop: spacing.sm,
    lineHeight: 21,
  },
});
