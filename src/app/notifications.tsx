import { spacing, radius, fontSize, type ThemeColors, pressedOpacity } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { Chip } from '@/components/chip';
import { Icon } from '@/components/icon';
import { NotificationCard } from '@/components/notification-card';
import { useChildren } from '@/contexts/children-context';
import {
  deleteNotification,
  getNotifications,
  markAllAsRead,
  markAsRead,
  type Notification,
} from '@/services/notification-api';
import { useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

export default function NotificationsScreen() {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const { children } = useChildren();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // undefined means "All children"
  const [childId, setChildId] = useState<number | undefined>(undefined);

  const load = useCallback(async () => {
    try {
      const list = await getNotifications({ childId });
      // Newest first
      list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      setNotifications(list);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
    }
  }, [childId]);

  // Reload every time the screen is opened
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const onPressNotification = async (notification: Notification) => {
    if (notification.read) {
      return;
    }
    try {
      const updated = await markAsRead(notification.id);
      setNotifications((current) =>
        current.map((n) => (n.id === updated.id ? updated : n))
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
    }
  };

  const onMarkAllAsRead = async () => {
    try {
      await markAllAsRead(childId);
      // The list only holds the filtered child's notifications
      setNotifications((current) => current.map((n) => ({ ...n, read: true })));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
    }
  };

  const onDeleteNotification = async (notification: Notification) => {
    try {
      await deleteNotification(notification.id);
      setNotifications((current) => current.filter((n) => n.id !== notification.id));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
    }
  };

  const hasUnread = notifications.some((n) => !n.read);

  // undefined is the "All" chip
  const filterOptions: { id: number | undefined; label: string }[] = [
    { id: undefined, label: 'All' },
    ...children.map((child) => ({ id: child.id, label: child.name })),
  ];

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={styles.content}
      contentInsetAdjustmentBehavior="automatic"
      data={notifications}
      keyExtractor={(item) => String(item.id)}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      ListHeaderComponent={
        <>
          {/* Nothing to filter with fewer than two children */}
          {children.length > 1 && (
            <View style={styles.chipRow}>
              {filterOptions.map((option) => (
                <Chip
                  key={option.id ?? 'all'}
                  label={option.label}
                  selected={childId === option.id}
                  onPress={() => setChildId(option.id)}
                />
              ))}
            </View>
          )}
          {error && <Text style={styles.error}>{error}</Text>}
          {hasUnread && (
            <TouchableOpacity activeOpacity={pressedOpacity}
              onPress={onMarkAllAsRead}
              style={styles.markAll}
              accessibilityRole="button"
              hitSlop={12} // the text alone is ~20pt tall; reach 44pt
            >
              <Text style={styles.markAllText}>Mark all as read</Text>
            </TouchableOpacity>
          )}
        </>
      }
      ListEmptyComponent={
        <View style={styles.emptyCard}>
          <Icon name="bell" size={30} color={colors.secondary} style={styles.emptyIcon} />
          <Text style={styles.cardTitle}>All quiet</Text>
          <Text style={styles.cardText}>Your notifications will appear here.</Text>
        </View>
      }
      renderItem={({ item }) => (
        <NotificationCard
          notification={item}
          onPress={() => onPressNotification(item)}
          onDelete={() => onDeleteNotification(item)}
        />
      )}
    />
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.xl,
    paddingBottom: spacing.xxxl,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  error: {
    color: colors.danger, // same as home: accent is for the unread badge
    fontSize: fontSize.caption,
    marginBottom: spacing.md,
  },
  markAll: {
    alignSelf: 'flex-end',
    marginBottom: spacing.lg,
  },
  markAllText: {
    color: colors.secondary,
    fontSize: fontSize.body,
    fontWeight: '600',
  },
  cardTitle: {
    fontSize: fontSize.cardTitle,
    fontWeight: '600',
    color: colors.primary,
  },
  emptyCard: {
    borderWidth: 1,
    borderColor: colors.cardBorder,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.xl,
    alignItems: 'center',
  },
  emptyIcon: {
    marginBottom: spacing.md,
  },
  cardText: {
    fontSize: fontSize.caption,
    color: colors.muted,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
});
