import { darkColors, lightColors, type ThemeColors } from '@/constants/theme';
import { useColorScheme } from 'react-native';

/**
 * The colors for the phone's current appearance (light or dark).
 * Because it's a hook, the component re-renders when the user switches
 * appearance in iOS/Android settings, and gets the new colors.
 */
export function useTheme(): { colors: ThemeColors; isDark: boolean } {
  const isDark = useColorScheme() === 'dark';
  return { colors: isDark ? darkColors : lightColors, isDark };
}
