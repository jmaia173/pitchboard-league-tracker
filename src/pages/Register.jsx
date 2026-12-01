import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/useAuth';
import { validateRegister } from '../utils/validation';
import FormField from '../components/FormField';

export default function Register() {
  const { register, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'fan',
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const found = validateRegister(values);
    setErrors(found);
    setSubmitError('');
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      await register({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
        role: values.role,
      });
      navigate('/login', { replace: true, state: { registered: true } });
    } catch (err) {
      setSubmitError(err.message);
      setSubmitting(false);
    }
  }

  return (
    <>
      <h1>Create account</h1>
      {submitError && (
        <p className="status error" role="alert">
          {submitError}
        </p>
      )}
      <form className="form" onSubmit={handleSubmit} noValidate>
        <FormField
          id="name"
          label="Name"
          value={values.name}
          onChange={handleChange}
          error={errors.name}
          autoComplete="name"
        />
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
          autoComplete="new-password"
        />
        <FormField
          id="confirmPassword"
          label="Confirm password"
          type="password"
          value={values.confirmPassword}
          onChange={handleChange}
          error={errors.confirmPassword}
          autoComplete="new-password"
        />
        <div className="form-field">
          <label htmlFor="role">I am a</label>
          <select
            id="role"
            name="role"
            value={values.role}
            onChange={handleChange}
            aria-invalid={errors.role ? 'true' : 'false'}
          >
            <option value="fan">Fan</option>
            <option value="coach">Coach</option>
          </select>
          {errors.role && <p className="field-error">{errors.role}</p>}
        </div>
        <button type="submit" className="btn active" disabled={submitting}>
          {submitting ? 'Creating account...' : 'Register'}
        </button>
        {submitting && (
          <p className="muted">The API may take up to 30 seconds to wake up.</p>
        )}
      </form>
      <p>
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </>
  );
}
