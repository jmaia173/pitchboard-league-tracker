import { describe, it, expect, vi, afterEach } from 'vitest';
import { decodeToken, getTokenExpiry, isTokenExpired } from '../utils/token';

// Builds an unsigned JWT-shaped string; the UI only reads the payload.
function makeToken(payload) {
  const encode = (obj) =>
    btoa(JSON.stringify(obj)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode(payload)}.signature`;
}

afterEach(() => vi.useRealTimers());

describe('token utils', () => {
  it('decodes a valid payload', () => {
    expect(decodeToken(makeToken({ id: 1, role: 'admin' }))).toMatchObject({
      id: 1,
      role: 'admin',
    });
  });

  it('returns null for garbage tokens', () => {
    expect(decodeToken('not-a-token')).toBeNull();
    expect(decodeToken('a.%%%.c')).toBeNull();
    expect(decodeToken(undefined)).toBeNull();
  });

  it('reads expiry in milliseconds', () => {
    expect(getTokenExpiry(makeToken({ exp: 1000 }))).toBe(1_000_000);
  });

  it('returns null expiry when exp is missing or not a number', () => {
    expect(getTokenExpiry(makeToken({ id: 1 }))).toBeNull();
    expect(getTokenExpiry(makeToken({ exp: 'soon' }))).toBeNull();
  });

  it('detects expired, valid and unreadable tokens', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-01T00:00:00Z'));
    const now = Date.now() / 1000;
    expect(isTokenExpired(makeToken({ exp: now - 10 }))).toBe(true);
    expect(isTokenExpired(makeToken({ exp: now + 3600 }))).toBe(false);
    expect(isTokenExpired('garbage')).toBe(true);
  });
});
