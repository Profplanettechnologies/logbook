import { vi } from 'vitest';

// "METHOD /path?query" -> [status, body] the pretend API sends
type Answers = Record<string, [number, unknown]>;

// replaces fetch for one test; an unexpected request gets a 500
// whose message names it, so the failing test shows it
export function mockFetch(answers: Answers) {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(
    async (url, init = {}) => {
      const { pathname, search } = new URL(String(url));
      const key = `${init.method ?? 'GET'} ${pathname}${search}`;
      const [status, body] = answers[key]
        ?? [500, { error: `No answer for ${key}` }];
      return Response.json(body, { status });
    });
}
