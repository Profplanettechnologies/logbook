const APP_ENV: string = import.meta.env.VITE_APP_ENV ?? 'production';

// A strip at the top of every page that is not the live site
export function EnvBanner() {
  if (APP_ENV === 'production') return null;
  return (
    <p className="bg-amber-200 px-4 py-1 text-center text-sm text-gray-900
      print:hidden">
      {APP_ENV} build: API at {import.meta.env.VITE_API_URL}{' '}
      <button type="button" className="underline" onClick={() => {
        throw new Error('Sentry test from the browser');
      }}>
        Test error tracking
      </button>
    </p>
  );
}
