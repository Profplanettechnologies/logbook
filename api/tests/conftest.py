"""Attachment Logbook tests: fixtures every test file can use."""
import os

import pytest
from sqlalchemy import make_url
from sqlalchemy.orm import scoped_session, sessionmaker

from app import create_app, db

TEST_URL = os.environ.get('TEST_DATABASE_URL', '')
NAME = make_url(TEST_URL).database if TEST_URL else None
if not (NAME or '').endswith('_test'):  # never the real one
    pytest.exit('TEST_DATABASE_URL must name a ..._test database')
os.environ['DATABASE_URL'] = TEST_URL  # any app made here uses it


@pytest.fixture(scope='session')
def app():
    return create_app({'TESTING': True,
                       'SQLALCHEMY_DATABASE_URI': TEST_URL,
                       'JWT_SECRET_KEY': 'test-only-' + 'k' * 32})


@pytest.fixture
def session(app):
    with app.app_context():
        connection = db.engine.connect()
    outer = connection.begin()  # the test's own transaction
    make = sessionmaker(bind=connection,
                        join_transaction_mode='create_savepoint')
    real = db.session
    db.session = scoped_session(make)  # requests use the connection
    test_session = make()  # the test's own session
    yield test_session
    test_session.close()  # after the test, pass or fail
    db.session = real
    outer.rollback()  # nothing the test did is kept
    connection.close()


@pytest.fixture
def client(app, session):
    return app.test_client()
