import { useMemo } from 'react';
import { spacing, radius, fontSize, type ThemeColors, pressedOpacity } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { Reminder } from '@/services/reminder-api';
import { Link } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Icon } from '@/components/icon';

import { childColor } from '@/utils/child-color';
import { formatReminderDay, formatReminderTime, formatRepeat } from '@/utils/reminder-format';

type ReminderCardProps = {
  reminder: Reminder;
  // Upcoming cards need the day, Today cards don't
  showDay?: boolean;
  // Today cards get a check button; Upcoming cards leave these out
  done?: boolean;
  onToggleDone?: () => void;
  // Today's time has passed and it isn't ticked: say so in the warning color
  overdue?: boolean;
};

// Tapping the card opens Edit reminder
export function ReminderCard({ reminder, showDay = false, done = false, onToggleDone, overdue = false }: ReminderCardProps) {
  const { colors, isDark } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const repeatText = formatRepeat(reminder);

  return (
    <Link
      href={{ pathname: '/edit-reminder/[id]', params: { id: reminder.id } }}
      asChild
    >
      {/* Link's Slot drops function styles, so use a plain style here */}
      <TouchableOpacity activeOpacity={pressedOpacity}
        // Link's Slot refuses style arrays, so merge them into one object
        style={StyleSheet.flatten([styles.card, done && styles.cardDone])}
        >
        {onToggleDone && (
          // A touchable inside the card takes the touch, so tapping the
          // check doesn't also open Edit reminder
          <TouchableOpacity activeOpacity={pressedOpacity}
            style={styles.check}
            onPress={onToggleDone}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: done }}
            accessibilityLabel={`Done: ${reminder.title}`}
          >
            <Icon
              name={done ? 'checkDone' : 'check'}
              size={28}
              color={done ? colors.success : colors.muted}
            />
          </TouchableOpacity>
        )}

        {/* Title first (what), then one muted line (when · who · how often) */}
        <View style={styles.info}>
          <Text style={[styles.title, done && styles.titleDone]}>
            {reminder.title}
          </Text>

          <View style={styles.metaRow}>
            {/* Small dot in the child's own color, so it's clear at a glance who this is for */}
            <View
              style={[styles.childDot, { backgroundColor: childColor(reminder.child.id, isDark).dot }]}
            />
            <Text style={styles.meta}>
            {/* A word, not only a color, so it also reads right for color-blind users and VoiceOver */}
            {overdue && <Text style={styles.overdue}>Overdue · </Text>}
            {[
              showDay ? formatReminderDay(reminder.time) : null,
              formatReminderTime(reminder.time),
              reminder.child.name,
              repeatText,
            ]
              .filter(Boolean)
              .join(' · ')}
            </Text>
          </View>

          {!!reminder.description && (
            // Long notes stay readable in full on Edit reminder
            <Text style={styles.description} numberOfLines={2}>
              {reminder.description}
            </Text>
          )}
        </View>
      </TouchableOpacity>
    </Link>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  // Same shape as the child cards: a row, content on the left
  card: {
    borderWidth: 1,
    borderColor: colors.cardBorder,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.sm,
  },
  // Done cards step back: see-through, so what's left stands out
  cardDone: {
    opacity: 0.6,
  },
  check: {
    width: 44, // 44pt tap target
    height: 44,
    marginVertical: -spacing.sm, // keep the card as short as the text needs
    marginLeft: -spacing.sm, // icon lines up with the card's padding
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {
    flex: 1, // take the rest of the row so long titles wrap
  },
  title: {
    fontSize: fontSize.cardTitle,
    fontWeight: '600',
    color: colors.primary,
  },
  titleDone: {
    color: colors.muted,
    textDecorationLine: 'line-through',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  childDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  overdue: {
    color: colors.warning,
    fontWeight: '600',
  },
  meta: {
    flexShrink: 1,
    fontSize: fontSize.caption,
    color: colors.muted,
  },
  description: {
    fontSize: fontSize.caption,
    color: colors.muted,
    marginTop: spacing.xs,
    lineHeight: 20,
  },
});
