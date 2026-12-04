/**
 * Shared colors for the whole app ("Sage & cream, refined" palette, issue #9).
 * Names describe the role of a color (what it is for), not how it looks,
 * so a future palette change only touches this file.
 * Contrast ratios are against the background each color is used on.
 */
export const colors = {
  // Greens
  primary: '#2F4D36', // headings, main text (9.3:1 on background)
  secondary: '#3E6347', // buttons, selected borders, spinner, picker accent (6.8:1 with white)
  primaryTint: '#DDE8DA', // light green backgrounds (selected chips, badges)
  onTint: '#2F4D36', // text on primaryTint

  // Neutrals
  background: '#F6F3EC', // warm cream page background
  surface: '#FFFFFF', // cards and inputs
  onPrimary: '#FFFFFF', // text on colored buttons
  muted: '#635E55', // subtitles, secondary text, placeholders (6.4:1 on white)

  // Status
  danger: '#B3261E', // validation and connection errors
  accent: '#B4462A', // unread badge, attention
} as const;
