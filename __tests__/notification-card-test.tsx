import { NotificationCard } from '@/components/notification-card';
import type { Notification } from '@/services/notification-api';
import { fireEvent, render, screen } from '@testing-library/react-native';

// The real swipe needs native Reanimated, which Jest doesn't have. Swap it for a
// plain View that shows the card and the hidden Delete action side by side:
// we test our wiring here; the swipe animation is the library's job.
jest.mock('react-native-gesture-handler/ReanimatedSwipeable', () => {
  const { View } = require('react-native');
  return ({ children, renderRightActions }: any) => (
    <View>
      {children}
      {renderRightActions?.()}
    </View>
  );
});

const notification = {
  id: 1,
  reminderTitle: 'Vitamin D',
  message: 'Time for vitamin D',
  createdAt: '2026-12-03T08:00:00',
  read: false,
} as Notification;

describe('NotificationCard', () => {
  it('calls onDelete when the Delete button behind the card is pressed', async () => {
    const onDelete = jest.fn();
    await render(<NotificationCard notification={notification} onPress={jest.fn()} onDelete={onDelete} />);

    await fireEvent.press(screen.getByLabelText('Delete Vitamin D'));

    expect(onDelete).toHaveBeenCalledTimes(1);
  });

  it('marks as read on a tap without deleting', async () => {
    const onPress = jest.fn();
    const onDelete = jest.fn();
    await render(<NotificationCard notification={notification} onPress={onPress} onDelete={onDelete} />);

    await fireEvent.press(screen.getByText('Vitamin D'));

    expect(onPress).toHaveBeenCalledTimes(1);
    expect(onDelete).not.toHaveBeenCalled();
  });
});
