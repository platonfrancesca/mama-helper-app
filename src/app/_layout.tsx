import { ChildrenProvider } from '@/contexts/children-context';
import { RemindersProvider } from '@/contexts/reminders-context';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();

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
