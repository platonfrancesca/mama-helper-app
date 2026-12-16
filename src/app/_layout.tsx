import { useTheme } from '@/hooks/use-theme';
import { ChildrenProvider } from '@/contexts/children-context';
import { RemindersProvider } from '@/contexts/reminders-context';
import { applyAppearance, loadAppearance } from '@/services/appearance-setting';
import { setUpNotificationHandler } from '@/services/local-notifications';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider, useRouter } from 'expo-router';
import * as Notifications from 'expo-notifications';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { AnimatedSplashOverlay } from '@/components/animated-icon';

SplashScreen.preventAutoHideAsync();
setUpNotificationHandler();
// The parent's light/dark choice, applied before the first screen draws
applyAppearance(loadAppearance());

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const { colors } = useTheme();
  // Form screens show their own big heading, so their bar only has a back arrow
  // and blends into the page. Home and Notifications keep the default bar.
  const formHeader = {
    title: '',
    headerStyle: { backgroundColor: colors.background },
    headerShadowVisible: false,
    headerTintColor: colors.primary,
    headerBackButtonDisplayMode: 'minimal' as const,
  };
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
    // Gesture Handler tracks fingers natively; this is where it hooks in (needed for swipes)
    <GestureHandlerRootView style={{ flex: 1 }}>
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <ChildrenProvider>
        <RemindersProvider>
          <AnimatedSplashOverlay />
          <Stack screenOptions={{ headerShown: true }}>
            <Stack.Screen name="(tabs)" options={{ headerTitle: '' }} />
            <Stack.Screen name="add-child" options={formHeader} />
            <Stack.Screen name="edit-child/[id]" options={formHeader} />
            <Stack.Screen name="add-reminder" options={formHeader} />
            <Stack.Screen name="edit-reminder/[id]" options={formHeader} />
            <Stack.Screen name="notifications" options={{ title: 'Notifications' }} />
          </Stack>
        </RemindersProvider>
      </ChildrenProvider>
    </ThemeProvider>
    </GestureHandlerRootView>
  );
}
