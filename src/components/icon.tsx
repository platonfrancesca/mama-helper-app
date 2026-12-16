import { useTheme } from '@/hooks/use-theme';
import { SymbolView } from 'expo-symbols';
import type { StyleProp, ViewStyle } from 'react-native';

/**
 * Our own icon names, mapped to SF Symbols on iOS and Material Symbols on
 * Android and web (expo-symbols draws the right one for each platform).
 * Screens use <Icon name="bell" /> and never deal with platform names.
 */
const ICONS = {
  bell: { ios: 'bell', android: 'notifications', web: 'notifications' },
  child: { ios: 'figure.child', android: 'child_care', web: 'child_care' },
  clock: { ios: 'clock', android: 'schedule', web: 'schedule' },
  offline: { ios: 'wifi.slash', android: 'wifi_off', web: 'wifi_off' },
  add: { ios: 'plus', android: 'add', web: 'add' },
  check: { ios: 'circle', android: 'radio_button_unchecked', web: 'radio_button_unchecked' },
  themeSystem: { ios: 'circle.lefthalf.filled', android: 'contrast', web: 'contrast' },
  themeLight: { ios: 'sun.max', android: 'light_mode', web: 'light_mode' },
  themeDark: { ios: 'moon', android: 'dark_mode', web: 'dark_mode' },
  checkDone: { ios: 'checkmark.circle.fill', android: 'check_circle', web: 'check_circle' },
  delete: { ios: 'trash', android: 'delete', web: 'delete' },
} as const;

export type IconName = keyof typeof ICONS;

type Props = {
  name: IconName;
  size?: number;
  color?: string;
  style?: StyleProp<ViewStyle>;
};

export function Icon({ name, size = 24, color, style }: Props) {
  const { colors } = useTheme();
  return (
    <SymbolView
      name={ICONS[name]}
      size={size}
      tintColor={color ?? colors.primary}
      style={[{ width: size, height: size }, style]}
    />
  );
}
