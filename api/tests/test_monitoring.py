"""Attachment Logbook tests: request ids, error tracking and the ping route."""
import sentry_sdk
from sentry_sdk.transport import Transport

from app import create_app


class KeepEvents(Transport):
    """A stand-in for Sentry: keeps events, sends nothing."""

    def __init__(self):
        super().__init__()
        self.events = []

    def capture_envelope(self, envelope):
        for item in envelope.items:
            if item.type == 'event':
                self.events.append(item.payload.json)


def test_every_answer_has_a_request_id(client):
    res = client.get('/api/health')
    assert len(res.headers['X-Request-ID']) == 32


def test_a_safe_id_is_kept(client):
    res = client.get('/api/health', headers={'X-Request-ID': 'abc-12345'})
    assert res.headers['X-Request-ID'] == 'abc-12345'


def test_an_unsafe_id_is_replaced(client):
    res = client.get('/api/health', headers={'X-Request-ID': 'no spaces!'})
    assert len(res.headers['X-Request-ID']) == 32


def test_a_bug_reaches_sentry_without_personal_data(monkeypatch):
    monkeypatch.setenv('SENTRY_DSN', 'https://key@o0.ingest.sentry.io/0')
    client = create_app().test_client()
    kept = KeepEvents()
    sentry_sdk.get_client().transport = kept
    res = client.get('/api/boom?phone=0712345678',
                     headers={'Authorization': 'Bearer secret-token'})
    sentry_sdk.flush()
    [event] = kept.events
    assert event['tags']['request_id'] == res.json['request_id']
    assert '0712345678' not in str(event)
    assert 'secret-token' not in str(event)


def test_ping_works_without_the_database():
    app = create_app({
        'SQLALCHEMY_DATABASE_URI': 'postgresql+psycopg://you@127.0.0.1:1/x'})
    client = app.test_client()
    assert client.get('/api/ping').status_code == 200
    assert client.get('/api/health').status_code == 500


def test_ping_names_the_live_commit(client, monkeypatch):
    monkeypatch.setenv('RENDER_GIT_COMMIT', 'abc123')
    res = client.get('/api/ping')
    assert res.json == {'status': 'ok', 'commit': 'abc123'}
