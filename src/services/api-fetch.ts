// fetch has no timeout of its own: on a phone that can't reach the server
// it can hang for about a minute. 10 seconds is plenty for our small API.
export const REQUEST_TIMEOUT_MS = 10_000;

export const TIMEOUT_MESSAGE =
  'The server took too long to answer. Check your connection and try again.';

// Same as fetch, but gives up after REQUEST_TIMEOUT_MS
export const apiFetch = async (url: string, init?: RequestInit): Promise<Response> => {
  // abort() cancels the request; fetch then rejects
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } catch (error) {
    // Our timer aborted it: replace the technical AbortError with a clear message
    if (controller.signal.aborted) {
      throw new Error(TIMEOUT_MESSAGE);
    }
    throw error;
  } finally {
    // Runs on success and failure, so the timer never fires after we're done
    clearTimeout(timer);
  }
};
