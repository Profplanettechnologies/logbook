from datetime import date

from models import Entry, User
from seed import seed
from services import add_entry
from tests.factories import make_placement
from tests.test_models import broken_rule


def test_the_seed_runs_twice(session):
    seed(session)
    seed(session)
    assert session.query(User).count() == 5
    assert session.query(Entry).count() == 3


def test_a_wednesday_is_the_same_week(session):
    placement = make_placement(session)
    work = {'tasks': 'Rewound a pump', 'skills': 'Winding', 'hours': 38}
    add_entry(session, placement, week_starting=date(2026, 11, 2), **work)
    name = broken_rule(lambda: add_entry(
        session, placement, week_starting=date(2026, 11, 4), **work))
    assert name == 'entries_one_per_week'
