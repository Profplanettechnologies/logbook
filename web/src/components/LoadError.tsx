import type { ApiError } from '../api/client';

type LoadErrorProps = { error: ApiError; onRetry: () => void };

export function LoadError({ error, onRetry }: LoadErrorProps) {
  return (
    <div role="alert" className="rounded-xl border border-red-700 p-4">
      <p>{error.message}</p>
      <button type="button" onClick={onRetry}
        className="mt-2 rounded bg-brand-700 px-3 py-2 text-white
          hover:bg-brand-800">
        Try again
      </button>
    </div>
  );
}
