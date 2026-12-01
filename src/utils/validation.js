const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;
// Angle brackets have no place in names; rejecting them is defense in depth on top of React's escaping.
const UNSAFE_CHARS = /[<>]/;
// Common typos of real endings (.com, .net, .org); format checks alone cannot catch these.
const TYPO_ENDINGS = ['con', 'cmo', 'ocm', 'coom', 'vom', 'cim', 'nte', 'ogr'];

export const SELF_ASSIGNABLE_ROLES = ['fan', 'coach'];

function validateEmail(email) {
  const value = email.trim();
  if (!value) return 'Email is required';
  if (!EMAIL_PATTERN.test(value)) return 'Enter a valid email address';
  const ending = value.split('.').pop().toLowerCase();
  if (TYPO_ENDINGS.includes(ending)) {
    return `Did you mean .com, .net, or .org? ".${ending}" looks like a typo`;
  }
  return null;
}

export function validateLogin({ email, password }) {
  const errors = {};
  const emailError = validateEmail(email);
  if (emailError) errors.email = emailError;
  if (!password) errors.password = 'Password is required';
  return errors;
}

export function validateRegister({ name, email, password, confirmPassword, role }) {
  const errors = {};

  const trimmedName = name.trim();
  if (!trimmedName) errors.name = 'Name is required';
  else if (trimmedName.length < 2) errors.name = 'Name must be at least 2 characters';
  else if (trimmedName.length > 50) errors.name = 'Name must be 50 characters or fewer';
  else if (UNSAFE_CHARS.test(trimmedName)) errors.name = 'Name cannot contain < or >';

  const emailError = validateEmail(email);
  if (emailError) errors.email = emailError;

  if (!password) errors.password = 'Password is required';
  else if (password.length < 8) errors.password = 'Password must be at least 8 characters';
  else if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    errors.password = 'Password must include a letter and a number';
  }

  if (!confirmPassword) errors.confirmPassword = 'Please confirm your password';
  else if (confirmPassword !== password) errors.confirmPassword = 'Passwords do not match';

  if (!SELF_ASSIGNABLE_ROLES.includes(role)) errors.role = 'Choose fan or coach';

  return errors;
}
