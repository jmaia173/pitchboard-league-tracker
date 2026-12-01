import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/useAuth';
import { validateLogin } from '../utils/validation';
import FormField from '../components/FormField';

export default function Login() {
  const { login, isAuthenticated, sessionExpired } = useAuth();
  const location = useLocation();
  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const redirectTo = location.state?.from?.pathname || '/';

  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const found = validateLogin(values);
    setErrors(found);
    setSubmitError('');
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      await login(values.email.trim(), values.password);
    } catch (err) {
      setSubmitError(err.message);
      setSubmitting(false);
    }
  }

  return (
    <>
      <h1>Log in</h1>
      {location.state?.registered && (
        <p className="status success" role="status">
          Account created. Please log in.
        </p>
      )}
      {sessionExpired && (
        <p className="status error" role="alert">
          Your session expired. Please log in again.
        </p>
      )}
      {submitError && (
        <p className="status error" role="alert">
          {submitError}
        </p>
      )}
      <form className="form" onSubmit={handleSubmit} noValidate>
        <FormField
          id="email"
          label="Email"
          type="email"
          value={values.email}
          onChange={handleChange}
          error={errors.email}
          autoComplete="email"
        />
        <FormField
          id="password"
          label="Password"
          type="password"
          value={values.password}
          onChange={handleChange}
          error={errors.password}
          autoComplete="current-password"
        />
        <button type="submit" className="btn active" disabled={submitting}>
          {submitting ? 'Signing in...' : 'Log in'}
        </button>
        {submitting && (
          <p className="muted">The API may take up to 30 seconds to wake up.</p>
        )}
      </form>
      <p>
        No account? <Link to="/register">Register</Link>
      </p>
    </>
  );
}
