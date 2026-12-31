from app import create_app


def test_every_response_has_safety_headers(client):
    res = client.get('/api/health')
    assert res.headers['X-Content-Type-Options'] == 'nosniff'
    assert res.headers['X-Frame-Options'] == 'DENY'
    assert 'Strict-Transport-Security' not in res.headers


def test_hsts_is_on_when_it_is_set():
    client = create_app({'HSTS_SECONDS': 300}).test_client()
    res = client.get('/api/nothing')
    assert res.headers['Strict-Transport-Security'] == 'max-age=300'
