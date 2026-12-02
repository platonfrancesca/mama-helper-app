import { useChildren } from '@/contexts/children-context';
import { useReminders } from '@/contexts/reminders-context';
import {
  Pressable,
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
import { useCallback, useState } from 'react';

import { getUnreadCount } from '@/services/notification-api';
import type { Reminder } from '@/services/reminder-api';

const getLocalDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

const formatRepeat = (reminder: Reminder): string | null => {
  if (reminder.repeat === 'DAILY') {
    return '↻ Every day';
  }
  if (reminder.repeat === 'WEEKLY') {
    // "MONDAY" -> "Mon"
    const days = reminder.days.map((d) => d[0] + d.slice(1, 3).toLowerCase());
    return `↻ ${days.join(', ')}`;
  }
  return null;
};

const formatReminderTime = (time: string): string => {
  return time.split('T')[1].slice(0, 5);
}

export default function HomeScreen() {
  const { children } = useChildren();
  const { reminders } = useReminders();
  const today = getLocalDate(new Date());
  const [unreadCount, setUnreadCount] = useState(0);

  // Refresh the badge when coming back from the notifications screen
  useFocusEffect(
    useCallback(() => {
      getUnreadCount()
        .then(setUnreadCount)
        .catch((error) => console.error('Error loading unread count:', error));
    }, [])
  );

  const todaysReminders = reminders.filter((reminders) => {
    return reminders.time.split('T')[0] === today;
  });

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      {/* Header */}
      <View style={styles.headerRow}>
        <Text style={styles.greeting}>Good morning, Mama 🌷</Text>
        <Link href="/notifications" asChild>
          <Pressable style={styles.bell}>
            <Text style={styles.bellIcon}>🔔</Text>
            {unreadCount > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{unreadCount}</Text>
              </View>
            )}
          </Pressable>
        </Link>
      </View>
      <Text style={styles.subtitle}>
        Take a breath. We’ve got this.
      </Text>

      {/* Welcome card */}
      <View style={styles.welcomeCard}>
        <Text style={styles.welcomeTitle}>
          A little help for your day
        </Text>
        <Text style={styles.welcomeText}>
          Keep your family organized and enjoy
          more of the little moments.
        </Text>
        <Text style={styles.heart}>♡</Text>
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
          <Text style={styles.emptyEmoji}>🧸</Text>
          <Text style={styles.cardTitle}>
            Your little ones
          </Text>
          <Text style={styles.cardText}>
            Add your children’s profiles to get started.
          </Text>
        </View>
      ) : (
        children.map((child) => (
          <View key={child.id} style={styles.emptyCard}>
            <Text style={styles.emptyEmoji}>🧸</Text>
            <Text style={styles.cardTitle}>{child.name}</Text>
            <Text style={styles.cardText}>
              Date of birth: {child.dateOfBirth}
            </Text>
          </View>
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
          <Text style={styles.emptyEmoji}>🌿</Text>
          <Text style={styles.cardTitle}>
            Nothing planned yet
          </Text>
          <Text style={styles.cardText}>
            Your reminders will appear here.
          </Text>
        </View>
      ) : (
        todaysReminders.map((reminder) => (
          <Link
            key={reminder.id}
            href={{ pathname: '/edit-reminder/[id]', params: { id: reminder.id } }}
            asChild
          >
            {/* Link's Slot drops function styles, so use a plain style here */}
            <TouchableOpacity style={styles.emptyCard} activeOpacity={0.7}>
              <Text style={styles.cardText}>
                {formatReminderTime(reminder.time)}
              </Text>

              <Text style={styles.cardTitle}>
                {reminder.title}
              </Text>

              <Text style={styles.cardText}>
                {reminder.description}
              </Text>

              <Text style={styles.cardText}>
                {reminder.child.name}
              </Text>

              {formatRepeat(reminder) && (
                <Text style={styles.cardText}>
                  {formatRepeat(reminder)}
                </Text>
              )}
            </TouchableOpacity>
          </Link>
        ))
      )}

      {/* Footer */}
      <Text style={styles.footer}>
        Made with love, for busy mamas ♡
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F3EA',
  },
  content: {
    padding: 24,
    paddingTop: 65,
    paddingBottom: 40,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  bell: {
    padding: 4,
  },
  bellIcon: {
    fontSize: 24,
  },
  badge: {
    position: 'absolute',
    top: -2,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 4,
    backgroundColor: '#B5523B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  greeting: {
    fontSize: 27,
    fontWeight: '600',
    color: '#536B55',
  },
  subtitle: {
    fontSize: 15,
    color: '#887F73',
    marginTop: 8,
  },
  welcomeCard: {
    backgroundColor: '#DCE5D8',
    padding: 24,
    borderRadius: 22,
    marginTop: 30,
  },
  welcomeTitle: {
    fontSize: 21,
    fontWeight: '600',
    color: '#405844',
  },
  welcomeText: {
    fontSize: 15,
    color: '#5D6D5C',
    lineHeight: 23,
    marginTop: 12,
  },
  heart: {
    fontSize: 30,
    color: '#71866B',
    marginTop: 10,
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
    color: '#536B55',
    marginTop: 30,
    marginBottom: 14,
  },
  addText: {
    color: '#758B70',
    fontSize: 15,
    fontWeight: '600',
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 22,
    alignItems: 'center',
    marginBottom: 8,
  },
  emptyEmoji: {
    fontSize: 30,
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#536B55',
  },
  cardText: {
    fontSize: 14,
    color: '#938A7F',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 21,
  },
  footer: {
    textAlign: 'center',
    color: '#A49A8D',
    fontSize: 13,
    marginTop: 40,
  },
});
