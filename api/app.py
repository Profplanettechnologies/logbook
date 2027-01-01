"""Attachment Logbook API: the Flask application factory."""
import os
import re
import secrets
from datetime import timedelta

import sentry_sdk
from dotenv import load_dotenv
from flask import Flask, current_app
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
from flask_migrate import Migrate
from flask_sqlalchemy import SQLAlchemy
from sentry_sdk.integrations.logging import ignore_logger
from sqlalchemy import text

from logs import setup_request_logs
from models import Base

if os.environ.get('APP_ENV', 'development') == 'development':
    load_dotenv()  # .env: on laptops only

db = SQLAlchemy(model_class=Base)  # reuses the Day 1 Base
migrate = Migrate()
jwt = JWTManager()
limiter = Limiter(get_remote_address, headers_enabled=True)

REQUIRED_IN_PRODUCTION = ('SECRET_KEY', 'JWT_SECRET_KEY', 'DATABASE_URL')


ENVIRONMENTS = ('development', 'preview', 'production')


def app_env():
    env = os.environ.get('APP_ENV', 'development')
    if env not in ENVIRONMENTS:
        raise RuntimeError(f'Unknown APP_ENV: {env}')
    return env


def check_production_settings():
    if app_env() == 'development':
        return  # previews need real secrets too
    missing = [k for k in REQUIRED_IN_PRODUCTION
               if not os.environ.get(k)]
    if missing:
        raise RuntimeError('Missing settings: ' + ', '.join(missing))


def init_sentry():
    dsn = os.environ.get('SENTRY_DSN')
    if not dsn:
        return  # no DSN: Sentry stays off
    sentry_sdk.init(
        dsn=dsn,
        environment=app_env(),
        release=os.environ.get('RENDER_GIT_COMMIT'),
        data_collection={
            'user_info': False,  # no user ids, emails or IPs
            'cookies': {'mode': 'off'},
            'http_headers': {'request': {'mode': 'off'}},
            'http_bodies': [],  # no request bodies
            'url_query_params': {'mode': 'off'},  # no ?phone=...
            'stack_frame_variables': False,  # no values in your code
        },
    )
    ignore_logger('app.requests')  # request lines are not errors


def database_url() -> str | None:
    url = os.environ.get('DATABASE_URL')
    for prefix in ('postgres://', 'postgresql://'):
        if url and url.startswith(prefix):
            # name the psycopg 3 driver for SQLAlchemy
            return 'postgresql+psycopg://' + url[len(prefix):]
    return url  # None: create_app still stops


def cors_origins() -> list[str | re.Pattern]:
    """Exact origins, plus one optional pattern for preview deploys."""
    raw = os.environ.get('CORS_ORIGINS', 'http://localhost:5173')
    origins: list[str | re.Pattern] = [
        o.strip() for o in raw.split(',') if o.strip()]
    pattern = os.environ.get('CORS_PREVIEW_PATTERN')
    if pattern:
        origins.append(re.compile(pattern))
    return origins


def add_security_headers(response):
    """Add safety headers to every response before it is sent."""
    h = response.headers
    h['X-Content-Type-Options'] = 'nosniff'
    h['X-Frame-Options'] = 'DENY'
    h['Referrer-Policy'] = 'strict-origin-when-cross-origin'
    seconds = current_app.config['HSTS_SECONDS']
    if seconds:
        h['Strict-Transport-Security'] = f'max-age={seconds}'
    return response


def create_app(test_config: dict | None = None) -> Flask:
    check_production_settings()
    init_sentry()
    app = Flask(__name__)
    app.config.from_mapping(
        APP_ENV=app_env(),
        SECRET_KEY=os.environ.get('SECRET_KEY', 'dev-only-not-secret'),
        SQLALCHEMY_DATABASE_URI=database_url(),
        SQLALCHEMY_ENGINE_OPTIONS={'pool_pre_ping': True},
        SQLALCHEMY_ECHO=os.environ.get('SQL_ECHO') == '1',
        HSTS_SECONDS=int(os.environ.get('HSTS_SECONDS', '0')),
        LOG_LEVEL=os.environ.get('LOG_LEVEL', 'INFO'),
        # memory:// counts in each gunicorn worker
        RATELIMIT_STORAGE_URI=os.environ.get(
            'RATELIMIT_STORAGE_URI', 'memory://'),
    )
    app.config['JWT_SECRET_KEY'] = os.environ.get('JWT_SECRET_KEY')
    app.config['JWT_TOKEN_LOCATION'] = ['headers']  # never cookies
    app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(
        seconds=int(os.environ.get('ACCESS_TOKEN_SECONDS', '900')))
    app.config['JWT_REFRESH_TOKEN_EXPIRES'] = timedelta(hours=12)
    app.config['MAX_CONTENT_LENGTH'] = 2 * 1024 * 1024  # 2 MB
    if test_config is not None:
        app.config.update(test_config)  # the caller's settings win
    if not app.config['JWT_SECRET_KEY']:  # else SECRET_KEY signs
        app.logger.warning('JWT_SECRET_KEY is not set: using a random '
                           'key, so logins end when Flask restarts')
        app.config['JWT_SECRET_KEY'] = secrets.token_hex(32)
    CORS(app, origins=cors_origins())
    app.after_request(add_security_headers)
    setup_request_logs(app)
    db.init_app(app)
    migrate.init_app(app, db)  # adds the flask db commands
    jwt.init_app(app)
    limiter.init_app(app)

    # imported here: these modules import db from this file
    from errors import register_errors
    from guards import setup_tokens
    from routes import auth, entries, files, placements, users
    register_errors(app)
    setup_tokens(jwt)
    for module in (auth, files, placements, entries, users):
        app.register_blueprint(module.bp)

    @app.get('/api/health')
    def health():
        db.session.execute(text('SELECT 1'))  # database reachable?
        return {'status': 'ok', 'env': app.config['APP_ENV']}

    @app.get('/api/ping')
    def ping():
        # no database: cheap to call often. The commit tells CI
        # which version is live (Render sets RENDER_GIT_COMMIT).
        commit = os.environ.get('RENDER_GIT_COMMIT', 'local')
        return {'status': 'ok', 'commit': commit}

    if app.config['APP_ENV'] != 'production':
        @app.get('/api/boom')
        def boom():
            return {'result': 1 / 0}  # a planted bug

    return app
