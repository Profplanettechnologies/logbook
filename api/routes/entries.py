"""Attachment Logbook API: /api/entries."""
from flask import Blueprint, request
from flask_jwt_extended import jwt_required

from app import db
from guards import check_owner
from schemas import EntryFix, EntryOut, ReturnIn, to_json
from services import find_entry, review, update_entry
from uploads import save_photo

bp = Blueprint('entries', __name__, url_prefix='/api/entries')


@bp.patch('/<int:entry_id>')
@jwt_required()
def fix(entry_id):  # S3
    entry = find_entry(db.session, entry_id)
    check_owner(entry.placement, 'student')
    data = EntryFix.model_validate(request.get_json())
    update_entry(db.session, entry, **data.model_dump(exclude_none=True))
    db.session.commit()
    return to_json(EntryOut, entry)


@bp.post('/<int:entry_id>/approve')
@jwt_required()
def approve(entry_id):  # S2
    entry = find_entry(db.session, entry_id)
    check_owner(entry.placement, 'supervisor')
    review(db.session, entry, 'approved')
    db.session.commit()
    return to_json(EntryOut, entry)


@bp.post('/<int:entry_id>/return')
@jwt_required()
def send_back(entry_id):  # S2
    entry = find_entry(db.session, entry_id)
    check_owner(entry.placement, 'supervisor')
    data = ReturnIn.model_validate(request.get_json())
    review(db.session, entry, 'returned', data.comment)
    db.session.commit()
    return to_json(EntryOut, entry)


@bp.post('/<int:entry_id>/photo')
@jwt_required()
def add_photo(entry_id):  # S1: Phase 6's save_photo
    entry = find_entry(db.session, entry_id)
    check_owner(entry.placement, 'student')
    name = save_photo(request.files.get('photo'))  # 400 if not a photo
    update_entry(db.session, entry, photo=name)  # 409 if approved
    db.session.commit()
    return to_json(EntryOut, entry), 201
