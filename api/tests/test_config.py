"""Attachment Logbook tests: settings read from the environment."""
import pytest

from app import create_app


def test_sql_echo_comes_from_the_environment(monkeypatch):
    monkeypatch.setenv('SQL_ECHO', '1')  # undone after this test
    assert create_app().config['SQLALCHEMY_ECHO'] is True


def test_no_database_url_stops_the_app(monkeypatch):
    monkeypatch.delenv('DATABASE_URL')
    with pytest.raises(RuntimeError, match='SQLALCHEMY_DATABASE_URI'):
        create_app()
