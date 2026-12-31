# Review checklist

- [ ] "How to test" passes; so does one wrong input.
- [ ] Matches PROPOSAL.md: status codes, error format, list envelope;
      schemas.py and types.ts changed together.
- [ ] No query in a loop (count with the queries fixture).
- [ ] Migration: one head; upgrades a database with rows;
      round trip on the test database.
- [ ] Each new test fails without the change.
- [ ] Every new route answers 401 with no token.
- [ ] Clear names, no unexplained numbers.
- [ ] One purpose, about 200 lines; a refactor changes no test.
- [ ] pytest, pyflakes, tsc -b, lint --deny-warnings, vitest pass.
