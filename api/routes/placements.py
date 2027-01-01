"""Attachment Logbook API: /api/placements."""
from flask import Blueprint, request
from flask_jwt_extended import current_user, jwt_required
from sqlalchemy import func, or_, select
from sqlalchemy.orm import joinedload, selectinload

from app import db
from guards import check_owner, role_required
from models import Entry, Placement, User
from paging import page_of
from schemas import (EntryIn, EntryOut, PlacementIn, PlacementOut,
                     PlacementQuery, to_json)
from services import (add_entry, create_placement, find_placement,
                      find_user)

bp = Blueprint('placements', __name__, url_prefix='/api/placements')


@bp.get('')
@jwt_required()
def my_placements():  # S4, S5: only rows you are part of
    query = PlacementQuery.model_validate(request.args.to_dict())
    me = current_user.id
    stmt = (select(Placement).join(Placement.student)
            .where(or_(Placement.student_id == me,
                       Placement.supervisor_id == me,
                       Placement.lecturer_id == me))
            .options(joinedload(Placement.student),  # no N+1
                     joinedload(Placement.supervisor),
                     joinedload(Placement.lecturer))
            .order_by(User.full_name, Placement.id))
    if query.q:
        stmt = stmt.where(or_(
            User.full_name.icontains(query.q, autoescape=True),
            Placement.workplace.icontains(query.q, autoescape=True)))
    return page_of(stmt, query,
                   lambda row: to_json(PlacementOut, row.Placement))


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


@bp.get('/<int:placement_id>/entries')
@jwt_required()
def entries_of(placement_id):  # S2, S6: about 26 weeks, so no pages
    placement = find_placement(
        db.session, placement_id,
        joinedload(Placement.student), joinedload(Placement.supervisor),
        joinedload(Placement.lecturer),  # one row each: a JOIN
        selectinload(Placement.entries))  # a list: one IN query
    check_owner(placement, 'student', 'supervisor', 'lecturer')
    return {'placement': to_json(PlacementOut, placement),
            'items': [to_json(EntryOut, e) for e in placement.entries]}


@bp.post('/<int:placement_id>/entries')
@jwt_required()
def new_entry(placement_id):  # S1
    placement = find_placement(db.session, placement_id)
    check_owner(placement, 'student')  # before reading the body
    data = EntryIn.model_validate(request.get_json())
    entry = add_entry(db.session, placement, **data.model_dump())
    db.session.commit()
    return to_json(EntryOut, entry), 201
