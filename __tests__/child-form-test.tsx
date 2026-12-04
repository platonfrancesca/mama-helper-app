import { ChildForm } from '@/components/child-form';
import { ApiError } from '@/services/api-error';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { toFormDate, toIsoDate } from '@/utils/dates';

// RNTL 14 follows React 19: render and fireEvent are async, so they need await
// The date picker is a native view; in Jest replace it with a plain View
jest.mock('@expo/ui/community/datetime-picker', () => {
  const { View } = require('react-native');
  return { DateTimePicker: () => <View /> };
});

describe('ChildForm', () => {
  it('shows the server field error under the matching input', async () => {
    // The backend rejects the name
    const onSubmit = jest.fn().mockRejectedValue(
      new ApiError('Validation failed', 400, { name: 'Name is too long' })
    );
    // The form logs the error; keep test output clean
    jest.spyOn(console, 'error').mockImplementation(() => {});

    await render(<ChildForm heading="Add child" subtitle="" submitLabel="Save" onSubmit={onSubmit} />);

    await fireEvent.changeText(screen.getByPlaceholderText('Enter name'), 'Anna');
    await fireEvent.press(screen.getByText('Save'));

    expect(await screen.findByText('Name is too long')).toBeOnTheScreen();
    expect(screen.getByText('Validation failed')).toBeOnTheScreen();
    // A new child starts with today as date of birth, in the API's DD.MM.YYYY format
    expect(onSubmit).toHaveBeenCalledWith({
      name: 'Anna',
      dateOfBirth: toFormDate(toIsoDate(new Date())),
    });
  });

  it('does not call the server when the name is empty', async () => {
    const onSubmit = jest.fn();

    await render(<ChildForm heading="Add child" subtitle="" submitLabel="Save" onSubmit={onSubmit} />);
    await fireEvent.press(screen.getByText('Save'));

    expect(screen.getByText("Please enter child's name.")).toBeOnTheScreen();
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
