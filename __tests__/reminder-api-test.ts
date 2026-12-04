import { apiFetch } from '@/services/api-fetch';
import { ApiError } from '@/services/api-error';
import { markReminderDone, unmarkReminderDone } from '@/services/reminder-api';

// Replace the real network call with a mock we control
jest.mock('@/services/api-fetch');
const mockedApiFetch = jest.mocked(apiFetch);

const fakeResponse = (status: number, body: unknown = {}) =>
  ({ ok: status >= 200 && status < 300, status, json: async () => body }) as unknown as Response;

const completionUrl = /\/api\/reminders\/7\/completions\/2026-12-04$/;

describe('markReminderDone / unmarkReminderDone', () => {
  afterEach(() => {
    mockedApiFetch.mockReset();
  });

  it('sends PUT to the completion URL to mark done', async () => {
    mockedApiFetch.mockResolvedValue(fakeResponse(204));

    await markReminderDone(7, '2026-12-04');

    expect(mockedApiFetch).toHaveBeenCalledWith(expect.stringMatching(completionUrl), { method: 'PUT' });
  });

  it('sends DELETE to the same URL to undo', async () => {
    mockedApiFetch.mockResolvedValue(fakeResponse(204));

    await unmarkReminderDone(7, '2026-12-04');

    expect(mockedApiFetch).toHaveBeenCalledWith(expect.stringMatching(completionUrl), { method: 'DELETE' });
  });

  it('throws an ApiError with the server’s detail when refused', async () => {
    mockedApiFetch.mockResolvedValue(
      fakeResponse(400, { status: 400, detail: 'Reminder does not occur on that day' })
    );

    const error = await markReminderDone(7, '2026-12-04').catch((e) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error.message).toBe('Reminder does not occur on that day');
  });
});
