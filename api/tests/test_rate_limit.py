"""Wrong passwords: five a minute for each account, then 429."""
from tests.factories import make_user


def wrong_try(client, email):
    return client.post('/api/auth/login',
                       json={'email': email, 'password': 'not-this-one'})


def test_the_sixth_wrong_password_waits(client, session):
    dennis, faith = make_user(session), make_user(session)
    for _ in range(5):
        assert wrong_try(client, dennis.email).status_code == 401
    res = wrong_try(client, dennis.email)
    assert res.status_code == 429
    assert res.json['error'].startswith('Too many wrong passwords')
    assert 0 < int(res.headers['Retry-After']) <= 60
    # another account is not locked out
    assert wrong_try(client, faith.email).status_code == 401
