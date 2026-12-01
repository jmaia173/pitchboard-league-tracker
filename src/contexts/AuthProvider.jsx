import { useCallback, useEffect, useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { AuthContext } from './AuthContext';
import { loginUser, logoutUser, registerUser } from '../services/api';
import {
  clearSession,
  loadSession,
  saveSession,
} from '../services/tokenStorage';
import { getTokenExpiry, isTokenExpired } from '../utils/token';

const EMPTY_SESSION = { token: null, user: null };

// Restore a saved session on page load, discarding it if the token expired.
function restoreSession() {
  const saved = loadSession();
  if (!saved || isTokenExpired(saved.token)) {
    clearSession();
    return EMPTY_SESSION;
  }
  return saved;
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(restoreSession);
  const [sessionExpired, setSessionExpired] = useState(false);

  // Auto-logout at the moment the token expires.
  useEffect(() => {
    if (!session.token) return undefined;
    const delay = Math.max(getTokenExpiry(session.token) - Date.now(), 0);
    const timerId = setTimeout(() => {
      clearSession();
      setSession(EMPTY_SESSION);
      setSessionExpired(true);
    }, delay);
    return () => clearTimeout(timerId);
  }, [session.token]);

  const login = useCallback(async (email, password) => {
    const data = await loginUser(email, password);
    saveSession(data.token, data.user);
    setSession({ token: data.token, user: data.user });
    setSessionExpired(false);
    return data.user;
  }, []);

  const register = useCallback((payload) => registerUser(payload), []);

  const logout = useCallback(async () => {
    const { token } = session;
    // Clear locally first so the UI never stays logged in if the request fails.
    clearSession();
    setSession(EMPTY_SESSION);
    setSessionExpired(false);
    if (token) {
      try {
        await logoutUser(token);
      } catch {
        // server-side logout is best effort; the token is already discarded
      }
    }
  }, [session]);

  const value = useMemo(
    () => ({
      user: session.user,
      token: session.token,
      isAuthenticated: Boolean(session.token),
      sessionExpired,
      login,
      register,
      logout,
    }),
    [session, sessionExpired, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

AuthProvider.propTypes = {
  children: PropTypes.node.isRequired,
};
