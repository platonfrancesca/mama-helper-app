import {
  getNotifications,
  markAllAsRead,
  markAsRead,
  type Notification,
} from '@/services/notification-api';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import {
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
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const list = await getNotifications();
      // Newest first
      list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      setNotifications(list);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
    }
  }, []);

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
      await markAllAsRead();
      setNotifications((current) => current.map((n) => ({ ...n, read: true })));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
    }
  };

  const hasUnread = notifications.some((n) => !n.read);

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
          <Text style={styles.emptyEmoji}>🔔</Text>
          <Text style={styles.cardTitle}>All quiet</Text>
          <Text style={styles.cardText}>Your notifications will appear here.</Text>
        </View>
      }
      renderItem={({ item }) => (
        <Pressable
          onPress={() => onPressNotification(item)}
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F3EA',
  },
  content: {
    padding: 24,
    paddingBottom: 40,
  },
  error: {
    color: '#B5523B',
    fontSize: 14,
    marginBottom: 12,
  },
  markAll: {
    alignSelf: 'flex-end',
    marginBottom: 14,
  },
  markAllText: {
    color: '#758B70',
    fontSize: 15,
    fontWeight: '600',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    marginBottom: 10,
  },
  unreadCard: {
    backgroundColor: '#DCE5D8',
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#536B55',
    marginRight: 8,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#536B55',
  },
  message: {
    fontSize: 15,
    color: '#5D6D5C',
    marginTop: 6,
    lineHeight: 21,
  },
  time: {
    fontSize: 13,
    color: '#938A7F',
    marginTop: 8,
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 22,
    alignItems: 'center',
  },
  emptyEmoji: {
    fontSize: 30,
    marginBottom: 12,
  },
  cardText: {
    fontSize: 14,
    color: '#938A7F',
    textAlign: 'center',
    marginTop: 8,
  },
});
