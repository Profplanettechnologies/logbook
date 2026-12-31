"""S1: a student writes one entry a week."""
from models import Entry
from tests.conftest import signed_in
from tests.factories import make_placement

WEEK = {'week_starting': '2026-11-02', 'tasks': 'Rewound a pump motor',
        'skills': 'Winding', 'hours': 38}


def as_student(app, session):
    placement = make_placement(session)
    return placement, signed_in(app, placement.student)


def test_s1_more_than_60_hours_saves_nothing(app, session):
    placement, student = as_student(app, session)
    res = student.post(f'/api/placements/{placement.id}/entries',
                       json=WEEK | {'hours': 61})
    assert res.status_code == 400
    assert res.json['details'] == [
        {'field': 'hours', 'message': 'Hours must be between 0 and 60'}]
    assert session.query(Entry).count() == 0
