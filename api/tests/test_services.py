from models import Entry, User
from seed import seed


def test_the_seed_runs_twice(session):
    seed(session)
    seed(session)
    assert session.query(User).count() == 5
    assert session.query(Entry).count() == 3
