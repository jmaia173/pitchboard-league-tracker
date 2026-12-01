// Decodes the payload of a JWT (no signature check; the server does that).
// Used only to read the expiry so the UI can log out before the server rejects the token.
export function decodeToken(token) {
  try {
    const payload = token.split('.')[1];
    const json = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(json);
  } catch {
    return null;
  }
}

// Returns the expiry time in ms since epoch, or null if unreadable.
export function getTokenExpiry(token) {
  const payload = decodeToken(token);
  return payload && typeof payload.exp === 'number' ? payload.exp * 1000 : null;
}

export function isTokenExpired(token) {
  const expiry = getTokenExpiry(token);
  return expiry === null || expiry <= Date.now();
}
