import Constants from 'expo-constants';

// Your iPhone can't reach "localhost:3000" — that's the phone's own localhost,
// not your laptop's. Expo's dev server host (e.g. "192.168.1.23:8081") tells us
// the laptop's LAN IP, so we reuse that IP but point at the backend's port (3000).
function getApiBaseUrl(): string {
  const hostUri =
    Constants.expoConfig?.hostUri ?? (Constants as any).expoGoConfig?.debuggerHost;

  if (hostUri) {
    const host = hostUri.split(':')[0];
    return `http://${host}:3000`;
  }

  // Fallback for standalone builds — set this to your deployed backend URL later.
  return 'http://localhost:3000';
}

export const API_BASE_URL = getApiBaseUrl();

async function request(path: string, options: RequestInit = {}, token?: string | null) {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error ?? `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  signup: (email: string, username: string, password: string) =>
    request('/api/auth/signup', { method: 'POST', body: JSON.stringify({ email, username, password }) }),
  login: (email: string, password: string) =>
    request('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  me: (token: string) => request('/api/auth/me', {}, token),
  saveGarden: (
    token: string,
    payload: { points: number; gardenTiles: (string | null)[]; completedTasks: Record<string, boolean> }
  ) => request('/api/garden', { method: 'PUT', body: JSON.stringify(payload) }, token),
};