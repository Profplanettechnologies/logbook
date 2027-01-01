/// <reference types="vitest/config" />
import { sentryVitePlugin } from '@sentry/vite-plugin'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// Refuse to build with an API address the browser would block
function checkApiUrl(url: string | undefined,
  appEnv: string | undefined) {
  if (!url) throw new Error('VITE_API_URL is not set')
  const local = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(url)
  if (!url.startsWith('https://') && !local) {
    throw new Error(`VITE_API_URL must use https: ${url}`)
  }
  if (appEnv === 'production' && local) {
    throw new Error(`A production build cannot call ${url}`)
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd())
  checkApiUrl(env.VITE_API_URL, env.VITE_APP_ENV)
  return {
    build: { sourcemap: 'hidden' }, // no sourceMappingURL comment
    test: {
      environment: 'jsdom',             // a browser-like page in Node
      include: ['src/**/*.test.{ts,tsx}'],  // e2e/ is Playwright's
      setupFiles: ['./src/test/setup.ts'],  // runs before each file
    },
    plugins: [
      react(),
      tailwindcss(),
      // reads SENTRY_ORG, SENTRY_PROJECT and SENTRY_AUTH_TOKEN
      sentryVitePlugin({
        telemetry: false, // the plugin's own usage data
        sourcemaps: { filesToDeleteAfterUpload: ['./dist/**/*.map'] },
      }),
    ],
  }
})
