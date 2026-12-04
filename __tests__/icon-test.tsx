import { render, screen } from '@testing-library/react-native';
import { Icon } from '@/components/icon';

// expo-symbols is a native view; in Jest we replace it with a plain View
// that keeps the props, so we can check what Icon passes to it.
jest.mock('expo-symbols', () => {
  const { View } = require('react-native');
  return { SymbolView: (props: object) => <View testID="symbol" {...props} /> };
});

describe('Icon', () => {
  it('maps our name to the iOS and Android symbol names', async () => {
    await render(<Icon name="bell" />);
    expect(screen.getByTestId('symbol').props.name).toEqual({
      ios: 'bell',
      android: 'notifications',
      web: 'notifications',
    });
  });

  it('uses the size and color it is given', async () => {
    await render(<Icon name="clock" size={30} color="#123456" />);
    const symbol = screen.getByTestId('symbol');
    expect(symbol.props.size).toBe(30);
    expect(symbol.props.tintColor).toBe('#123456');
  });
});
