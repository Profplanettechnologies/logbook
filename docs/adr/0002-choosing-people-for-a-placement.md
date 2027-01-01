# 2. Choosing people for a placement

Date: 2026-11-19. Status: accepted

## Context

A new placement needs two people's ids, and no lecturer knows an id.

## Decision

A search for lecturers only: GET /api/users?role=student&q=fa, in pages.
Rejected: typing emails into the form. Every typo would be a 400.

## Consequences

- Picking the right person is easy.
- Privacy cost: any lecturer can see every student's name and email.
