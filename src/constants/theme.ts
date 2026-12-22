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
  cardBorder: '#FFFFFF', // same as surface: no visible border in light mode (cards already stand out on cream)
  onPrimary: '#FFFFFF', // text on colored buttons
  muted: '#635E55', // subtitles, secondary text, placeholders (6.4:1 on white)

  // Status
  danger: '#B3261E', // validation and connection errors
  accent: '#9A5B00', // unread badge, attention: amber so "new" doesn't read as an error (5.4:1 with white)
  success: '#2B7A4B', // done ticks: a fresher green than the buttons (5.3:1 on white)
  warning: '#B54708', // overdue / needs attention soon: orange, kept apart from the amber accent (5.4:1 on white)
} as const;

/** Same names, night values ("Softer night": dark grey-green instead of near-black). Contrast checked like the light set. */
export const darkColors: ThemeColors = {
  primary: '#D2E8D2',
  secondary: '#ABD3B0',
  primaryTint: '#36493B',
  onTint: '#E0F0DE',

  background: '#1E2621',
  surface: '#2A352D',
  cardBorder: '#3F5044', // soft edge so cards stand out on the dark background
  onPrimary: '#10241A', // dark text on the light green button
  muted: '#C0BAAF',

  danger: '#FFA59B',
  accent: '#F0BC62', // amber, 9.4:1 with onPrimary text
  success: '#7FD49A', // 7.2:1 on surface
  warning: '#FFAD6B', // 7.0:1 on surface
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

/**
 * One soft color per child, so a parent can tell at a glance who something is for.
 * tint: avatar / selected background; onTint: text on tint; dot: small marker on cards.
 * Contrast: onTint on tint is 7:1 or more; dot is 4:1 or more against surface.
 * Light and dark lists must stay in the same order (same index = same child).
 */
export type ChildColor = { tint: string; onTint: string; dot: string };

export const lightChildColors: readonly ChildColor[] = [
  { tint: '#DDE8DA', onTint: '#2F4D36', dot: '#4F7A58' }, // sage
  { tint: '#DCE7F2', onTint: '#244766', dot: '#4A78A3' }, // sky
  { tint: '#E7E0F0', onTint: '#4A3866', dot: '#7A63A3' }, // lavender
  { tint: '#F6E1D6', onTint: '#6B3520', dot: '#B9653F' }, // peach
  { tint: '#F3DDE3', onTint: '#6B2A3D', dot: '#B05873' }, // rose
  { tint: '#F1E6C8', onTint: '#5C4500', dot: '#9A7A1C' }, // mustard
];

export const darkChildColors: readonly ChildColor[] = [
  { tint: '#36493B', onTint: '#E0F0DE', dot: '#8FC29A' }, // sage
  { tint: '#2F4357', onTint: '#DDEBF8', dot: '#8DB8E0' }, // sky
  { tint: '#43395A', onTint: '#ECE4F8', dot: '#B7A3DD' }, // lavender
  { tint: '#56392C', onTint: '#FBE6DA', dot: '#E9A17E' }, // peach
  { tint: '#553340', onTint: '#F9E0E7', dot: '#E59AB0' }, // rose
  { tint: '#4F4528', onTint: '#F6EBCB', dot: '#D9BC62' }, // mustard
];
