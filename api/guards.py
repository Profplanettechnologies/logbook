"""Attachment Logbook API: who is calling, and what they may do."""
from functools import wraps

from flask import abort
from flask_jwt_extended import (JWTManager, current_user,
                                verify_jwt_in_request)

from app import db
from models import Placement, User


def setup_tokens(jwt: JWTManager) -> None:
    @jwt.user_lookup_loader  # current_user is this user
    def load_user(_header: dict, payload: dict) -> User | None:
        return db.session.get(User, int(payload['sub']))

    def refused(message: str):
        return {'error': message}, 401

    jwt.unauthorized_loader(refused)   # no token sent
    jwt.invalid_token_loader(refused)  # damaged, or the wrong kind
    jwt.expired_token_loader(lambda h, p: refused('Token has expired'))
    jwt.user_lookup_error_loader(
        lambda h, p: refused('No such user'))


def role_required(*roles: str):
    """Only users with one of these roles may call the view."""
    def decorator(view):
        @wraps(view)
        def wrapper(*args, **kwargs):
            verify_jwt_in_request()
            if current_user.role not in roles:
                abort(403, f'Needs the {" or ".join(roles)} role')
            return view(*args, **kwargs)
        return wrapper
    return decorator


class NotYours(Exception):  # errors.py answers 403
    pass


PEOPLE = {'student': 'student_id', 'supervisor': 'supervisor_id',
          'lecturer': 'lecturer_id'}


def check_owner(placement: Placement, *who: str) -> None:
    """403 unless the caller is one of who on this placement."""
    ids = [getattr(placement, PEOPLE[w]) for w in who]
    if current_user.id not in ids:
        raise NotYours(f'Only its {" or ".join(who)} can do this')
