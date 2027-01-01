# Attachment Logbook: proposal
## The problem and who has it
## What I heard

- Students fill the paper logbook on Sunday nights, from memory.
- A supervisor signs four weeks at once.
- The lecturer sees 31 logbooks only at assessment visits.

## User stories

S1. As a student on attachment, I want to write this week's
entry (tasks, skills, hours, optional photo), so that my
logbook is done the same week, not from memory.

- Given I am the student on a placement, when I save the week
  starting 2 November 2026 with 38 hours, then the entry is
  saved as submitted and shows in my list.
- When hours are above 60, then I see "Hours must be between
  0 and 60" and nothing is saved.
- When that week already has an entry, then I see "This week
  already has an entry".

**Must (the MVP)**
- S1 write a weekly entry
- S2 approve or return an entry
- S3 fix a returned entry; approved ones lock
- S4 the lecturer's summary
- S5 search
- S7 create a placement
- S8 log in

**Should**
- S6 a printable logbook
- An email when an entry is returned

**Could**
- A Friday SMS reminder

**Won't (this time)**
- Digital signatures
- Offline use

## Data model

```mermaid
erDiagram
    users ||--o{ placements : "student on"
    users ||--o{ placements : "supervises"
    users ||--o{ placements : "visits as lecturer"
    placements ||--o{ entries : "has one per week"
    stored_file |o--o| entries : "photo of"

    users {
        int id PK
        string email UK
        string full_name
        string role
        string password_hash
    }
    placements {
        int id PK
        int student_id FK
        int supervisor_id FK
        int lecturer_id FK
        string workplace
        date starts_on
        date ends_on
    }
    entries {
        int id PK
        int placement_id FK
        date week_starting "unique with placement_id"
        text tasks
        text skills
        int hours "0 to 60"
        string status "submitted, returned or approved"
        string photo FK "optional, a stored_file name"
        text comment "when returned"
    }
```

## Rules

- One entry per placement and week (S1): entries_one_per_week
- Hours 0 to 60 (S1): entries_hours_range
- A week starts on a Monday (S1)
- An entry's week is inside its placement (S1)
- A returned entry has a comment (S2)
- Approved entries lock (S3)
- Each person on a placement has the right role (S7)
- A placement ends after it starts (S7)

## API endpoints

| Method | Path | Who | Errors | Story |
|---|---|---|---|---|
| POST | /api/auth/register | anyone, as a student; a lecturer adds supervisors | 400, 403, 409 | S8 |
| POST | /api/auth/login | anyone | 400, 401, 429 | S8 |
| POST | /api/auth/refresh | a logged-in user | 401 | S8 |
| GET | /api/auth/me | a logged-in user | 401 | S8 |
| POST | /api/placements | lecturer | 400, 403 | S7 |
| GET | /api/placements?q=&page= | its lecturer | 400 | S4, S5 |
| GET | /api/placements/summary | lecturer | 403 | S4 |
| POST | /api/placements/ID/entries | its student | 400, 403, 409 | S1 |
| POST | /api/entries/ID/photo | its student | 400, 403, 413 | S1 |
| GET | /api/placements/ID/entries | its three people | 403, 404 | S2, S6 |
| PATCH | /api/entries/ID | its student | 400, 403, 409 | S3 |
| POST | /api/entries/ID/approve | its supervisor | 403, 409 | S2 |
| POST | /api/entries/ID/return | its supervisor | 400, 403, 409 | S2 |
| GET | /api/users?role=&q= | lecturer | 400, 403 | S7 |
## Screens
## Plan: day by day

| Day | Wairimu's plan |
|---|---|
| D1 | Models, the first migration, test accounts (#2) |
| D2 | Login with roles (#9); the API for placements, entries, approve and return, photo |
| D3 | Screens: search (#6), summary (#5), entry form (#3), fix form (#10), review (#4) |
| D4 | Placement form (#8), end-to-end tests; the print page (#7, a Should) if time allows |
| D5 | Review speed, accessibility and security; fix what it finds |
| D6 | Render, Neon, Netlify, the deploy job back |
## Deployment and checks
## Risks

| Risk | What we do now |
|---|---|
| A student signs up as a supervisor | Lecturers set roles; nobody chooses one |
| Photos of customers' homes | Optional, 2 MB, a warning on the form |
