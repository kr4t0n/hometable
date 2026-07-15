from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from hometable import schemas
from hometable.database import get_db
from hometable.models import Tag, recipe_tags

router = APIRouter(tags=["tags"])


@router.get("/tags", response_model=list[schemas.TagOut])
def list_tags(db: Session = Depends(get_db)) -> list[schemas.TagOut]:
    """List tags with how many recipes carry each one.

    Ordered most-used first so clients can surface the tags that actually
    partition the cookbook and fold the long tail away — a cookbook full of
    imported recipes accumulates hundreds of one-off ingredient tags, and an
    alphabetical dump makes any "show the top N" cut arbitrary.
    """
    rows = db.execute(
        select(Tag, func.count(recipe_tags.c.recipe_id).label("recipe_count"))
        .outerjoin(recipe_tags, Tag.id == recipe_tags.c.tag_id)
        .group_by(Tag.id)
        .order_by(func.count(recipe_tags.c.recipe_id).desc(), Tag.name)
    ).all()
    return [
        schemas.TagOut(id=tag.id, name=tag.name, kind=tag.kind, recipe_count=count)
        for tag, count in rows
    ]
