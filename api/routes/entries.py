"""Attachment Logbook API: /api/entries."""
from flask import Blueprint, request
from flask_jwt_extended import jwt_required

from app import db
from guards import check_owner
from schemas import EntryOut, to_json
from services import find_entry, update_entry
from uploads import save_photo

bp = Blueprint('entries', __name__, url_prefix='/api/entries')


@bp.post('/<int:entry_id>/photo')
@jwt_required()
def add_photo(entry_id):  # S1: Phase 6's save_photo
    entry = find_entry(db.session, entry_id)
    check_owner(entry.placement, 'student')
    name = save_photo(request.files.get('photo'))  # 400 if not a photo
    update_entry(db.session, entry, photo=name)  # 409 if approved
    db.session.commit()
    return to_json(EntryOut, entry), 201
