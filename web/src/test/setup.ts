import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

// jsdom cannot play animations: a stand-in matchMedia that
// matches only reduced motion, in case a component asks
vi.stubGlobal('matchMedia', (query: string) => ({
  matches: query === '(prefers-reduced-motion: reduce)',
  addEventListener: () => {},
  removeEventListener: () => {},
}));

// after every test: empty the page and localStorage
afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.restoreAllMocks();
});
