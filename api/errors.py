"""Attachment Logbook API: one error format for every failure."""
import json

from flask import Flask, g
from pydantic import ValidationError
from sqlalchemy.exc import IntegrityError
from werkzeug.exceptions import (HTTPException, InternalServerError,
                                 RequestEntityTooLarge)

from app import db
from uploads import BadUpload

CONFLICTS: dict[str, tuple[str, str]] = {}  # constraint name: (field, message)


def register_errors(app: Flask) -> None:
    @app.errorhandler(ValidationError)
    def invalid(e: ValidationError):
        details = [{'field': '.'.join(map(str, err['loc'])) or 'body',
                    'message': err['msg']} for err in e.errors()]
        return {'error': 'Invalid input.', 'details': details}, 400

    @app.errorhandler(IntegrityError)
    def conflict(e: IntegrityError):
        db.session.rollback()  # the session is usable again
        name = e.orig.diag.constraint_name
        field, message = CONFLICTS.get(
            name, ('body', f'Refused by {name}'))
        return {'error': message,
                'details': [{'field': field, 'message': message}]}, 409

    @app.errorhandler(BadUpload)
    def bad_upload(e: BadUpload):
        return {'error': 'Invalid upload',
                'details': [{'field': e.field, 'message': str(e)}]}, 400

    @app.errorhandler(RequestEntityTooLarge)
    def too_large(e: RequestEntityTooLarge):
        mb = app.config['MAX_CONTENT_LENGTH'] // (1024 * 1024)
        return {'error': f'Uploads may be up to {mb} MB'}, 413

    @app.errorhandler(InternalServerError)  # a bug: no details
    def server_error(e: InternalServerError):
        return {'error': 'Something went wrong on our side.',
                'request_id': g.request_id}, 500

    @app.errorhandler(HTTPException)
    def http_error(e: HTTPException):
        response = e.get_response()  # keeps headers like Allow
        response.data = json.dumps({'error': e.description})
        response.content_type = 'application/json'
        return response
