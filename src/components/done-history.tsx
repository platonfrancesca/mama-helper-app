import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Icon } from '@/components/icon';
import { fontSize, radius, spacing, type ThemeColors } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { Reminder } from '@/services/reminder-api';
import { toIsoDate } from '@/utils/dates';
import { getDoneHistory } from '@/utils/reminder-done';

/**
 * Last 7 days of a repeating reminder: a filled check for done, an empty circle
 * for due but not ticked, a faint dot for days it doesn't happen.
 * Open days are calm on purpose: reminders have no start date, so an empty day
 * may be from before the reminder existed. That's also why we count only "done".
 */
export function DoneHistory({ reminder }: { reminder: Reminder }) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const today = toIsoDate(new Date());
  const history = getDoneHistory(reminder, today);
  const doneCount = history.filter((h) => h.done).length;
  const countText =
    doneCount === 0 ? 'Not done yet' : `Done ${doneCount} ${doneCount === 1 ? 'time' : 'times'}`;

  return (
    <View
      style={styles.card}
      accessible
      accessibilityLabel={`Last 7 days: ${countText.toLowerCase()}`}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Last 7 days</Text>
        <Text style={styles.count}>{countText}</Text>
      </View>

      <View style={styles.row}>
        {history.map((h) => (
          <View key={h.day} style={styles.day}>
            <Text style={[styles.label, h.day === today && styles.labelToday]}>{h.label}</Text>
            <View style={styles.mark}>
              {h.done ? (
                <Icon name="checkDone" size={24} color={colors.secondary} />
              ) : h.due ? (
                <Icon name="check" size={24} color={colors.muted} />
              ) : (
                <View style={styles.notDue} />
              )}
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  card: {
    borderWidth: 1,
    borderColor: colors.cardBorder,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginTop: spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: spacing.md,
  },
  title: {
    fontSize: fontSize.body,
    fontWeight: '600',
    color: colors.primary,
  },
  count: {
    fontSize: fontSize.caption,
    color: colors.muted,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  day: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  label: {
    fontSize: fontSize.small,
    color: colors.muted,
  },
  labelToday: {
    fontWeight: '700',
    color: colors.primary,
  },
  mark: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notDue: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.muted,
    opacity: 0.4,
  },
});
