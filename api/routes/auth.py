"""Attachment Logbook API: /api/auth, accounts and logging in."""
import hashlib

from flask import Blueprint, abort, request
from flask_jwt_extended import (create_access_token,
                                create_refresh_token, current_user,
                                get_current_user, jwt_required,
                                verify_jwt_in_request)
from sqlalchemy import select
from werkzeug.security import (check_password_hash,
                               generate_password_hash)

from app import db, limiter
from models import User
from schemas import LoginIn, RegisterIn, UserOut, to_json

bp = Blueprint('auth', __name__, url_prefix='/api/auth')
# checked for an unknown email
DUMMY_HASH = generate_password_hash('no account has this password')


@bp.post('/register')
def register():
    data = RegisterIn.model_validate(request.get_json())
    verify_jwt_in_request(optional=True)  # a lecturer, or nobody
    caller = get_current_user()  # None without a token
    if data.role != 'student' and (
            caller is None or caller.role != 'lecturer'):
        abort(403, 'Only a lecturer can add a supervisor')
    user = User(email=data.email.lower(), full_name=data.full_name,
                role=data.role)  # never User(**request.json)
    user.set_password(data.password)
    db.session.add(user)
    db.session.commit()  # a taken email: users_email_key, 409
    return to_json(UserOut, user), 201


def tried_email() -> str:  # the account guessed at, as a fingerprint
    body = request.get_json(silent=True)
    email = body.get('email') if isinstance(body, dict) else None
    tidy = str(email or '').strip().lower()
    return hashlib.sha256(tidy.encode()).hexdigest()[:16]


@bp.post('/login')
@limiter.limit('5 per minute', key_func=tried_email,
               deduct_when=lambda res: res.status_code == 401,
               error_message='Too many wrong passwords. Wait a minute.')
def login():
    data = LoginIn.model_validate(request.get_json())
    user = db.session.scalar(
        select(User).where(User.email == data.email.lower()))
    if user is None:
        check_password_hash(DUMMY_HASH, data.password)  # as slow
    if user is None or not user.check_password(data.password):
        abort(401, 'Wrong email or password')  # never say which
    identity = str(user.id)  # the token's subject must be a string
    return {'access_token': create_access_token(identity),
            'refresh_token': create_refresh_token(identity),
            'user': to_json(UserOut, user)}


@bp.post('/refresh')
@jwt_required(refresh=True)
def refresh():
    return {'access_token': create_access_token(str(current_user.id))}


@bp.get('/me')
@jwt_required()
def me():
    return to_json(UserOut, current_user)
