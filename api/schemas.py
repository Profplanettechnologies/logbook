"""Attachment Logbook API: the shapes of what comes in and goes out."""
from pydantic import BaseModel, ConfigDict, Field


class In(BaseModel):
    model_config = ConfigDict(extra='forbid')  # unknown keys: 400


class Out(BaseModel):
    model_config = ConfigDict(from_attributes=True)  # read objects


class PageQuery(In):
    page: int = Field(1, ge=1)
    per_page: int = Field(20, ge=1, le=100)
