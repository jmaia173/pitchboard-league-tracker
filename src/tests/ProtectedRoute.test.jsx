import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';
import ProtectedRoute from '../components/ProtectedRoute';

function LoginProbe() {
  const location = useLocation();
  return <p>Login page, from: {location.state?.from?.pathname}</p>;
}

function renderAt(path, auth, allowedRoles) {
  return render(
    <AuthContext.Provider value={auth}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/login" element={<LoginProbe />} />
          <Route element={<ProtectedRoute allowedRoles={allowedRoles} />}>
            <Route path="/dashboard" element={<p>Secret content</p>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>
  );
}

const loggedOut = { isAuthenticated: false, user: null };
const asRole = (role) => ({ isAuthenticated: true, user: { name: 'X', role } });

describe('ProtectedRoute', () => {
  it('redirects logged-out users to /login and remembers the page', () => {
    renderAt('/dashboard', loggedOut);
    expect(screen.getByText(/Login page/)).toHaveTextContent('from: /dashboard');
    expect(screen.queryByText('Secret content')).not.toBeInTheDocument();
  });

  it('renders the page for any logged-in user when no roles are required', () => {
    renderAt('/dashboard', asRole('fan'));
    expect(screen.getByText('Secret content')).toBeInTheDocument();
  });

  it('renders the page when the role is allowed', () => {
    renderAt('/dashboard', asRole('admin'), ['admin', 'coach']);
    expect(screen.getByText('Secret content')).toBeInTheDocument();
  });

  it('shows access denied when the role is not allowed', () => {
    renderAt('/dashboard', asRole('fan'), ['admin']);
    expect(screen.getByRole('alert')).toHaveTextContent('Access denied');
    expect(screen.queryByText('Secret content')).not.toBeInTheDocument();
  });
});
