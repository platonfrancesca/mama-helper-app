import { apiFetch, REQUEST_TIMEOUT_MS, TIMEOUT_MESSAGE } from '@/services/api-fetch';

// A fake fetch that never answers on its own, like an unreachable server.
// Like the real fetch, it rejects when its signal is aborted.
const hangingFetch = jest.fn(
  (_url: string, init?: RequestInit) =>
    new Promise<Response>((_resolve, reject) => {
      init?.signal?.addEventListener('abort', () => {
        const error = new Error('Aborted');
        error.name = 'AbortError';
        reject(error);
      });
    })
);

describe('apiFetch', () => {
  beforeEach(() => {
    // Fake timers let the test jump ahead 10 s instantly
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('returns the response when the server answers in time', async () => {
    const response = { ok: true } as Response;
    jest.spyOn(globalThis, 'fetch').mockResolvedValue(response);

    await expect(apiFetch('http://test/api')).resolves.toBe(response);
  });

  it('passes method and body through to fetch, with an abort signal', async () => {
    const fetchSpy = jest.spyOn(globalThis, 'fetch').mockResolvedValue({ ok: true } as Response);

    await apiFetch('http://test/api', { method: 'POST', body: '{}' });

    expect(fetchSpy).toHaveBeenCalledWith(
      'http://test/api',
      expect.objectContaining({ method: 'POST', body: '{}', signal: expect.any(AbortSignal) })
    );
  });

  it('gives up with a clear message after the timeout', async () => {
    jest.spyOn(globalThis, 'fetch').mockImplementation(hangingFetch as typeof fetch);

    const request = apiFetch('http://test/api');
    // Attach the expectation before moving time, so the rejection is caught
    const assertion = expect(request).rejects.toThrow(TIMEOUT_MESSAGE);
    jest.advanceTimersByTime(REQUEST_TIMEOUT_MS);

    await assertion;
  });

  it('keeps other network errors as they are', async () => {
    jest.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Network request failed'));

    await expect(apiFetch('http://test/api')).rejects.toThrow('Network request failed');
  });

  it('clears its timer once the response arrives', async () => {
    jest.spyOn(globalThis, 'fetch').mockResolvedValue({ ok: true } as Response);

    await apiFetch('http://test/api');

    expect(jest.getTimerCount()).toBe(0);
  });
});
