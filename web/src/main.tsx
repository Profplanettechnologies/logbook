import * as Sentry from '@sentry/react'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import './index.css'
import App from './App.tsx'
import { apiUrl } from './api/client'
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

createRoot(document.getElementById('root')!, {
  onUncaughtError: Sentry.reactErrorHandler(),
  onCaughtError: Sentry.reactErrorHandler(),
  onRecoverableError: Sentry.reactErrorHandler(),
}).render(
  <StrictMode>
    <BrowserRouter useTransitions={false}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
