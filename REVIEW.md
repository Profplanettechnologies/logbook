# Review: performance, accessibility, security

## Findings and fixes

| Area | Finding | Fix | Kept by |
| --- | --- | --- | --- |
| Speed | One script of 528 kB | Each page loads on its first visit | no Vite warning |
| Queries | The logbook sent 5 queries, not 3 | options in find_placement | test_queries.py |
| Queries | The people search read every user | users_search_idx | EXPLAIN, on big data |
| Accessibility | The strip at the top was in no landmark | EnvBanner inside the header | a11y.spec.ts |
| Search | No description, no robots.txt | index.html, public/robots.txt | Lighthouse |
| Security | q=__ found every student | icontains with autoescape | test_users.py |
| Security | Three routes had no 403 test | Three rows in REFUSED | test_every_route.py |
| Security | No limit on wrong passwords | 5 a minute per account | test_rate_limit.py |

## Checks run

- pyflakes, flask db check, pytest: all green
- Playwright: 14 passed
- Lighthouse on /login: Accessibility 100, SEO 100
- pip-audit: no known vulnerabilities
- npm audit --omit=dev: 0

## Accepted risks

| Risk | Why now | Revisit when |
| --- | --- | --- |
| The limit counts per gunicorn worker: 10 tries a minute with 2 | Still far too slow for guessing | A shared store is worth running |
| Anyone can lock an account for up to a minute | Shorter than a robot needs | Someone reports it |
| The summary reads every entry (Seq Scan) | Fast enough with 72,000 rows | It takes over 200 ms |
| 3 moderate findings in Sentry's build plugin | Never sent to a user | Sentry updates it |
