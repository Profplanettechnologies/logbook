"""Attachment Logbook API: /api/placements."""
from flask import Blueprint, request
from flask_jwt_extended import current_user
from sqlalchemy import func, select

from app import db
from guards import role_required
from models import Entry, Placement, User
from schemas import PlacementIn, PlacementOut, to_json
from services import create_placement, find_user

bp = Blueprint('placements', __name__, url_prefix='/api/placements')


@bp.post('')
@role_required('lecturer')
def new_placement():  # S7: the caller is its lecturer
    data = PlacementIn.model_validate(request.get_json())
    placement = create_placement(
        db.session, lecturer=current_user,
        student=find_user(db.session, data.student_id, 'student_id'),
        supervisor=find_user(db.session, data.supervisor_id,
                             'supervisor_id'),
        workplace=data.workplace, starts_on=data.starts_on,
        ends_on=data.ends_on)
    db.session.commit()
    return to_json(PlacementOut, placement), 201


@bp.get('/summary')
@role_required('lecturer')
def summary():  # S4: counted, never stored
    def count(status: str):
        return func.count(Entry.id).filter(Entry.status == status)

    rows = db.session.execute(
        select(Placement, User.full_name, count('submitted'),
               count('returned'), count('approved'))
        .join(Placement.student)
        .outerjoin(Placement.entries)  # no entries yet: 0
        .where(Placement.lecturer_id == current_user.id)
        .group_by(Placement.id, User.id)
        .order_by(User.full_name, Placement.id))
    return {'items': [
        {'placement_id': p.id, 'student': name,
         'workplace': p.workplace, 'submitted': waiting,
         'returned': returned, 'approved': approved}
        for p, name, waiting, returned, approved in rows]}
