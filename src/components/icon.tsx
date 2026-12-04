import { colors } from '@/constants/theme';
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
} as const;

export type IconName = keyof typeof ICONS;

type Props = {
  name: IconName;
  size?: number;
  color?: string;
  style?: StyleProp<ViewStyle>;
};

export function Icon({ name, size = 24, color = colors.primary, style }: Props) {
  return (
    <SymbolView
      name={ICONS[name]}
      size={size}
      tintColor={color}
      style={[{ width: size, height: size }, style]}
    />
  );
}
