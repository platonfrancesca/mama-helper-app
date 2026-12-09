import Storage from 'expo-sqlite/kv-store';
import { Appearance } from 'react-native';

/**
 * The parent's light/dark choice, saved on the phone.
 * 'system' follows the phone's own setting (the default).
 */
export type AppearanceChoice = 'system' | 'light' | 'dark';

const KEY = 'appearance';

const isChoice = (value: unknown): value is AppearanceChoice =>
  value === 'system' || value === 'light' || value === 'dark';

// Synchronous on purpose: read before the first screen draws, so the app
// never flashes in the wrong colors at start.
export const loadAppearance = (): AppearanceChoice => {
  try {
    const saved = Storage.getItemSync(KEY);
    return isChoice(saved) ? saved : 'system';
  } catch (e) {
    console.error('Error loading appearance:', e);
    return 'system';
  }
};

// Tells React Native to act as if the phone were in that mode. useColorScheme()
// (and so useTheme()) follows it everywhere; 'unspecified' means "the phone decides".
export const applyAppearance = (choice: AppearanceChoice) => {
  Appearance.setColorScheme(choice === 'system' ? 'unspecified' : choice);
};

export const saveAppearance = (choice: AppearanceChoice) => {
  applyAppearance(choice);
  try {
    Storage.setItemSync(KEY, choice);
  } catch (e) {
    // The choice still works until the app restarts
    console.error('Error saving appearance:', e);
  }
};
