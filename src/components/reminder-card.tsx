import { useMemo } from 'react';
import { spacing, radius, fontSize, type ThemeColors } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { Reminder } from '@/services/reminder-api';
import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { Icon } from '@/components/icon';

import { formatReminderDay, formatReminderTime, formatRepeat } from '@/utils/reminder-format';

type ReminderCardProps = {
  reminder: Reminder;
  // Upcoming cards need the day, Today cards don't
  showDay?: boolean;
  // Today cards get a check button; Upcoming cards leave these out
  done?: boolean;
  onToggleDone?: () => void;
};

// Tapping the card opens Edit reminder
export function ReminderCard({ reminder, showDay = false, done = false, onToggleDone }: ReminderCardProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const repeatText = formatRepeat(reminder);

  return (
    <Link
      href={{ pathname: '/edit-reminder/[id]', params: { id: reminder.id } }}
      asChild
    >
      {/* Link's Slot drops function styles, so use a plain style here */}
      <TouchableOpacity
        // Link's Slot refuses style arrays, so merge them into one object
        style={StyleSheet.flatten([
          styles.card,
          onToggleDone && styles.cardWithCheck,
          done && styles.cardDone,
        ])}
        activeOpacity={0.7}
      >
        {onToggleDone && (
          // A Pressable inside the card takes the touch, so tapping the
          // check doesn't also open Edit reminder
          <Pressable
            style={styles.check}
            onPress={onToggleDone}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: done }}
            accessibilityLabel={`Done: ${reminder.title}`}
          >
            <Icon
              name={done ? 'checkDone' : 'check'}
              size={28}
              color={done ? colors.secondary : colors.muted}
            />
          </Pressable>
        )}

        <Text style={styles.text}>
          {showDay && `${formatReminderDay(reminder.time)} · `}
          {formatReminderTime(reminder.time)}
        </Text>

        <Text style={[styles.title, done && styles.titleDone]}>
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
  // Leave room on both sides so the centered text never runs under the check
  cardWithCheck: {
    paddingHorizontal: 60,
  },
  // Done cards step back: see-through, so what's left stands out
  cardDone: {
    opacity: 0.6,
  },
  check: {
    position: 'absolute',
    left: spacing.sm,
    top: 0,
    bottom: 0,
    width: 44, // 44pt tap target
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleDone: {
    color: colors.muted,
    textDecorationLine: 'line-through',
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
