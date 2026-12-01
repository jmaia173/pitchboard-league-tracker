import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthProvider } from '../contexts/AuthProvider';
import { useAuth } from '../contexts/useAuth';
import * as api from '../services/api';
import { saveSession } from '../services/tokenStorage';
import { makeToken, secondsFromNow } from './helpers';

vi.mock('../services/api');

const user = { id: 1, name: 'Ana', role: 'fan' };

function Probe() {
  const { user: current, isAuthenticated, sessionExpired, login, logout } = useAuth();
  return (
    <div>
      <p data-testid="status">{isAuthenticated ? `in:${current.name}` : 'out'}</p>
      <p data-testid="expired">{String(sessionExpired)}</p>
      <button onClick={() => login('a@b.com', 'pw').catch(() => {})}>login</button>
      <button onClick={logout}>logout</button>
    </div>
  );
}

function renderProvider() {
  return render(
    <AuthProvider>
      <Probe />
    </AuthProvider>
  );
}

beforeEach(() => {
  sessionStorage.clear();
  vi.clearAllMocks();
});

afterEach(() => vi.useRealTimers());

describe('AuthProvider: restore', () => {
  it('starts logged out with nothing stored', () => {
    renderProvider();
    expect(screen.getByTestId('status')).toHaveTextContent('out');
  });

  it('restores a valid saved session', () => {
    saveSession(makeToken({ exp: secondsFromNow(3600) }), user);
    renderProvider();
    expect(screen.getByTestId('status')).toHaveTextContent('in:Ana');
  });

  it('discards an expired saved session', () => {
    saveSession(makeToken({ exp: secondsFromNow(-60) }), user);
    renderProvider();
    expect(screen.getByTestId('status')).toHaveTextContent('out');
    expect(sessionStorage.getItem('pitchboard-token')).toBeNull();
  });

  it('discards a saved token it cannot read', () => {
    saveSession('garbage', user);
    renderProvider();
    expect(screen.getByTestId('status')).toHaveTextContent('out');
  });
});

describe('AuthProvider: login and logout', () => {
  it('logs in, updates state and stores the session', async () => {
    const token = makeToken({ exp: secondsFromNow(3600) });
    api.loginUser.mockResolvedValue({ token, user });
    renderProvider();

    await userEvent.click(screen.getByText('login'));

    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('in:Ana'));
    expect(api.loginUser).toHaveBeenCalledWith('a@b.com', 'pw');
    expect(sessionStorage.getItem('pitchboard-token')).toBe(token);
  });

  it('stays logged out when login fails', async () => {
    api.loginUser.mockRejectedValue(new Error('Invalid email or password'));
    renderProvider();

    await userEvent.click(screen.getByText('login'));

    await waitFor(() => expect(api.loginUser).toHaveBeenCalled());
    expect(screen.getByTestId('status')).toHaveTextContent('out');
    expect(sessionStorage.getItem('pitchboard-token')).toBeNull();
  });

  it('logs out, clears storage and tells the server', async () => {
    const token = makeToken({ exp: secondsFromNow(3600) });
    saveSession(token, user);
    api.logoutUser.mockResolvedValue({});
    renderProvider();

    await userEvent.click(screen.getByText('logout'));

    expect(screen.getByTestId('status')).toHaveTextContent('out');
    expect(sessionStorage.getItem('pitchboard-token')).toBeNull();
    expect(api.logoutUser).toHaveBeenCalledWith(token);
  });

  it('still logs out locally when the server call fails', async () => {
    saveSession(makeToken({ exp: secondsFromNow(3600) }), user);
    api.logoutUser.mockRejectedValue(new Error('Network down'));
    renderProvider();

    await userEvent.click(screen.getByText('logout'));

    expect(screen.getByTestId('status')).toHaveTextContent('out');
    expect(sessionStorage.getItem('pitchboard-token')).toBeNull();
  });
});

describe('AuthProvider: expiry', () => {
  it('auto-logs out when the token expires', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-01T00:00:00Z'));
    saveSession(makeToken({ exp: secondsFromNow(3600) }), user);
    renderProvider();
    expect(screen.getByTestId('status')).toHaveTextContent('in:Ana');

    act(() => {
      vi.advanceTimersByTime(3600 * 1000 + 1000);
    });

    expect(screen.getByTestId('status')).toHaveTextContent('out');
    expect(screen.getByTestId('expired')).toHaveTextContent('true');
    expect(sessionStorage.getItem('pitchboard-token')).toBeNull();
  });

  it('re-checks expiry when the tab becomes visible again', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-01T00:00:00Z'));
    saveSession(makeToken({ exp: secondsFromNow(3600) }), user);
    renderProvider();

    // Simulate a laptop sleeping: the clock jumps but the timer never fires.
    vi.setSystemTime(new Date('2026-12-01T02:00:00Z'));
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });

    expect(screen.getByTestId('status')).toHaveTextContent('out');
    expect(screen.getByTestId('expired')).toHaveTextContent('true');
  });

  it('keeps a still-valid session when the tab becomes visible', () => {
    saveSession(makeToken({ exp: secondsFromNow(3600) }), user);
    renderProvider();

    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });

    expect(screen.getByTestId('status')).toHaveTextContent('in:Ana');
  });
});
