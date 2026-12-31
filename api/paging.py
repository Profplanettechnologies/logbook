"""Attachment Logbook API: one page of any select(), with the total."""
from math import ceil

from sqlalchemy import Select, func, select

from app import db
from schemas import PageQuery


def page_of(stmt: Select, query: PageQuery, to_json) -> dict:
    count = select(func.count()).select_from(stmt.subquery())
    total = db.session.scalar(count)
    rows = db.session.execute(
        stmt.limit(query.per_page)
        .offset((query.page - 1) * query.per_page))
    return {
        'items': [to_json(row) for row in rows],
        'page': query.page,
        'per_page': query.per_page,
        'total': total,
        'pages': ceil(total / query.per_page),
    }
