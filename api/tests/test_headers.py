import pytest

from app import create_app


@pytest.mark.parametrize('method, path, status', [
    ('get', '/api/health', 200),
    ('get', '/api/nothing', 404),
    ('get', '/api/placements', 401),
    ('post', '/api/auth/register', 400),
])
def test_every_response_has_safety_headers(client, method, path, status):
    res = getattr(client, method)(path, **(
        {'json': {}} if method == 'post' else {}))
    assert res.status_code == status
    assert res.headers['X-Content-Type-Options'] == 'nosniff'
    assert res.headers['X-Frame-Options'] == 'DENY'
    assert res.headers['Referrer-Policy'] == (
        'strict-origin-when-cross-origin')
    assert 'Strict-Transport-Security' not in res.headers


def test_hsts_is_on_when_it_is_set():
    client = create_app({'HSTS_SECONDS': 300}).test_client()
    res = client.get('/api/nothing')
    assert res.headers['Strict-Transport-Security'] == 'max-age=300'
