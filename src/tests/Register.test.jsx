import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';
import Register from '../pages/Register';

function LoginProbe() {
  const location = useLocation();
  return <p>Login page, registered: {String(Boolean(location.state?.registered))}</p>;
}

function renderRegister(auth = {}) {
  const value = {
    isAuthenticated: false,
    register: vi.fn().mockResolvedValue({}),
    ...auth,
  };
  render(
    <AuthContext.Provider value={value}>
      <MemoryRouter initialEntries={['/register']}>
        <Routes>
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<LoginProbe />} />
          <Route path="/" element={<p>Home page</p>} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>
  );
  return value;
}

async function fillValid(overrides = {}) {
  const v = {
    name: 'Ana Silva',
    email: 'ana@example.com',
    password: 'secret123',
    confirmPassword: 'secret123',
    ...overrides,
  };
  await userEvent.type(screen.getByLabelText('Name'), v.name);
  await userEvent.type(screen.getByLabelText('Email'), v.email);
  await userEvent.type(screen.getByLabelText('Password'), v.password);
  await userEvent.type(screen.getByLabelText('Confirm password'), v.confirmPassword);
}

const submit = () => userEvent.click(screen.getByRole('button', { name: 'Register' }));

describe('Register page', () => {
  it('shows validation errors for an empty form', async () => {
    const auth = renderRegister();
    await submit();
    expect(screen.getByText('Name is required')).toBeInTheDocument();
    expect(screen.getByText('Email is required')).toBeInTheDocument();
    expect(screen.getByText('Password is required')).toBeInTheDocument();
    expect(screen.getByText('Please confirm your password')).toBeInTheDocument();
    expect(auth.register).not.toHaveBeenCalled();
  });

  it('flags mismatched passwords', async () => {
    const auth = renderRegister();
    await fillValid({ confirmPassword: 'different1' });
    await submit();
    expect(screen.getByText('Passwords do not match')).toBeInTheDocument();
    expect(auth.register).not.toHaveBeenCalled();
  });

  it('rejects angle brackets in the name', async () => {
    const auth = renderRegister();
    await fillValid({ name: '<b>Ana</b>' });
    await submit();
    expect(screen.getByText('Name cannot contain < or >')).toBeInTheDocument();
    expect(auth.register).not.toHaveBeenCalled();
  });

  it('offers only fan and coach roles', () => {
    renderRegister();
    const options = screen.getAllByRole('option').map((o) => o.value);
    expect(options).toEqual(['fan', 'coach']);
  });

  it('registers (without confirmPassword) and redirects to login', async () => {
    const auth = renderRegister();
    await fillValid();
    await userEvent.selectOptions(screen.getByLabelText('I am a'), 'coach');
    await submit();
    expect(auth.register).toHaveBeenCalledWith({
      name: 'Ana Silva',
      email: 'ana@example.com',
      password: 'secret123',
      role: 'coach',
    });
    expect(await screen.findByText(/Login page, registered: true/)).toBeInTheDocument();
  });

  it('shows the API error and stays on the page', async () => {
    renderRegister({ register: vi.fn().mockRejectedValue(new Error('Email already in use')) });
    await fillValid();
    await submit();
    expect(await screen.findByRole('alert')).toHaveTextContent('Email already in use');
    expect(screen.getByRole('button', { name: 'Register' })).toBeEnabled();
  });

  it('redirects logged-in users away', () => {
    renderRegister({ isAuthenticated: true });
    expect(screen.getByText('Home page')).toBeInTheDocument();
  });
});
