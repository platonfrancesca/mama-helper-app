/**
 * Shared colors for the whole app ("Sage & cream, refined" palette, issue #9).
 * Names describe the role of a color (what it is for), not how it looks,
 * so a future palette change only touches this file.
 * Contrast ratios are against the background each color is used on.
 */
export const lightColors = {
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
  accent: '#9A5B00', // unread badge, attention: amber so "new" doesn't read as an error (5.4:1 with white)
} as const;

/** Same names, night values ("Softer night": dark grey-green instead of near-black). Contrast checked like the light set. */
export const darkColors: ThemeColors = {
  primary: '#D2E8D2',
  secondary: '#ABD3B0',
  primaryTint: '#36493B',
  onTint: '#E0F0DE',

  background: '#1E2621',
  surface: '#2A352D',
  onPrimary: '#10241A', // dark text on the light green button
  muted: '#C0BAAF',

  danger: '#FFA59B',
  accent: '#F0BC62', // amber, 9.4:1 with onPrimary text
};

// Every color set must have exactly the same names (TypeScript checks it)
export type ThemeColors = { [K in keyof typeof lightColors]: string };

/**
 * Spacing scale for padding, margin and gap. Using a few fixed steps
 * (instead of any number) is what makes screens line up and feel calm.
 */
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 40,
} as const;

/** Corner radius scale. */
export const radius = {
  md: 14, // inputs, small buttons, chips
  lg: 20, // cards
} as const;

/** Text size scale: one name per role instead of a number in every StyleSheet. */
export const fontSize = {
  title: 28, // screen titles, home greeting
  heading: 21, // section titles
  cardTitle: 17,
  body: 16,
  caption: 14, // secondary text
  small: 13,
} as const;

/** How see-through anything tappable gets while a finger is on it: one value, so every button feels the same. */
export const pressedOpacity = 0.7;
