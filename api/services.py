"""Rules that need more than one row: the database cannot check them."""
from datetime import date, timedelta

from models import Placement, User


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


def find_user(session, user_id: int, field: str) -> User:
    user = session.get(User, user_id)
    if user is None:  # a wrong id in the body: 400
        raise RuleError(field, f'There is no user {user_id}.')
    return user
