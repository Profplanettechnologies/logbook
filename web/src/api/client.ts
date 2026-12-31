import {
  clearTokens, getAccessToken, getRefreshToken, saveTokens,
} from './tokens';

// from .env.development, or the host's settings: no fallback
const API_URL: string = import.meta.env.VITE_API_URL;

// for <img src>, which the browser fetches by itself
export function apiUrl(path: string) {
  return API_URL + path;
}

export type ErrorDetail = { field: string; message: string };

// the API's error format: {"error": "...", "details": [...]}
export class ApiError extends Error {
  status: number;          // 0 when the server was not reached
  details: ErrorDetail[];

  constructor(status: number, message: string,
    details: ErrorDetail[] = []) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

type ErrorBody = { error?: string; details?: ErrorDetail[] };

// the AuthProvider listens, to show the login page
let onSignedOut = () => {};
export function whenSignedOut(callback: () => void) {
  onSignedOut = callback;
}

async function send(path: string, init: RequestInit) {
  const headers = new Headers(init.headers);
  const token = getAccessToken();
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  // a sleeping free API may need a minute; after that, give up
  const timeout = AbortSignal.timeout(90_000);
  const signal = init.signal
    ? AbortSignal.any([init.signal, timeout]) : timeout;
  try {
    return await fetch(API_URL + path, { ...init, headers, signal });
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') throw error;
    throw new ApiError(0, 'Could not reach the server.');
  }
}

let refreshing: Promise<boolean> | null = null;

// true when a new access token arrived; one request at a time
function refreshAccess(): Promise<boolean> {
  refreshing ??= (async () => {
    const refresh = getRefreshToken();
    if (!refresh) return false;
    const response = await send('/api/auth/refresh', {
      method: 'POST',
      headers: { Authorization: `Bearer ${refresh}` },
    });
    if (response.ok) {
      saveTokens((await response.json()).access_token);
      return true;
    }
    clearTokens();  // refused: expired or damaged
    onSignedOut();
    return false;
  })().finally(() => { refreshing = null; });
  return refreshing;
}

export async function apiFetch<T>(path: string,
  init: RequestInit = {}): Promise<T> {
  let response = await send(path, init);
  // a 401: refresh once, then try once more
  if (response.status === 401 && path !== '/api/auth/login'
    && await refreshAccess()) {
    response = await send(path, init);
  }
  // an error page from a proxy may not be JSON
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const err = (body ?? {}) as ErrorBody;
    throw new ApiError(response.status,
      err.error ?? `The server answered ${response.status}.`,
      err.details ?? []);
  }
  return body as T;
}
