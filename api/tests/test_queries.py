"""How many SQL statements a page costs: it must not grow with the rows."""
from datetime import date, timedelta

import pytest
from sqlalchemy import event

from app import db
from tests.conftest import signed_in
from tests.factories import make_entry, make_placement, make_user


@pytest.fixture
def queries(app):  # every SQL statement the app sends in the test
    sent: list[str] = []

    def remember(conn, cursor, statement, *args):
        if not statement.startswith(('SAVEPOINT', 'ROLLBACK')):
            sent.append(statement)  # the fixture's own are not ours

    with app.app_context():
        engine = db.engine
    event.listen(engine, 'before_cursor_execute', remember)
    yield sent
    event.remove(engine, 'before_cursor_execute', remember)


def lecturer_with(session, n):  # n placements of 3 entries each
    lecturer = make_user(session, 'lecturer')
    for _ in range(n):
        placement = make_placement(session, lecturer=lecturer)
        for week in range(3):
            make_entry(session, placement=placement,
                       week_starting=date(2026, 9, 7) + timedelta(weeks=week))
    session.expire_all()  # read again, as a new request would
    return lecturer


@pytest.mark.parametrize('path', ['/api/placements',
                                  '/api/placements/summary'])
def test_a_list_costs_the_same_for_1_or_10_rows(
        app, session, queries, path):
    small = signed_in(app, lecturer_with(session, 1))
    big = signed_in(app, lecturer_with(session, 10))
    queries.clear()
    assert small.get(path).status_code == 200
    one = len(queries)
    queries.clear()
    assert len(big.get(path).json['items']) == 10
    assert len(queries) == one, queries


def test_a_logbook_costs_three_queries(app, session, queries):
    placement = make_placement(session)
    make_entry(session, placement=placement)
    student = signed_in(app, placement.student)
    path = f'/api/placements/{placement.id}/entries'
    session.expire_all()
    queries.clear()
    assert student.get(path).status_code == 200
    assert len(queries) == 3, queries  # caller, placement, entries
