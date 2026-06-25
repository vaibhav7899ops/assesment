"""Meeting + transcript + action-item API routes."""
from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Query, UploadFile
from sqlalchemy.orm import Session

from .. import crud, schemas
from ..database import get_db

router = APIRouter(prefix="/api/meetings", tags=["meetings"])


@router.get("", response_model=list[schemas.MeetingListItem])
def list_meetings(
    search: str | None = Query(None, description="Match against title/description"),
    participant: str | None = Query(None, description="Filter by participant name"),
    sort: str = Query("recent", pattern="^(recent|oldest|title|duration)$"),
    db: Session = Depends(get_db),
):
    meetings = crud.list_meetings(db, search=search, participant=participant, sort=sort)
    return [crud.meeting_to_list_item(m) for m in meetings]


@router.post("", response_model=schemas.MeetingDetail, status_code=201)
def create_meeting(data: schemas.MeetingCreate, db: Session = Depends(get_db)):
    return crud.create_meeting(db, data)


@router.get("/{meeting_id}", response_model=schemas.MeetingDetail)
def get_meeting(meeting_id: int, db: Session = Depends(get_db)):
    meeting = crud.get_meeting(db, meeting_id)
    if not meeting:
        raise HTTPException(404, "Meeting not found")
    return meeting


@router.patch("/{meeting_id}", response_model=schemas.MeetingDetail)
def update_meeting(
    meeting_id: int, data: schemas.MeetingUpdate, db: Session = Depends(get_db)
):
    meeting = crud.get_meeting(db, meeting_id)
    if not meeting:
        raise HTTPException(404, "Meeting not found")
    return crud.update_meeting(db, meeting, data)


@router.delete("/{meeting_id}", status_code=204)
def delete_meeting(meeting_id: int, db: Session = Depends(get_db)):
    meeting = crud.get_meeting(db, meeting_id)
    if not meeting:
        raise HTTPException(404, "Meeting not found")
    crud.delete_meeting(db, meeting)


# ---------------- Action items (nested under a meeting) ----------------
@router.post("/{meeting_id}/action-items", response_model=schemas.ActionItemOut, status_code=201)
def add_action_item(
    meeting_id: int, data: schemas.ActionItemCreate, db: Session = Depends(get_db)
):
    meeting = crud.get_meeting(db, meeting_id)
    if not meeting:
        raise HTTPException(404, "Meeting not found")
    return crud.add_action_item(db, meeting, data)


@router.patch("/{meeting_id}/action-items/{item_id}", response_model=schemas.ActionItemOut)
def update_action_item(
    meeting_id: int,
    item_id: int,
    data: schemas.ActionItemUpdate,
    db: Session = Depends(get_db),
):
    item = crud.get_action_item(db, item_id)
    if not item or item.meeting_id != meeting_id:
        raise HTTPException(404, "Action item not found")
    return crud.update_action_item(db, item, data)


@router.delete("/{meeting_id}/action-items/{item_id}", status_code=204)
def delete_action_item(meeting_id: int, item_id: int, db: Session = Depends(get_db)):
    item = crud.get_action_item(db, item_id)
    if not item or item.meeting_id != meeting_id:
        raise HTTPException(404, "Action item not found")
    crud.delete_action_item(db, item)


# ---------------- Transcript file upload helper ----------------
@router.post("/upload-transcript", tags=["upload"])
async def upload_transcript(file: UploadFile):
    """Return the raw text of an uploaded transcript file.

    The frontend uses this to pre-fill the create-meeting form; the actual
    parsing happens on create. Kept as a separate endpoint so the upload and
    the create steps stay decoupled.
    """
    raw = await file.read()
    try:
        text = raw.decode("utf-8")
    except UnicodeDecodeError:
        text = raw.decode("latin-1", errors="ignore")
    ext = (file.filename or "").rsplit(".", 1)[-1].lower()
    fmt = ext if ext in {"txt", "vtt", "json"} else "auto"
    return {"filename": file.filename, "format": fmt, "text": text}
