"""The edge values of an entry, shared with the front end's Zod schema."""
import json
from pathlib import Path

import pytest

from tests.conftest import signed_in
from tests.factories import make_placement

EDGES = json.loads((Path(__file__).parents[2] / 'contract'
                    / 'entry-edges.json').read_text())


@pytest.mark.parametrize('case', EDGES['cases'], ids=str)
def test_the_api_agrees_with_the_contract(app, session, case):
    placement = make_placement(session)
    res = signed_in(app, placement.student).post(
        f'/api/placements/{placement.id}/entries',
        json=EDGES['valid'] | case['change'])
    assert res.status_code == (201 if case['ok'] else 400), res.json
