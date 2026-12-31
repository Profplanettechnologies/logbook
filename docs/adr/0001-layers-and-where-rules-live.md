# 1. Three layers, and where each rule lives

Date: 2026-11-02
Status: Accepted

## Context
I add routes over many weeks. A rule checked in one route
and forgotten in another is a bug.

## Decision
- models.py: rules one row can prove, as named constraints.
- services.py: rules needing other rows; raise RuleError.
- routes/: HTTP only. Check who asks, call a service (or
  query the models for a plain read), return JSON.

## Consequences
- Each rule is tested once; seed.py obeys them too.
