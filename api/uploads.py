"""Attachment Logbook API: checking and saving uploaded photos."""
import uuid

from werkzeug.datastructures import FileStorage

from app import db
from models import StoredFile

KINDS = {  # a file type's first bytes: the extension we give it
    b'\xff\xd8\xff': 'jpg',
    b'\x89PNG\r\n\x1a\n': 'png',
}
TYPES = {'jpg': 'image/jpeg', 'png': 'image/png'}  # for browsers


class BadUpload(Exception):  # errors.py answers 400
    def __init__(self, field: str, message: str):
        super().__init__(message)
        self.field = field


def kind_of(file: FileStorage) -> str | None:
    head = file.stream.read(8)  # the longest signature is 8 bytes
    file.stream.seek(0)  # back to the start, or save() cuts it
    for magic, kind in KINDS.items():
        if head.startswith(magic):
            return kind
    return None


def save_photo(file: FileStorage | None) -> str:  # the new name
    if file is None or file.filename == '':
        raise BadUpload('photo', 'Choose a photo to upload')
    kind = kind_of(file)
    if kind is None:
        raise BadUpload('photo', 'Send a JPEG or PNG photo')
    name = f'{uuid.uuid4().hex}.{kind}'  # never the phone's name
    db.session.add(StoredFile(name=name, content_type=TYPES[kind],
                              data=file.read()))  # the route commits
    return name
