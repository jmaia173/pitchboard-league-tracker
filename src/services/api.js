const BASE_URL = import.meta.env.VITE_API_URL;

async function request(path, { method = 'GET', body, token } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return res.json();
}

// Public reads
export const getTeams = () => request('/teams');
export const getTeam = (id) => request(`/teams/${id}`);
export const getPlayers = () => request('/players');
export const getGames = () => request('/games');

// Auth
export const registerUser = (payload) =>
  request('/auth/register', { method: 'POST', body: payload });
export const loginUser = (email, password) =>
  request('/auth/login', { method: 'POST', body: { email, password } });
export const logoutUser = (token) =>
  request('/auth/logout', { method: 'POST', token });
