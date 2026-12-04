import { apiFetch } from '@/services/api-fetch';
import { ApiError } from '@/services/api-error';
import { deleteNotification } from '@/services/notification-api';

// Replace the real network call with a mock we control
jest.mock('@/services/api-fetch');
const mockedApiFetch = jest.mocked(apiFetch);

const fakeResponse = (status: number, body: unknown = {}) =>
  ({ ok: status >= 200 && status < 300, status, json: async () => body }) as unknown as Response;

describe('deleteNotification', () => {
  afterEach(() => {
    mockedApiFetch.mockReset();
  });

  it('sends DELETE to the notification’s URL', async () => {
    mockedApiFetch.mockResolvedValue(fakeResponse(204));

    await deleteNotification(7);

    expect(mockedApiFetch).toHaveBeenCalledWith(
      expect.stringMatching(/\/api\/notifications\/7$/),
      { method: 'DELETE' }
    );
  });

  it('throws an ApiError when the server refuses', async () => {
    mockedApiFetch.mockResolvedValue(
      fakeResponse(404, { status: 404, detail: 'Notification not found' })
    );

    const error = await deleteNotification(7).catch((e) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error.message).toBe('Notification not found');
  });
});
