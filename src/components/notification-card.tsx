import { useMemo } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import ReanimatedSwipeable from 'react-native-gesture-handler/ReanimatedSwipeable';
import { Icon } from '@/components/icon';
import { fontSize, pressedOpacity, radius, spacing, type ThemeColors } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { Notification } from '@/services/notification-api';
import { formatWhen } from '@/utils/dates';

type NotificationCardProps = {
  notification: Notification;
  onPress: () => void;
  onDelete: () => void;
};

/** One notification. Swipe left to show Delete, like Mail on iPhone. */
export function NotificationCard({ notification, onPress, onDelete }: NotificationCardProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  // What sits behind the card and shows as it slides left
  const renderDelete = () => (
    <TouchableOpacity
      activeOpacity={pressedOpacity}
      onPress={onDelete}
      style={styles.deleteAction}
      accessibilityRole="button"
      accessibilityLabel={`Delete ${notification.reminderTitle}`}
    >
      <Icon name="delete" size={22} color={colors.onPrimary} />
      <Text style={styles.deleteText}>Delete</Text>
    </TouchableOpacity>
  );

  return (
    <ReanimatedSwipeable
      renderRightActions={renderDelete}
      rightThreshold={40} // drag at least 40pt before it stays open
      overshootRight={false} // stop at the button's width, no rubber band
      friction={2} // the card moves at half finger speed: feels heavier, less accidental
      containerStyle={styles.swipeContainer}
    >
      <TouchableOpacity
        activeOpacity={pressedOpacity}
        onPress={onPress}
        style={[styles.card, !notification.read && styles.unreadCard]}
        // VoiceOver users can't swipe cards the same way: offer Delete as an action
        accessibilityActions={[{ name: 'delete', label: 'Delete' }]}
        onAccessibilityAction={(event) => {
          if (event.nativeEvent.actionName === 'delete') onDelete();
        }}
      >
        <View style={styles.cardRow}>
          {!notification.read && <View style={styles.dot} />}
          <Text style={styles.cardTitle}>{notification.reminderTitle}</Text>
        </View>
        <Text style={styles.message}>{notification.message}</Text>
        <Text style={styles.time}>{formatWhen(notification.createdAt, new Date())}</Text>
      </TouchableOpacity>
    </ReanimatedSwipeable>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  // Spacing between cards lives on the swipe container, so the red
  // action behind a card is exactly as tall as the card
  swipeContainer: {
    marginBottom: spacing.md,
    borderRadius: radius.lg,
  },
  card: {
    borderWidth: 1,
    borderColor: colors.cardBorder,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  unreadCard: {
    backgroundColor: colors.primaryTint,
  },
  deleteAction: {
    width: 88,
    marginLeft: spacing.sm, // a small gap between card and button
    borderRadius: radius.lg,
    backgroundColor: colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  deleteText: {
    color: colors.onPrimary,
    fontSize: fontSize.caption,
    fontWeight: '600',
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
    marginRight: spacing.sm,
  },
  cardTitle: {
    fontSize: fontSize.cardTitle,
    fontWeight: '600',
    color: colors.primary,
  },
  message: {
    fontSize: fontSize.body,
    color: colors.onTint,
    marginTop: spacing.sm,
    lineHeight: 21,
  },
  time: {
    fontSize: fontSize.small,
    color: colors.muted,
    marginTop: spacing.sm,
  },
});
