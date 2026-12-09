import Storage from 'expo-sqlite/kv-store';
import { Appearance } from 'react-native';
import { applyAppearance, loadAppearance, saveAppearance } from '@/services/appearance-setting';

// Replace the on-phone storage with a mock we control
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: { getItemSync: jest.fn(), setItemSync: jest.fn() },
}));
const mockedStorage = jest.mocked(Storage);

describe('appearance setting', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(Appearance, 'setColorScheme').mockImplementation(() => {});
  });

  it('loads a saved choice', () => {
    mockedStorage.getItemSync.mockReturnValue('dark');
    expect(loadAppearance()).toBe('dark');
  });

  it('falls back to system when nothing or something unknown is saved', () => {
    mockedStorage.getItemSync.mockReturnValue(null);
    expect(loadAppearance()).toBe('system');
    mockedStorage.getItemSync.mockReturnValue('purple');
    expect(loadAppearance()).toBe('system');
  });

  it('falls back to system when storage fails', () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    mockedStorage.getItemSync.mockImplementation(() => {
      throw new Error('disk full');
    });
    expect(loadAppearance()).toBe('system');
  });

  it('maps system to unspecified so the phone decides', () => {
    applyAppearance('system');
    expect(Appearance.setColorScheme).toHaveBeenCalledWith('unspecified');
    applyAppearance('light');
    expect(Appearance.setColorScheme).toHaveBeenCalledWith('light');
  });

  it('applies and saves a new choice', () => {
    saveAppearance('dark');
    expect(Appearance.setColorScheme).toHaveBeenCalledWith('dark');
    expect(mockedStorage.setItemSync).toHaveBeenCalledWith('appearance', 'dark');
  });
});
