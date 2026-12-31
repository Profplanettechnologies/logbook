import * as Sentry from '@sentry/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import './index.css'
import App from './App.tsx'
import { ApiError, apiUrl } from './api/client'
import { AuthProvider } from './auth/AuthProvider'

Sentry.init({
  dsn: import.meta.env.VITE_SENTRY_DSN, // unset means off
  environment: import.meta.env.VITE_APP_ENV ?? 'production',
  dataCollection: {
    userInfo: false,
    cookies: false,
    urlQueryParams: false, // no ?q=... search words
    httpBodies: [],
  },
})

// start waking a sleeping API as soon as the page opens
fetch(apiUrl('/api/health')).catch(() => {})

// a 4xx answer will not change if asked again; retry the rest
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failures, error) => failures < 2 && !(
        error instanceof ApiError && error.status >= 400
        && error.status < 500),
    },
  },
})

createRoot(document.getElementById('root')!, {
  onUncaughtError: Sentry.reactErrorHandler(),
  onCaughtError: Sentry.reactErrorHandler(),
  onRecoverableError: Sentry.reactErrorHandler(),
}).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter useTransitions={false}>
        <AuthProvider>
          <App />
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
)
