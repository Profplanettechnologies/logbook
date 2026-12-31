# Deployment

## CI

- api: pyflakes, the migrations on an empty PostgreSQL, pytest
- web: oxlint, Vitest, type check and build
- Runs: the Actions tab. VITE_API_URL is a repository variable.

## Branch protection

Ruleset "Protect main": pull requests only, api, web and image green and up to date,
no deletions, no force pushes, nobody on the bypass list.

## Docker

- Start: docker compose up --build -d
- Migrate: docker compose exec api flask --app app db upgrade
- CI builds the image and calls /api/ping (the image job).
