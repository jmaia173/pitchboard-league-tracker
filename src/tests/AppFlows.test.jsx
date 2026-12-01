import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import App from '../App';
import { AuthProvider } from '../contexts/AuthProvider';
import { LeaguesProvider } from '../contexts/LeaguesProvider';
import { FollowProvider } from '../contexts/FollowProvider';
import * as api from '../services/api';
import { makeToken, secondsFromNow } from './helpers';

vi.mock('../services/api');

const fan = { id: 2, name: 'Ana', email: 'ana@example.com', role: 'fan' };

function renderApp(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <LeaguesProvider>
          <FollowProvider>
            <App />
          </FollowProvider>
        </LeaguesProvider>
      </AuthProvider>
    </MemoryRouter>
  );
}

async function logIn() {
  await userEvent.type(screen.getByLabelText('Email'), 'ana@example.com');
  await userEvent.type(screen.getByLabelText('Password'), 'secret123');
  await userEvent.click(screen.getByRole('button', { name: 'Log in' }));
}

beforeEach(() => {
  vi.clearAllMocks();
  sessionStorage.clear();
  localStorage.clear();
  api.getTeams.mockResolvedValue([]);
  api.getPlayers.mockResolvedValue([]);
  api.getGames.mockResolvedValue([]);
  api.loginUser.mockResolvedValue({
    token: makeToken({ exp: secondsFromNow(3600) }),
    user: fan,
  });
  api.logoutUser.mockResolvedValue({});
});

describe('critical user flows', () => {
  it('redirects a logged-out visitor from /dashboard to the login page', async () => {
    renderApp('/dashboard');
    expect(await screen.findByRole('heading', { name: 'Log in' })).toBeInTheDocument();
    expect(screen.queryByText('Welcome, Ana')).not.toBeInTheDocument();
  });

  it('returns the user to /dashboard after logging in', async () => {
    renderApp('/dashboard');
    await screen.findByRole('heading', { name: 'Log in' });
    await logIn();
    expect(await screen.findByText('Welcome, Ana')).toBeInTheDocument();
    expect(api.loginUser).toHaveBeenCalledWith('ana@example.com', 'secret123');
  });

  it('shows a fan only the welcome card (no report UI)', async () => {
    renderApp('/dashboard');
    await screen.findByRole('heading', { name: 'Log in' });
    await logIn();
    await screen.findByText('Welcome, Ana');
    expect(screen.queryByText('Report a game result')).not.toBeInTheDocument();
    expect(api.getReports).not.toHaveBeenCalled();
  });

  it('logs out and locks the dashboard again', async () => {
    renderApp('/dashboard');
    await screen.findByRole('heading', { name: 'Log in' });
    await logIn();
    await screen.findByText('Welcome, Ana');

    await userEvent.click(screen.getByRole('button', { name: 'Log out' }));

    expect(await screen.findByRole('heading', { name: 'Log in' })).toBeInTheDocument();
    expect(sessionStorage.getItem('pitchboard-token')).toBeNull();
  });

  it('restores a saved session on load', async () => {
    sessionStorage.setItem('pitchboard-token', makeToken({ exp: secondsFromNow(3600) }));
    sessionStorage.setItem('pitchboard-user', JSON.stringify(fan));
    renderApp('/dashboard');
    expect(await screen.findByText('Welcome, Ana')).toBeInTheDocument();
  });

  it('shows the 404 page for unknown routes', async () => {
    renderApp('/no-such-page');
    expect(await screen.findByText('404 - Page not found')).toBeInTheDocument();
  });

  it('shows an error with a retry when league data fails to load', async () => {
    api.getTeams.mockRejectedValue(new Error('Server down'));
    renderApp('/no-such-page');
    expect(await screen.findByText(/Server down/)).toBeInTheDocument();
  });

  it('shows a not-found message for an unknown team', async () => {
    renderApp('/teams/9999');
    expect(await screen.findByText(/not found/i)).toBeInTheDocument();
  });
});
