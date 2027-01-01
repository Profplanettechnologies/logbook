"""Every ownership rule in PROPOSAL.md: anyone else gets 403."""
import pytest

from models import Entry
from tests.conftest import signed_in
from tests.factories import make_entry, make_user

REFUSED = [  # (who calls, method, path): each one must get 403
    ('supervisor', 'post', '/api/placements/{p}/entries'),
    ('other student', 'post', '/api/placements/{p}/entries'),
    ('other student', 'patch', '/api/entries/{e}'),
    ('other supervisor', 'post', '/api/entries/{e}/approve'),
    ('other supervisor', 'post', '/api/entries/{e}/return'),
    ('other lecturer', 'get', '/api/placements/{p}/entries'),
    ('student', 'get', '/api/placements/summary'),
    ('other student', 'post', '/api/entries/{e}/photo'),
    ('student', 'post', '/api/placements'),
    ('student', 'get', '/api/users'),
]


@pytest.mark.parametrize('who, method, path', REFUSED)
def test_anyone_else_gets_403(app, session, who, method, path):
    entry = make_entry(session)
    placement = entry.placement
    if who.startswith('other '):  # the right role, the wrong person
        user = make_user(session, who.removeprefix('other '))
    else:
        user = getattr(placement, who)
    client = signed_in(app, user)
    url = path.format(p=placement.id, e=entry.id)
    res = getattr(client, method)(url, json={})
    assert res.status_code == 403
    assert 'error' in res.json
    assert session.get(Entry, entry.id).status == 'submitted'
