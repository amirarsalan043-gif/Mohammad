// Multi-User Cloudflare D1 (SQLite) & Friends Social Client Helper
// Works seamlessly from both `https://mohammad.arsalansohrabi043.workers.dev`
// and GitHub Pages (`https://amirarsalan043-gif.github.io/Mohammad/`) or localhost.

export const CLOUD_WORKER_ORIGIN = 'https://mohammad.arsalansohrabi043.workers.dev';

function getApiBase() {
  if (typeof window !== 'undefined' && window.location.hostname.endsWith('.workers.dev')) {
    return '';
  }
  return CLOUD_WORKER_ORIGIN;
}

async function apiRequest(path, { method = 'GET', token = null, body = null } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${getApiBase()}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.ok === false) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export function fetchCloudHealth() {
  return apiRequest('/api/health');
}

export function fetchCloudRoster() {
  return apiRequest('/api/roster');
}

export function registerCloudUser({ username, pin, initialState }) {
  return apiRequest('/api/auth/register', {
    method: 'POST',
    body: { username, pin, initialState }
  });
}

export function loginCloudUser({ username, pin }) {
  return apiRequest('/api/auth/login', {
    method: 'POST',
    body: { username, pin }
  });
}

export function logoutCloudUser(token) {
  if (!token) return Promise.resolve({ ok: true });
  return apiRequest('/api/auth/logout', { method: 'POST', token }).catch(() => ({ ok: true }));
}

export function pullCloudUserState(token) {
  return apiRequest('/api/state', { method: 'GET', token });
}

export function pushCloudUserState(token, state) {
  return apiRequest('/api/state', {
    method: 'PUT',
    token,
    body: { state }
  });
}

export function fetchFriendsList(token) {
  return apiRequest('/api/friends', { method: 'GET', token });
}

export function sendFriendRequest(token, target) {
  return apiRequest('/api/friends/request', {
    method: 'POST',
    token,
    body: { target }
  });
}

export function respondFriendRequest(token, friendshipId, action) {
  return apiRequest('/api/friends/respond', {
    method: 'POST',
    token,
    body: { friendshipId, action }
  });
}

export function fetchFriendActivity(token, friendUserId) {
  return apiRequest(`/api/friends/activity?userId=${encodeURIComponent(friendUserId)}`, {
    method: 'GET',
    token
  });
}
