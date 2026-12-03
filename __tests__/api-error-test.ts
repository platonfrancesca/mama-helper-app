import { ApiError, throwIfNotOk } from '@/services/api-error';

// throwIfNotOk only uses ok, status and json(), so a small fake is enough
const fakeResponse = (status: number, body: () => Promise<unknown>) =>
  ({ ok: status >= 200 && status < 300, status, json: body }) as unknown as Response;

describe('throwIfNotOk', () => {
  it('does nothing for an OK response', async () => {
    await expect(throwIfNotOk(fakeResponse(200, async () => ({})), 'Failed')).resolves.toBeUndefined();
  });

  it('throws an ApiError with detail, status and field errors from a ProblemDetail body', async () => {
    const response = fakeResponse(400, async () => ({
      title: 'Bad Request',
      status: 400,
      detail: 'Validation failed',
      errors: { name: 'Name is required' },
    }));

    const error = await throwIfNotOk(response, 'Failed').catch((e) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error.message).toBe('Validation failed');
    expect(error.status).toBe(400);
    expect(error.fieldErrors).toEqual({ name: 'Name is required' });
  });

  it('uses the fallback message when the body is not JSON', async () => {
    const response = fakeResponse(500, async () => {
      throw new SyntaxError('Unexpected token');
    });

    const error = await throwIfNotOk(response, 'Failed to fetch').catch((e) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error.message).toBe('Failed to fetch');
    expect(error.status).toBe(500);
    expect(error.fieldErrors).toEqual({});
  });
});
