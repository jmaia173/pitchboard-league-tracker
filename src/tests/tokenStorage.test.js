import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { clearSession, loadSession, saveSession } from '../services/tokenStorage';

const user = { id: 1, name: 'Ana', role: 'fan' };

beforeEach(() => sessionStorage.clear());
afterEach(() => vi.restoreAllMocks());

describe('tokenStorage', () => {
  it('saves and loads a session', () => {
    saveSession('abc', user);
    expect(loadSession()).toEqual({ token: 'abc', user });
  });

  it('returns null when nothing is stored', () => {
    expect(loadSession()).toBeNull();
  });

  it('returns null when only the token is stored', () => {
    sessionStorage.setItem('pitchboard-token', 'abc');
    expect(loadSession()).toBeNull();
  });

  it('returns null for corrupted user JSON', () => {
    sessionStorage.setItem('pitchboard-token', 'abc');
    sessionStorage.setItem('pitchboard-user', '{broken');
    expect(loadSession()).toBeNull();
  });

  it('clears the session', () => {
    saveSession('abc', user);
    clearSession();
    expect(loadSession()).toBeNull();
    expect(sessionStorage.getItem('pitchboard-token')).toBeNull();
  });

  it('does not throw when storage is unavailable', () => {
    const boom = () => {
      throw new Error('denied');
    };
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(boom);
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(boom);
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(boom);
    expect(() => saveSession('abc', user)).not.toThrow();
    expect(loadSession()).toBeNull();
    expect(() => clearSession()).not.toThrow();
  });
});
