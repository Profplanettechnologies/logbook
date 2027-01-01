"""Every route in the app: 401 without a token, and a 403 test."""
import re

from tests.test_ownership import REFUSED

PUBLIC = {  # (method, rule) anyone may call without a token
    ('POST', '/api/auth/login'), ('POST', '/api/auth/register'),
    ('GET', '/api/files/<name>'),  # an img tag; the name is the key
    ('GET', '/api/health'), ('GET', '/api/ping'), ('GET', '/api/boom'),
    ('GET', '/static/<path:filename>'),  # Flask's own
}


def every_route(app):  # from Flask's URL map: new routes join in
    for rule in app.url_map.iter_rules():
        for method in rule.methods - {'HEAD', 'OPTIONS'}:
            yield method, rule.rule


def test_every_private_route_answers_401_without_a_token(app, client):
    wrong = []
    for method, rule in every_route(app):
        if (method, rule) in PUBLIC:
            continue
        url = re.sub(r'<[^>]+>', '1', rule)  # <int:entry_id> -> 1
        res = client.open(url, method=method, json={})
        if res.status_code != 401:
            wrong.append(f'{method} {url}: {res.status_code}')
    assert wrong == []


OWN_ROWS = {  # these answer only the caller's own rows: nobody to refuse
    ('GET', '/api/auth/me'), ('POST', '/api/auth/refresh'),
    ('GET', '/api/placements'),
}


def test_every_private_route_has_a_403_test(app):
    tested = {(method.upper(), path.split('?')[0]
               .replace('{p}', '<int:placement_id>')
               .replace('{e}', '<int:entry_id>'))
              for _, method, path in REFUSED}
    untested = [f'{method} {rule}' for method, rule in every_route(app)
                if (method, rule) not in PUBLIC | OWN_ROWS | tested]
    assert sorted(untested) == []
