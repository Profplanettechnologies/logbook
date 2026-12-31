let accessToken: string | null = null;  // memory only
const REFRESH_KEY = 'logbook-refresh-token';  // in sessionStorage

export function getAccessToken() {
  return accessToken;
}

export function getRefreshToken() {
  return sessionStorage.getItem(REFRESH_KEY);
}

export function saveTokens(access: string, refresh?: string) {
  accessToken = access;
  if (refresh) sessionStorage.setItem(REFRESH_KEY, refresh);
}

export function clearTokens() {
  accessToken = null;
  sessionStorage.removeItem(REFRESH_KEY);
}
