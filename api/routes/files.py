"""Attachment Logbook API: /api/files, the uploaded photos."""
from flask import Blueprint, Response
from werkzeug.exceptions import NotFound

from app import db
from models import StoredFile

bp = Blueprint('files', __name__, url_prefix='/api/files')
# no staff_only: an <img> tag cannot send the Authorization header


@bp.get('/<name>')
def get_file(name: str):
    stored = db.session.get(StoredFile, name)
    if stored is None:
        raise NotFound('No such file')
    return Response(stored.data, mimetype=stored.content_type,
                    headers={'Cache-Control': 'public, max-age=86400'})
