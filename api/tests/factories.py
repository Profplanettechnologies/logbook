from datetime import date
from itertools import count

from werkzeug.security import generate_password_hash

from models import Entry, Placement, User

numbers = count(1)  # every email is new
PASSWORD = 'long-enough-2026'
HASH = generate_password_hash(PASSWORD)  # once: scrypt is slow


def make_user(session, role='student', **fields):
    n = next(numbers)
    values = dict(email=f'{role}{n}@example.com', full_name=f'Test {n}',
                  role=role, password_hash=HASH)
    values.update(fields)
    return add(session, User(**values))


def make_placement(session, **fields):
    values = dict(workplace='Test workshop, Nyeri',
                  starts_on=date(2026, 9, 7), ends_on=date(2026, 11, 27))
    values.update(fields)
    for role in ('student', 'supervisor', 'lecturer'):
        if role not in values:
            values[role] = make_user(session, role)
    return add(session, Placement(**values))


def make_entry(session, **fields):
    values = dict(week_starting=date(2026, 9, 7), tasks='Tasks',
                  skills='Skills', hours=40)
    values.update(fields)
    if 'placement' not in values:
        values['placement'] = make_placement(session)
    return add(session, Entry(**values))


def add(session, row):
    session.add(row)
    session.flush()  # sends the INSERT now: a broken rule fails here
    return row
