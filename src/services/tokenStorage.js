// The JWT lives in sessionStorage: it is cleared when the tab closes and is
// not shared across tabs. All access is wrapped because storage can be unavailable.
const TOKEN_KEY = 'pitchboard-token';
const USER_KEY = 'pitchboard-user';

export function saveSession(token, user) {
  try {
    sessionStorage.setItem(TOKEN_KEY, token);
    sessionStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch {
    // storage unavailable; session lasts until page reload
  }
}

export function loadSession() {
  try {
    const token = sessionStorage.getItem(TOKEN_KEY);
    const user = JSON.parse(sessionStorage.getItem(USER_KEY));
    return token && user ? { token, user } : null;
  } catch {
    return null;
  }
}

export function clearSession() {
  try {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
  } catch {
    // nothing to clear
  }
}
