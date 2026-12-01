import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  getTeams,
  loginUser,
  registerUser,
  logoutUser,
  submitReport,
  getReports,
  approveReport,
  rejectReport,
} from '../services/api';

function mockResponse(status, body, { badJson = false } = {}) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: badJson
      ? () => Promise.reject(new SyntaxError('Unexpected token'))
      : () => Promise.resolve(body),
  };
}

let fetchMock;

beforeEach(() => {
  fetchMock = vi.fn();
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => vi.unstubAllGlobals());

function lastCall() {
  const [url, options] = fetchMock.mock.calls.at(-1);
  return { url, options };
}

describe('api success responses', () => {
  it('returns parsed JSON for a GET', async () => {
    fetchMock.mockResolvedValue(mockResponse(200, [{ id: 1 }]));
    await expect(getTeams()).resolves.toEqual([{ id: 1 }]);
    const { url, options } = lastCall();
    expect(url).toMatch(/\/teams$/);
    expect(options.method).toBe('GET');
  });

  it('sends login credentials as JSON', async () => {
    fetchMock.mockResolvedValue(mockResponse(200, { token: 't' }));
    await loginUser('a@b.com', 'pw');
    const { url, options } = lastCall();
    expect(url).toMatch(/\/auth\/login$/);
    expect(options.method).toBe('POST');
    expect(options.headers['Content-Type']).toBe('application/json');
    expect(JSON.parse(options.body)).toEqual({ email: 'a@b.com', password: 'pw' });
  });
});

describe('api request headers', () => {
  it('adds the CSRF header to every write', async () => {
    fetchMock.mockResolvedValue(mockResponse(200, {}));
    await registerUser({ name: 'A' });
    expect(lastCall().options.headers['X-Requested-With']).toBe('pitchboard');
    await submitReport('t', { gameId: 1 });
    expect(lastCall().options.headers['X-Requested-With']).toBe('pitchboard');
    await approveReport('t', 5);
    expect(lastCall().options.headers['X-Requested-With']).toBe('pitchboard');
    await rejectReport('t', 5);
    expect(lastCall().options.headers['X-Requested-With']).toBe('pitchboard');
    await logoutUser('t');
    expect(lastCall().options.headers['X-Requested-With']).toBe('pitchboard');
  });

  it('does not add the CSRF header to reads', async () => {
    fetchMock.mockResolvedValue(mockResponse(200, []));
    await getTeams();
    expect(lastCall().options.headers['X-Requested-With']).toBeUndefined();
  });

  it('sends the bearer token when provided', async () => {
    fetchMock.mockResolvedValue(mockResponse(200, []));
    await getReports('abc');
    expect(lastCall().options.headers.Authorization).toBe('Bearer abc');
  });

  it('omits Authorization and body when not needed', async () => {
    fetchMock.mockResolvedValue(mockResponse(200, []));
    await getTeams();
    const { options } = lastCall();
    expect(options.headers.Authorization).toBeUndefined();
    expect(options.body).toBeUndefined();
  });

  it('uses the right method and path for review actions', async () => {
    fetchMock.mockResolvedValue(mockResponse(200, {}));
    await approveReport('t', 7);
    expect(lastCall().url).toMatch(/\/reports\/7\/approve$/);
    expect(lastCall().options.method).toBe('PUT');
    await rejectReport('t', 7);
    expect(lastCall().url).toMatch(/\/reports\/7\/reject$/);
    expect(lastCall().options.method).toBe('PUT');
  });
});

describe('api error handling', () => {
  it('prefers data.details over data.error on 400', async () => {
    fetchMock.mockResolvedValue(
      mockResponse(400, { error: 'Validation error', details: 'Scores must be integers' })
    );
    await expect(submitReport('t', {})).rejects.toThrow('Scores must be integers');
  });

  it('falls back to data.error on 401', async () => {
    fetchMock.mockResolvedValue(mockResponse(401, { error: 'Invalid email or password' }));
    await expect(loginUser('a@b.com', 'bad')).rejects.toThrow('Invalid email or password');
  });

  it('surfaces 403 and 409 messages', async () => {
    fetchMock.mockResolvedValue(mockResponse(403, { error: 'Missing or invalid CSRF header' }));
    await expect(approveReport('t', 1)).rejects.toThrow('Missing or invalid CSRF header');
    fetchMock.mockResolvedValue(mockResponse(409, { error: 'Report already reviewed' }));
    await expect(approveReport('t', 1)).rejects.toThrow('Report already reviewed');
  });

  it('uses a generic message when the error body is not JSON', async () => {
    fetchMock.mockResolvedValue(mockResponse(500, null, { badJson: true }));
    await expect(getTeams()).rejects.toThrow('Request failed (500)');
  });

  it('uses a generic message when the error body has no message', async () => {
    fetchMock.mockResolvedValue(mockResponse(502, {}));
    await expect(getTeams()).rejects.toThrow('Request failed (502)');
  });

  it('propagates network failures', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));
    await expect(getTeams()).rejects.toThrow('Failed to fetch');
  });

  it('rejects when a successful response has malformed JSON', async () => {
    fetchMock.mockResolvedValue(mockResponse(200, null, { badJson: true }));
    await expect(getTeams()).rejects.toThrow(SyntaxError);
  });
});
