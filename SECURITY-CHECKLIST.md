# Security review checklist (before every pull request)

- [ ] `grep -rn dangerouslySetInnerHTML web/src` prints nothing.
- [ ] Every href from stored data goes through `safeHref()`.
- [ ] Tokens only in headers; `CORS_ORIGINS` exact, never `*`.
- [ ] `grep -rnE "f['\"].*(WHERE|SELECT)" api/*.py api/routes` is empty.
- [ ] LIKE searches use `icontains(..., autoescape=True)`.
- [ ] `git log --oneline -- api/.env` prints nothing.
- [ ] `web/.env*` holds only values any visitor may read.
- [ ] pip-audit and npm audit clean, or each ignore has a reason.
- [ ] pytest, npm test -- --run, tsc -b, build and lint pass.
