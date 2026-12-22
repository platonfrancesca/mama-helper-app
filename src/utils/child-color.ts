import { darkChildColors, lightChildColors, type ChildColor } from '@/constants/theme';

/**
 * The color for a child, picked from the palette by id: the same child always
 * gets the same color, and consecutive ids get different ones.
 * After the last color the palette starts again (child 7 matches child 1).
 */
export function childColor(childId: number, isDark: boolean): ChildColor {
  const palette = isDark ? darkChildColors : lightChildColors;
  // ids start at 1; % can be negative for negative numbers, so normalise it
  const index = (((childId - 1) % palette.length) + palette.length) % palette.length;
  return palette[index];
}
