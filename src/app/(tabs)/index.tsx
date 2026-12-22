import { spacing, radius, fontSize, type ThemeColors, pressedOpacity } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { Icon } from '@/components/icon';
import { ReminderCard } from '@/components/reminder-card';
import { useChildren } from '@/contexts/children-context';
import { useReminders } from '@/contexts/reminders-context';
import {
  ActivityIndicator,
  Alert,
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
import { useCallback, useMemo, useState } from 'react';

import {
  type AppearanceChoice,
  loadAppearance,
  saveAppearance,
} from '@/services/appearance-setting';
import { getUnreadCount } from '@/services/notification-api';
import type { Reminder } from '@/services/reminder-api';
import { isDoneOn, isOverdue, occursOn } from '@/utils/reminder-done';
import { childColor } from '@/utils/child-color';
import { formatAge, toIsoDate } from '@/utils/dates';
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
    toggleDone,
  } = useReminders();
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  // Rebuild the styles only when the colors change (light <-> dark)
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const now = new Date();
  const today = toIsoDate(now);
  const [unreadCount, setUnreadCount] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [appearance, setAppearance] = useState<AppearanceChoice>(loadAppearance);

  const chooseAppearance = (choice: AppearanceChoice) => {
    saveAppearance(choice);
    setAppearance(choice);
  };

  // A small menu with the three choices; the current one is marked
  const openAppearanceMenu = () => {
    const option = (choice: AppearanceChoice, label: string) => ({
      text: choice === appearance ? `${label} ✓` : label,
      onPress: () => chooseAppearance(choice),
    });
    Alert.alert('Appearance', undefined, [
      option('system', 'Same as phone'),
      option('light', 'Light'),
      option('dark', 'Dark'),
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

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

  // The context has already flipped the tick back; just tell the parent why
  const onToggleDone = (reminder: Reminder) => {
    toggleDone(reminder, today).catch((e) => {
      Alert.alert(
        'Couldn’t update the reminder',
        e instanceof Error ? e.message : 'Please try again.'
      );
    });
  };

  // "08:00" from "2026-12-10T08:00:00"
  const timeOfDay = (reminder: Reminder) => reminder.time.slice(11, 16);

  // Asks the repeat rules, not `time`: a daily reminder's time moves to
  // tomorrow as soon as today's notification fires, but it's still today's.
  // What's left first, by time of day; done ones move to the end.
  const todaysReminders = reminders
    .filter((reminder) => occursOn(reminder, today))
    .sort(
      (a, b) =>
        Number(isDoneOn(a, today)) - Number(isDoneOn(b, today)) ||
        timeOfDay(a).localeCompare(timeOfDay(b))
    );

  // Later days only, and not what Today already shows; past one-off reminders
  // stay hidden. ISO strings sort correctly as text, so no Date parsing needed
  const upcomingReminders = reminders
    .filter((reminder) => reminder.time.split('T')[0] > today && !occursOn(reminder, today))
    .sort((a, b) => a.time.localeCompare(b.time));

  return (
    <ScrollView
      style={styles.container}
      // Below the status bar / Dynamic Island on every iPhone, plus breathing room
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 32 }]}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {/* Header: greeting and date centered, appearance left, bell right */}
      <View style={styles.header}>
        <TouchableOpacity activeOpacity={pressedOpacity}
          style={styles.appearanceButton}
          onPress={openAppearanceMenu}
          accessibilityRole="button"
          accessibilityLabel="Appearance"
        >
          <Icon
            name={appearance === 'system' ? 'themeSystem' : appearance === 'light' ? 'themeLight' : 'themeDark'}
            size={26}
          />
        </TouchableOpacity>
        <Text style={styles.greeting}>{getGreeting(now)}</Text>
        <Text style={styles.subtitle}>{formatLongDate(now)}</Text>
        <Link href="/notifications" asChild>
          <TouchableOpacity activeOpacity={pressedOpacity}
            style={styles.bell}
            accessibilityRole="button"
            // VoiceOver can't see the badge, so say the count in words
            accessibilityLabel={
              unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'
            }
          >
            <Icon name="bell" size={26} />
            {unreadCount > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{unreadCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </Link>
      </View>

      {loading ? (
        <ActivityIndicator style={styles.spinner} size="large" color={colors.secondary} />
      ) : error ? (
        <View style={styles.emptyCard}>
          <Icon name="offline" size={30} color={colors.secondary} style={styles.emptyIcon} />
          <Text style={styles.cardTitle}>Couldn’t reach the server</Text>
          <Text style={styles.cardText}>{error}</Text>
          <TouchableOpacity activeOpacity={pressedOpacity} style={styles.retryButton} onPress={reloadAll}>
            <Text style={styles.retryText}>Try again</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          {/* One-line summary of today */}
          <View style={styles.summaryCard}>
            <Icon name="clock" size={22} color={colors.onTint} />
            <Text style={styles.summaryText}>
              {getTodaySummary(
                todaysReminders.map((r) => ({ time: r.time, done: isDoneOn(r, today) })),
                now
              )}
            </Text>
          </View>

          {/* Children section */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>My children</Text>
            <Link href="/add-child" asChild>
              <TouchableOpacity activeOpacity={pressedOpacity} style={styles.addButton} hitSlop={8}
                // On screen the heading beside it says what; VoiceOver reads the button alone
                accessibilityRole="button"
                accessibilityLabel="Add child"
              >
                <Icon name="add" size={18} color={colors.onTint} />
                <Text style={styles.addText}>Add</Text>
              </TouchableOpacity>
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
                <TouchableOpacity activeOpacity={pressedOpacity} style={styles.childCard} >
                  <View style={[styles.avatar, { backgroundColor: childColor(child.id, isDark).tint }]}>
                    <Text style={[styles.avatarText, { color: childColor(child.id, isDark).onTint }]}>
                      {child.name.charAt(0).toUpperCase()}
                    </Text>
                  </View>
                  <View style={styles.childInfo}>
                    <Text style={styles.cardTitle}>{child.name}</Text>
                    <Text style={styles.childAge}>{formatAge(child.dateOfBirth, now)}</Text>
                  </View>
                </TouchableOpacity>
              </Link>
            ))
          )}

          {/* Reminders section */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Today’s reminders</Text>

            <Link href="/add-reminder" asChild>
              <TouchableOpacity activeOpacity={pressedOpacity} style={styles.addButton} hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Add reminder"
              >
                <Icon name="add" size={18} color={colors.onTint} />
                <Text style={styles.addText}>Add</Text>
              </TouchableOpacity>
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
              <ReminderCard
                key={reminder.id}
                reminder={reminder}
                done={isDoneOn(reminder, today)}
                onToggleDone={() => onToggleDone(reminder)}
                overdue={isOverdue(reminder, now)}
              />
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

// A function instead of a constant: StyleSheet.create runs once when the file
// loads, before we know if the phone is in dark mode.
const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.xl,
    paddingBottom: spacing.xxxl,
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
  appearanceButton: {
    position: 'absolute',
    left: -9, // mirrors the bell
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
    paddingHorizontal: spacing.xs,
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
    fontSize: fontSize.title,
    fontWeight: '600',
    color: colors.primary,
  },
  subtitle: {
    fontSize: fontSize.body,
    color: colors.muted,
    marginTop: spacing.sm,
  },
  summaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.primaryTint,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.lg,
    marginTop: spacing.xl,
  },
  summaryText: {
    flex: 1,
    fontSize: fontSize.body,
    fontWeight: '600',
    color: colors.onTint,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.xxl,
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: fontSize.heading,
    fontWeight: '600',
    color: colors.primary,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: 36, // plus hitSlop 8 above and below = 52pt touch area
    paddingHorizontal: spacing.md,
    borderRadius: 999, // pill
    backgroundColor: colors.primaryTint,
  },
  addText: {
    color: colors.onTint,
    fontSize: fontSize.body,
    fontWeight: '600',
  },
  emptyCard: {
    borderWidth: 1,
    borderColor: colors.cardBorder,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.xl,
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  childCard: {
    borderWidth: 1,
    borderColor: colors.cardBorder,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.sm,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryTint,
  },
  avatarText: {
    fontSize: fontSize.heading,
    fontWeight: '600',
    color: colors.onTint,
  },
  childInfo: {
    flex: 1,
  },
  childAge: {
    fontSize: fontSize.caption,
    color: colors.muted,
    marginTop: spacing.xs,
  },
  emptyIcon: {
    marginBottom: spacing.md,
  },
  cardTitle: {
    fontSize: fontSize.cardTitle,
    fontWeight: '600',
    color: colors.primary,
  },
  cardText: {
    fontSize: fontSize.caption,
    color: colors.muted,
    textAlign: 'center',
    marginTop: spacing.sm,
    lineHeight: 21,
  },
  spinner: {
    marginTop: spacing.xxxl,
  },
  retryButton: {
    marginTop: spacing.lg,
    backgroundColor: colors.secondary,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
  },
  retryText: {
    color: colors.onPrimary,
    fontSize: fontSize.body,
    fontWeight: '600',
  },
});
