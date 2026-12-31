import { useEffect, useState } from 'react';
import { ApiError, apiFetch } from '../api/client';

export type ApiState<T> =
  | { status: 'loading' }
  | { status: 'error'; error: ApiError }
  | { status: 'success'; data: T };

type Answer<T> = { key: string; state: ApiState<T> };

export function useApi<T>(path: string) {
  const [attempt, setAttempt] = useState(0);
  const [answer, setAnswer] = useState<Answer<T> | null>(null);
  const key = `${attempt} ${path}`;

  useEffect(() => {
    const controller = new AbortController();
    apiFetch<T>(path, { signal: controller.signal })
      .then((data) =>
        setAnswer({ key, state: { status: 'success', data } }))
      .catch((error: unknown) => {
        if (error instanceof Error && error.name === 'AbortError') return;
        const apiError = error instanceof ApiError
          ? error : new ApiError(0, 'Something went wrong.');
        setAnswer({ key, state: { status: 'error', error: apiError } });
      });
    return () => controller.abort();
  }, [key, path]);

  // an answer to an older key: still loading
  const state: ApiState<T> =
    answer?.key === key ? answer.state : { status: 'loading' };
  const retry = () => setAttempt((n) => n + 1);
  return [state, retry] as const;
}
