import { colors } from '@/constants/theme';
import { Icon } from '@/components/icon';
import { ReminderCard } from '@/components/reminder-card';
import { useChildren } from '@/contexts/children-context';
import { useReminders } from '@/contexts/reminders-context';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

import {
  Link,
  useFocusEffect
} from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCallback, useState } from 'react';

import { getUnreadCount } from '@/services/notification-api';
import { toIsoDate } from '@/utils/dates';
import { formatLongDate, getGreeting, getTodaySummary } from '@/utils/home-text';

export default function HomeScreen() {
  const {
    children,
    loading: childrenLoading,
    error: childrenError,
    reloadChildren,
  } = useChildren();
  const {
    reminders,
    loading: remindersLoading,
    error: remindersError,
    reloadReminders,
  } = useReminders();
  const insets = useSafeAreaInsets();
  const now = new Date();
  const today = toIsoDate(now);
  const [unreadCount, setUnreadCount] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  // Three different states: still loading, failed, or loaded (maybe empty)
  const loading = childrenLoading || remindersLoading;
  const error = childrenError ?? remindersError;

  const loadUnreadCount = useCallback(async () => {
    try {
      setUnreadCount(await getUnreadCount());
    } catch (e) {
      console.error('Error loading unread count:', e);
    }
  }, []);

  // Refresh the badge when coming back from the notifications screen
  useFocusEffect(
    useCallback(() => {
      loadUnreadCount();
    }, [loadUnreadCount])
  );

  // Used by pull-to-refresh and the Try again button
  const reloadAll = async () => {
    await Promise.all([reloadChildren(), reloadReminders(), loadUnreadCount()]);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await reloadAll();
    setRefreshing(false);
  };

  // ISO strings sort correctly as text, so no Date parsing needed
  const todaysReminders = reminders
    .filter((reminder) => reminder.time.split('T')[0] === today)
    .sort((a, b) => a.time.localeCompare(b.time));

  // Later days only; past one-off reminders stay hidden
  const upcomingReminders = reminders
    .filter((reminder) => reminder.time.split('T')[0] > today)
    .sort((a, b) => a.time.localeCompare(b.time));

  return (
    <ScrollView
      style={styles.container}
      // Below the status bar / Dynamic Island on every iPhone, plus breathing room
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 32 }]}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {/* Header: greeting and date centered, bell pinned to the right */}
      <View style={styles.header}>
        <Text style={styles.greeting}>{getGreeting(now)}</Text>
        <Text style={styles.subtitle}>{formatLongDate(now)}</Text>
        <Link href="/notifications" asChild>
          <Pressable style={styles.bell}>
            <Icon name="bell" size={26} />
            {unreadCount > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{unreadCount}</Text>
              </View>
            )}
          </Pressable>
        </Link>
      </View>

      {loading ? (
        <ActivityIndicator style={styles.spinner} size="large" color={colors.secondary} />
      ) : error ? (
        <View style={styles.emptyCard}>
          <Icon name="offline" size={30} color={colors.secondary} style={styles.emptyIcon} />
          <Text style={styles.cardTitle}>Couldn’t reach the server</Text>
          <Text style={styles.cardText}>{error}</Text>
          <Pressable style={styles.retryButton} onPress={reloadAll}>
            <Text style={styles.retryText}>Try again</Text>
          </Pressable>
        </View>
      ) : (
        <>
          {/* One-line summary of today */}
          <View style={styles.summaryCard}>
            <Icon name="clock" size={22} color={colors.onTint} />
            <Text style={styles.summaryText}>
              {getTodaySummary(todaysReminders.map((r) => r.time), now)}
            </Text>
          </View>

          {/* Children section */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>My children</Text>
            <Link href="/add-child" asChild>
              <Pressable>
                <Text style={styles.addText}>+ Add</Text>
              </Pressable>
            </Link>
          </View>

          {children.length === 0 ? (
            <View style={styles.emptyCard}>
              <Icon name="child" size={30} color={colors.secondary} style={styles.emptyIcon} />
              <Text style={styles.cardTitle}>
                Your little ones
              </Text>
              <Text style={styles.cardText}>
                Add your children’s profiles to get started.
              </Text>
            </View>
          ) : (
            children.map((child) => (
              <Link
                key={child.id}
                href={{ pathname: '/edit-child/[id]', params: { id: child.id } }}
                asChild
              >
                {/* Plain style: Link's Slot drops function styles */}
                <TouchableOpacity style={styles.emptyCard} activeOpacity={0.7}>
                  <Icon name="child" size={30} color={colors.secondary} style={styles.emptyIcon} />
                  <Text style={styles.cardTitle}>{child.name}</Text>
                  <Text style={styles.cardText}>
                    Date of birth: {child.dateOfBirth}
                  </Text>
                </TouchableOpacity>
              </Link>
            ))
          )}

          {/* Reminders section */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Today’s reminders</Text>

            <Link href="/add-reminder" asChild>
              <Pressable>
                <Text style={styles.addText}>+ Add</Text>
              </Pressable>
            </Link>
          </View>

          {todaysReminders.length === 0 ? (
            <View style={styles.emptyCard}>
              <Icon name="clock" size={30} color={colors.secondary} style={styles.emptyIcon} />
              <Text style={styles.cardTitle}>
                Nothing planned yet
              </Text>
              <Text style={styles.cardText}>
                Your reminders will appear here.
              </Text>
            </View>
          ) : (
            todaysReminders.map((reminder) => (
              <ReminderCard key={reminder.id} reminder={reminder} />
            ))
          )}

          {upcomingReminders.length > 0 && (
            <>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Upcoming</Text>
              </View>

              {upcomingReminders.map((reminder) => (
                <ReminderCard key={reminder.id} reminder={reminder} showDay />
              ))}
            </>
          )}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 24,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
  },
  bell: {
    position: 'absolute',
    right: -9, // line the icon up with the cards below
    top: -5,
    padding: 9, // 26 + 2*9 = 44pt tap target
  },
  badge: {
    position: 'absolute',
    top: -2,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 4,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: colors.onPrimary,
    fontSize: 11,
    fontWeight: '700',
  },
  greeting: {
    fontSize: 27,
    fontWeight: '600',
    color: colors.primary,
  },
  subtitle: {
    fontSize: 15,
    color: colors.muted,
    marginTop: 8,
  },
  summaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.primaryTint,
    paddingVertical: 16,
    paddingHorizontal: 18,
    borderRadius: 18,
    marginTop: 24,
  },
  summaryText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: colors.onTint,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 32,
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 21,
    fontWeight: '600',
    color: colors.primary,
    marginTop: 30,
    marginBottom: 14,
  },
  addText: {
    color: colors.secondary,
    fontSize: 15,
    fontWeight: '600',
  },
  emptyCard: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 22,
    alignItems: 'center',
    marginBottom: 8,
  },
  emptyIcon: {
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.primary,
  },
  cardText: {
    fontSize: 14,
    color: colors.muted,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 21,
  },
  spinner: {
    marginTop: 40,
  },
  retryButton: {
    marginTop: 16,
    backgroundColor: colors.secondary,
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 22,
  },
  retryText: {
    color: colors.onPrimary,
    fontSize: 15,
    fontWeight: '600',
  },
});
