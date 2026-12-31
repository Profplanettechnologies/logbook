"""Attachment Logbook API: the shapes of what comes in and goes out."""
from datetime import date
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class In(BaseModel):
    model_config = ConfigDict(extra='forbid')  # unknown keys: 400


class Out(BaseModel):
    model_config = ConfigDict(from_attributes=True)  # read objects


def to_json(model: type[Out], obj) -> dict:
    return model.model_validate(obj).model_dump(mode='json')


class PageQuery(In):
    page: int = Field(1, ge=1)
    per_page: int = Field(20, ge=1, le=100)


class LoginIn(In):
    email: str = Field(min_length=3)
    password: str = Field(min_length=1)


class RegisterIn(In):
    email: str = Field(pattern=r'^[^@\s]+@[^@\s]+\.[^@\s]+$')
    full_name: str = Field(min_length=3, max_length=100)
    password: str = Field(min_length=12)
    role: Literal['student', 'supervisor'] = 'student'


class UserOut(Out):  # never password_hash
    id: int
    email: str
    full_name: str
    role: str


class PlacementIn(In):
    student_id: int
    supervisor_id: int
    workplace: str = Field(min_length=3)
    starts_on: date
    ends_on: date


class PlacementQuery(PageQuery):
    q: str | None = Field(None, min_length=2)


class PersonOut(Out):
    id: int
    full_name: str


class PlacementOut(Out):
    id: int
    student: PersonOut
    supervisor: PersonOut
    lecturer: PersonOut
    workplace: str
    starts_on: date
    ends_on: date
