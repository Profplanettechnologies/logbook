"""S7: a lecturer picks people by name or email."""
from tests.conftest import signed_in
from tests.factories import make_user


def test_a_lecturer_finds_students_by_name(app, session):
    make_user(session, full_name='Faith Njeri')
    make_user(session, 'supervisor', full_name='Faith Mumo')
    client = signed_in(app, make_user(session, 'lecturer'))
    res = client.get('/api/users?role=student&q=fai')
    assert [u['full_name'] for u in res.json['items']] == ['Faith Njeri']
    assert 'password_hash' not in res.json['items'][0]


def test_only_a_lecturer_sees_the_list(app, session):
    client = signed_in(app, make_user(session))
    assert client.get('/api/users?role=student').status_code == 403


def test_an_underscore_is_a_letter(app, session):
    make_user(session, full_name='Faith Njeri')
    client = signed_in(app, make_user(session, 'lecturer'))
    res = client.get('/api/users?role=student&q=__')
    assert res.json['total'] == 0
