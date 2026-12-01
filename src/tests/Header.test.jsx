import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';
import Header from '../components/Header';

function renderHeader(auth) {
  return render(
    <AuthContext.Provider value={auth}>
      <MemoryRouter>
        <Header />
      </MemoryRouter>
    </AuthContext.Provider>
  );
}

describe('Header', () => {
  it('shows Log in and Register when logged out', () => {
    renderHeader({ isAuthenticated: false, user: null, logout: vi.fn() });
    expect(screen.getByRole('link', { name: 'Log in' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Register' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Dashboard' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Log out' })).not.toBeInTheDocument();
  });

  it('shows the name, Dashboard and Log out when logged in', () => {
    renderHeader({
      isAuthenticated: true,
      user: { name: 'Carlos Silva', role: 'admin' },
      logout: vi.fn(),
    });
    expect(screen.getByText('Carlos Silva')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Dashboard' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Log in' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Register' })).not.toBeInTheDocument();
  });

  it('calls logout when Log out is clicked', async () => {
    const logout = vi.fn();
    renderHeader({ isAuthenticated: true, user: { name: 'Ana', role: 'fan' }, logout });
    await userEvent.click(screen.getByRole('button', { name: 'Log out' }));
    expect(logout).toHaveBeenCalledTimes(1);
  });
});
