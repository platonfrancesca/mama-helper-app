import { spacing, radius, fontSize, type ThemeColors } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { Icon } from '@/components/icon';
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
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';

const formatCreatedAt = (createdAt: string): string => {
  const [date, time] = createdAt.split('T');
  const [year, month, day] = date.split('-');
  return `${day}.${month}.${year} ${time.slice(0, 5)}`;
};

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

  // Ask first: deleting can't be undone
  const confirmDelete = (notification: Notification) => {
    Alert.alert('Delete this notification?', notification.reminderTitle, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => onDeleteNotification(notification) },
    ]);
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
                <Pressable
                  key={option.id ?? 'all'}
                  onPress={() => setChildId(option.id)}
                  style={[styles.chip, childId === option.id && styles.selectedChip]}
                >
                  <Text style={styles.chipText}>{option.label}</Text>
                </Pressable>
              ))}
            </View>
          )}
          {error && <Text style={styles.error}>{error}</Text>}
          {hasUnread && (
            <Pressable onPress={onMarkAllAsRead} style={styles.markAll}>
              <Text style={styles.markAllText}>Mark all as read</Text>
            </Pressable>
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
      ListFooterComponent={
        notifications.length > 0 ? (
          <Text style={styles.hint}>Long-press a notification to delete it</Text>
        ) : undefined
      }
      renderItem={({ item }) => (
        <Pressable
          onPress={() => onPressNotification(item)}
          onLongPress={() => confirmDelete(item)}
          style={[styles.card, !item.read && styles.unreadCard]}
        >
          <View style={styles.cardRow}>
            {!item.read && <View style={styles.dot} />}
            <Text style={styles.cardTitle}>{item.reminderTitle}</Text>
          </View>
          <Text style={styles.message}>{item.message}</Text>
          <Text style={styles.time}>{formatCreatedAt(item.createdAt)}</Text>
        </Pressable>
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
  chip: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  selectedChip: {
    borderWidth: 2,
    borderColor: colors.secondary,
    backgroundColor: colors.primaryTint,
  },
  chipText: {
    fontSize: fontSize.body,
    color: colors.primary,
  },
  error: {
    color: colors.accent,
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
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  unreadCard: {
    backgroundColor: colors.primaryTint,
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
  hint: {
    fontSize: fontSize.small,
    color: colors.muted,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  emptyCard: {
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
