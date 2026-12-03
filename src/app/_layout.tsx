import { ChildrenProvider } from '@/contexts/children-context';
import { RemindersProvider } from '@/contexts/reminders-context';
import { setUpNotificationHandler } from '@/services/local-notifications';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider, useRouter } from 'expo-router';
import * as Notifications from 'expo-notifications';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';

SplashScreen.preventAutoHideAsync();
setUpNotificationHandler();

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const router = useRouter();
  // The notification the user last tapped (also works when the tap opened the app)
  const lastResponse = Notifications.useLastNotificationResponse();

  useEffect(() => {
    if (lastResponse?.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) {
      return;
    }
    const reminderId = lastResponse.notification.request.content.data?.reminderId;
    if (typeof reminderId === 'number') {
      router.push({ pathname: '/edit-reminder/[id]', params: { id: reminderId } });
    }
    // Clear it so the same tap doesn't open the screen again later
    Notifications.clearLastNotificationResponseAsync();
  }, [lastResponse, router]);

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <ChildrenProvider>
        <RemindersProvider>
          <AnimatedSplashOverlay />
          <Stack screenOptions={{ headerShown: true }}>
            <Stack.Screen name="(tabs)" options={{ headerTitle: '' }} />
            <Stack.Screen name="add-child" />
            <Stack.Screen name="edit-child/[id]" options={{ title: 'Edit child' }} />
            <Stack.Screen name="add-reminder" />
            <Stack.Screen name="edit-reminder/[id]" options={{ title: 'Edit reminder' }} />
            <Stack.Screen name="notifications" options={{ title: 'Notifications' }} />
          </Stack>
        </RemindersProvider>
      </ChildrenProvider>
    </ThemeProvider>
  );
}
