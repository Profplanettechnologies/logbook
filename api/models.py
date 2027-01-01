"""Attachment Logbook: the tables, as Python classes."""
from datetime import date

from sqlalchemy import (CheckConstraint, ForeignKey, Identity, Index,
                        Text, UniqueConstraint)
from sqlalchemy.orm import (DeclarativeBase, Mapped, mapped_column,
                            registry, relationship)
from werkzeug.security import (check_password_hash,
                               generate_password_hash)


class Base(DeclarativeBase):
    # str columns are text, unless a length is given
    registry = registry(type_annotation_map={str: Text})


class StoredFile(Base):
    __tablename__ = 'stored_file'

    name: Mapped[str] = mapped_column(primary_key=True)  # uuid name
    content_type: Mapped[str]
    data: Mapped[bytes]  # BYTEA in PostgreSQL


class User(Base):
    __tablename__ = 'users'
    __table_args__ = (
        UniqueConstraint('email', name='users_email_key'),
        CheckConstraint('email = lower(email)',
                        name='users_email_lowercase'),
        CheckConstraint(
            "role IN ('student', 'supervisor', 'lecturer')",
            name='users_role_known'),
        Index('users_search_idx', 'full_name', 'email',
              postgresql_using='gin',
              postgresql_ops={'full_name': 'gin_trgm_ops',
                              'email': 'gin_trgm_ops'}),
    )

    id: Mapped[int] = mapped_column(
        Identity(always=True), primary_key=True)
    email: Mapped[str]
    full_name: Mapped[str]
    role: Mapped[str]
    password_hash: Mapped[str]  # Phase 6's scrypt hash

    def set_password(self, password: str) -> None:
        self.password_hash = generate_password_hash(password)

    def check_password(self, password: str) -> bool:
        return check_password_hash(self.password_hash, password)


class Placement(Base):
    __tablename__ = 'placements'
    __table_args__ = (
        CheckConstraint('ends_on > starts_on',
                        name='placements_dates_in_order'),
    )

    id: Mapped[int] = mapped_column(
        Identity(always=True), primary_key=True)
    student_id: Mapped[int] = mapped_column(
        ForeignKey('users.id'), index=True)
    supervisor_id: Mapped[int] = mapped_column(
        ForeignKey('users.id'), index=True)
    lecturer_id: Mapped[int] = mapped_column(
        ForeignKey('users.id'), index=True)
    workplace: Mapped[str]
    starts_on: Mapped[date]
    ends_on: Mapped[date]

    # three links to users: name the column each one uses
    student: Mapped[User] = relationship(foreign_keys=[student_id])
    supervisor: Mapped[User] = relationship(
        foreign_keys=[supervisor_id])
    lecturer: Mapped[User] = relationship(foreign_keys=[lecturer_id])
    entries: Mapped[list['Entry']] = relationship(
        back_populates='placement', order_by='Entry.week_starting')


class Entry(Base):
    __tablename__ = 'entries'
    __table_args__ = (
        UniqueConstraint('placement_id', 'week_starting',
                         name='entries_one_per_week'),
        CheckConstraint('hours BETWEEN 0 AND 60',
                        name='entries_hours_range'),
        CheckConstraint(
            "status IN ('submitted', 'returned', 'approved')",
            name='entries_status_known'),
        CheckConstraint('extract(isodow FROM week_starting) = 1',
                        name='entries_week_is_monday'),
        CheckConstraint("status <> 'returned' OR comment IS NOT NULL",
                        name='entries_return_has_comment'),
    )

    id: Mapped[int] = mapped_column(
        Identity(always=True), primary_key=True)
    placement_id: Mapped[int] = mapped_column(
        ForeignKey('placements.id'))
    week_starting: Mapped[date]
    tasks: Mapped[str]
    skills: Mapped[str]
    hours: Mapped[int]
    status: Mapped[str] = mapped_column(
        default='submitted', server_default='submitted')
    photo: Mapped[str | None] = mapped_column(  # a stored_file name
        ForeignKey('stored_file.name', ondelete='SET NULL'))
    comment: Mapped[str | None]  # the supervisor's, when returned

    placement: Mapped[Placement] = relationship(
        back_populates='entries')
