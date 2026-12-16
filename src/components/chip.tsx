import { useMemo } from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { fontSize, pressedOpacity, radius, spacing, type ThemeColors } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type ChipProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
  // Smaller padding and text, for rows of many chips (weekdays)
  compact?: boolean;
};

/** A choice you can select: filters, Repeat, weekdays. One look and behaviour for the whole app. */
export function Chip({ label, selected, onPress, compact = false }: ChipProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  return (
    <TouchableOpacity
      activeOpacity={pressedOpacity}
      onPress={onPress}
      style={[styles.chip, compact && styles.compact, selected && styles.selected]}
      // The border shows "selected" to the eye; this says it to VoiceOver
      accessibilityRole="button"
      accessibilityState={{ selected }}
    >
      <Text style={[styles.text, compact && styles.compactText]}>{label}</Text>
    </TouchableOpacity>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  chip: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    // Always 2pt, just invisible when not selected, so selecting a chip
    // changes only its colour and never its size (no jumping neighbours)
    borderWidth: 2,
    borderColor: 'transparent',
    paddingVertical: spacing.md - 2, // minus the border: same height as before
    paddingHorizontal: spacing.lg - 2,
  },
  compact: {
    paddingHorizontal: spacing.md - 2,
  },
  selected: {
    borderColor: colors.secondary,
    backgroundColor: colors.primaryTint,
  },
  text: {
    fontSize: fontSize.body,
    color: colors.primary,
  },
  compactText: {
    fontSize: fontSize.caption,
  },
});
