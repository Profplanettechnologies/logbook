import json
import logging
import re
import time
import uuid

import sentry_sdk
from flask import g, request

log = logging.getLogger('app.requests')
SAFE_ID = re.compile(r'[A-Za-z0-9-]{8,64}')


def setup_request_logs(app):
    """Give every request an id and log one JSON line for it."""
    handler = logging.StreamHandler()  # stderr: Render keeps it
    handler.setFormatter(logging.Formatter('%(message)s'))
    log.handlers = [handler]
    log.setLevel(app.config['LOG_LEVEL'])
    log.propagate = False
    app.before_request(start_request)
    app.after_request(finish_request)


def start_request():
    g.start = time.perf_counter()
    sent = (request.headers.get('Rndr-Id')
            or request.headers.get('X-Request-ID', ''))
    # trust an id from outside only if it looks like one
    g.request_id = sent if SAFE_ID.fullmatch(sent) else uuid.uuid4().hex
    sentry_sdk.set_tag('request_id', g.request_id)


def finish_request(response):
    response.headers['X-Request-ID'] = g.request_id
    ms = round((time.perf_counter() - g.start) * 1000)
    level = logging.ERROR if response.status_code >= 500 else logging.INFO
    log.log(level, json.dumps({
        'level': logging.getLevelName(level).lower(),
        'event': 'request',
        'method': request.method,
        'path': request.path,  # no query string: it may hold data
        'status': response.status_code,
        'ms': ms,
        'request_id': g.request_id,
    }))
    return response
