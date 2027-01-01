"""Rules that need more than one row: the database cannot check them."""
from datetime import date, timedelta

from models import Entry, Placement, User


class RuleError(Exception):  # Day 2 turns it into a 400
    def __init__(self, field: str, message: str):
        super().__init__(message)
        self.field = field
        self.message = message


def monday_of(day: date) -> date:
    """The Monday that starts day's week (weekday() is 0 on Monday)."""
    return day - timedelta(days=day.weekday())


def create_placement(session, *, student: User, supervisor: User,
                     lecturer: User, workplace: str,
                     starts_on: date, ends_on: date) -> Placement:
    for field, user, role in (('student_id', student, 'student'),
                              ('supervisor_id', supervisor, 'supervisor'),
                              ('lecturer_id', lecturer, 'lecturer')):
        if user.role != role:
            raise RuleError(field, f'User {user.id} is not a {role}.')
    placement = Placement(student=student, supervisor=supervisor,
                          lecturer=lecturer, workplace=workplace,
                          starts_on=starts_on, ends_on=ends_on)
    session.add(placement)
    session.flush()  # the caller commits, once
    return placement


class NotFound(LookupError):  # 404, as in Phase 6's ledger.py
    pass


class StateError(Exception):  # 409: the status does not allow it
    pass


def add_entry(session, placement: Placement, *, week_starting: date,
              tasks: str, skills: str, hours: int) -> Entry:
    week = monday_of(week_starting)  # any day picks its week
    if not monday_of(placement.starts_on) <= week <= placement.ends_on:
        raise RuleError('week_starting',
                        'This week is outside the placement')
    entry = Entry(placement=placement, week_starting=week,
                  tasks=tasks, skills=skills, hours=hours)
    session.add(entry)
    session.flush()  # entries_one_per_week can refuse it here
    return entry


def update_entry(session, entry: Entry, **changes) -> Entry:
    if entry.status == 'approved':
        raise StateError('An approved entry cannot change')
    for name, value in changes.items():
        setattr(entry, name, value)
    entry.status = 'submitted'  # back in the supervisor's queue
    session.flush()
    return entry


def review(session, entry: Entry, status: str,
           comment: str | None = None) -> Entry:
    """Approve or return a submitted entry."""
    if entry.status != 'submitted':
        raise StateError(f'This entry is {entry.status}, not submitted')
    entry.status = status
    if comment is not None:
        entry.comment = comment
    session.flush()
    return entry


def find_entry(session, entry_id: int) -> Entry:
    entry = session.get(Entry, entry_id)
    if entry is None:
        raise NotFound('No such entry')
    return entry


def find_placement(session, placement_id: int, *options) -> Placement:
    placement = session.get(Placement, placement_id, options=options)
    if placement is None:
        raise NotFound('No such placement')
    return placement


def find_user(session, user_id: int, field: str) -> User:
    user = session.get(User, user_id)
    if user is None:  # a wrong id in the body: 400
        raise RuleError(field, f'There is no user {user_id}.')
    return user
