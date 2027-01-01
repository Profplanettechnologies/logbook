"""Attachment Logbook API: /api/users, for lecturers only."""
from flask import Blueprint, request
from sqlalchemy import or_, select

from guards import role_required
from models import User
from paging import page_of
from schemas import UserOut, UserQuery, to_json

bp = Blueprint('users', __name__, url_prefix='/api/users')


@bp.get('')
@role_required('lecturer')
def find_people():  # ?role=student&q=fai: a lecturer picks people
    query = UserQuery.model_validate(request.args.to_dict())
    stmt = (select(User).where(User.role == query.role)
            .order_by(User.full_name, User.id))
    if query.q:
        pattern = f'%{query.q}%'
        stmt = stmt.where(or_(User.full_name.ilike(pattern),
                              User.email.ilike(pattern)))
    return page_of(stmt, query, lambda row: to_json(UserOut, row.User))
