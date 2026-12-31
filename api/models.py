"""Attachment Logbook: the tables, as Python classes."""
from sqlalchemy import Text
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, registry


class Base(DeclarativeBase):
    # str columns are text, unless a length is given
    registry = registry(type_annotation_map={str: Text})


class StoredFile(Base):
    __tablename__ = 'stored_file'

    name: Mapped[str] = mapped_column(primary_key=True)  # uuid name
    content_type: Mapped[str]
    data: Mapped[bytes]  # BYTEA in PostgreSQL
