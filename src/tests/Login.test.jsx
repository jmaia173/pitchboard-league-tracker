import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';
import Login from '../pages/Login';

function renderLogin(auth = {}, entry = { pathname: '/login' }) {
  const value = {
    isAuthenticated: false,
    sessionExpired: false,
    login: vi.fn().mockResolvedValue({}),
    ...auth,
  };
  render(
    <AuthContext.Provider value={value}>
      <MemoryRouter initialEntries={[entry]}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<p>Dashboard page</p>} />
          <Route path="/" element={<p>Home page</p>} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>
  );
  return value;
}

const submit = () => userEvent.click(screen.getByRole('button', { name: 'Log in' }));

describe('Login page', () => {
  it('shows validation errors and does not call login', async () => {
    const auth = renderLogin();
    await submit();
    expect(screen.getByText('Email is required')).toBeInTheDocument();
    expect(screen.getByText('Password is required')).toBeInTheDocument();
    expect(auth.login).not.toHaveBeenCalled();
  });

  it('rejects a malformed email', async () => {
    const auth = renderLogin();
    await userEvent.type(screen.getByLabelText('Email'), 'nope');
    await userEvent.type(screen.getByLabelText('Password'), 'pw');
    await submit();
    expect(screen.getByText('Enter a valid email address')).toBeInTheDocument();
    expect(auth.login).not.toHaveBeenCalled();
  });

  it('calls login with the trimmed email and password', async () => {
    const auth = renderLogin();
    await userEvent.type(screen.getByLabelText('Email'), '  a@b.com ');
    await userEvent.type(screen.getByLabelText('Password'), 'secret123');
    await submit();
    expect(auth.login).toHaveBeenCalledWith('a@b.com', 'secret123');
  });

  it('shows the API error and re-enables the button', async () => {
    const auth = renderLogin({
      login: vi.fn().mockRejectedValue(new Error('Invalid email or password')),
    });
    await userEvent.type(screen.getByLabelText('Email'), 'a@b.com');
    await userEvent.type(screen.getByLabelText('Password'), 'wrong');
    await submit();
    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password');
    expect(auth.login).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Log in' })).toBeEnabled();
  });

  it('shows the session-expired notice', () => {
    renderLogin({ sessionExpired: true });
    expect(screen.getByRole('alert')).toHaveTextContent('Your session expired');
  });

  it('shows the account-created notice after registering', () => {
    renderLogin({}, { pathname: '/login', state: { registered: true } });
    expect(screen.getByRole('status')).toHaveTextContent('Account created');
  });

  it('redirects a logged-in user back to the page they wanted', () => {
    renderLogin(
      { isAuthenticated: true },
      { pathname: '/login', state: { from: { pathname: '/dashboard' } } }
    );
    expect(screen.getByText('Dashboard page')).toBeInTheDocument();
  });

  it('redirects a logged-in user to home by default', () => {
    renderLogin({ isAuthenticated: true });
    expect(screen.getByText('Home page')).toBeInTheDocument();
  });
});
