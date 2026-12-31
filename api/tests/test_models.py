"""Each rule in PROPOSAL.md's Rules list, checked by the database."""
import pytest
from sqlalchemy.exc import IntegrityError

from tests.factories import make_entry


def broken_rule(make):
    """Run make; return the name of the constraint that refused it."""
    with pytest.raises(IntegrityError) as caught:
        make()
    return caught.value.orig.diag.constraint_name


def test_one_entry_per_placement_and_week(session):
    first = make_entry(session)
    name = broken_rule(lambda: make_entry(
        session, placement=first.placement))
    assert name == 'entries_one_per_week'
