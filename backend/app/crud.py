"""Database operations for meetings, transcripts, insights and action items."""
from __future__ import annotations

from datetime import datetime

from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session, selectinload

from . import models, schemas
from .transcript_parser import generate_insights, parse_transcript

# A small palette used to colour participant avatars consistently.
_PALETTE = [
    "#7c5cff", "#ff6b6b", "#22b8cf", "#51cf66", "#fab005",
    "#f06595", "#5c7cfa", "#20c997", "#ff922b", "#845ef7",
]


def color_for(name: str) -> str:
    return _PALETTE[sum(ord(c) for c in name) % len(_PALETTE)]


# --------------------------------------------------------------------------- #
# Meetings
# --------------------------------------------------------------------------- #
def list_meetings(
    db: Session,
    *,
    search: str | None = None,
    participant: str | None = None,
    sort: str = "recent",
) -> list[models.Meeting]:
    stmt = select(models.Meeting).options(
        selectinload(models.Meeting.participants),
        selectinload(models.Meeting.summary),
        selectinload(models.Meeting.action_items),
    )

    if search:
        like = f"%{search.lower()}%"
        stmt = stmt.where(
            or_(
                func.lower(models.Meeting.title).like(like),
                func.lower(models.Meeting.description).like(like),
            )
        )
    if participant:
        like = f"%{participant.lower()}%"
        stmt = stmt.join(models.Meeting.participants).where(
            func.lower(models.Participant.name).like(like)
        )

    if sort == "oldest":
        stmt = stmt.order_by(models.Meeting.meeting_date.asc())
    elif sort == "title":
        stmt = stmt.order_by(func.lower(models.Meeting.title).asc())
    elif sort == "duration":
        stmt = stmt.order_by(models.Meeting.duration_seconds.desc())
    else:  # recent
        stmt = stmt.order_by(models.Meeting.meeting_date.desc())

    return list(db.execute(stmt).unique().scalars().all())


def get_meeting(db: Session, meeting_id: int) -> models.Meeting | None:
    stmt = (
        select(models.Meeting)
        .where(models.Meeting.id == meeting_id)
        .options(
            selectinload(models.Meeting.participants),
            selectinload(models.Meeting.segments),
            selectinload(models.Meeting.summary).selectinload(models.Summary.bullets),
            selectinload(models.Meeting.chapters),
            selectinload(models.Meeting.action_items),
        )
    )
    return db.execute(stmt).unique().scalar_one_or_none()


def _apply_participants(meeting: models.Meeting, participants: list[schemas.ParticipantBase]):
    meeting.participants.clear()
    for p in participants:
        meeting.participants.append(
            models.Participant(
                name=p.name,
                email=p.email,
                avatar_color=p.avatar_color or color_for(p.name),
            )
        )


def create_meeting(db: Session, data: schemas.MeetingCreate) -> models.Meeting:
    meeting = models.Meeting(
        title=data.title,
        description=data.description,
        meeting_date=data.meeting_date or datetime.utcnow(),
        organizer=data.organizer,
        audio_url=data.audio_url,
    )
    _apply_participants(meeting, data.participants)

    parsed = None
    if data.transcript_text.strip():
        parsed = parse_transcript(data.transcript_text, data.transcript_format)
        for i, seg in enumerate(parsed.segments):
            meeting.segments.append(
                models.TranscriptSegment(
                    idx=i,
                    speaker=seg.speaker,
                    start_time=seg.start_time,
                    end_time=seg.end_time,
                    text=seg.text,
                )
            )
        meeting.duration_seconds = int(parsed.duration)

        # Auto-add any speakers not already listed as participants.
        known = {p.name.lower() for p in meeting.participants}
        for sp in parsed.speakers:
            if sp.lower() not in known and sp.lower() != "speaker":
                meeting.participants.append(
                    models.Participant(name=sp, avatar_color=color_for(sp))
                )

    if parsed and data.generate_insights and parsed.segments:
        _attach_insights(meeting, parsed)

    db.add(meeting)
    db.commit()
    db.refresh(meeting)
    return get_meeting(db, meeting.id)


def _attach_insights(meeting: models.Meeting, parsed) -> None:
    insights = generate_insights(parsed)
    summary = models.Summary(gist=insights["gist"], overview=insights["overview"])
    for i, b in enumerate(insights["bullets"]):
        summary.bullets.append(models.SummaryBullet(idx=i, text=b))
    meeting.summary = summary

    for i, ch in enumerate(insights["chapters"]):
        meeting.chapters.append(
            models.Chapter(
                idx=i, title=ch["title"], summary=ch["summary"], start_time=ch["start_time"]
            )
        )
    for i, ai in enumerate(insights["action_items"]):
        meeting.action_items.append(
            models.ActionItem(idx=i, text=ai["text"], assignee=ai["assignee"])
        )


def update_meeting(
    db: Session, meeting: models.Meeting, data: schemas.MeetingUpdate
) -> models.Meeting:
    if data.title is not None:
        meeting.title = data.title
    if data.description is not None:
        meeting.description = data.description
    if data.meeting_date is not None:
        meeting.meeting_date = data.meeting_date
    if data.organizer is not None:
        meeting.organizer = data.organizer
    if data.audio_url is not None:
        meeting.audio_url = data.audio_url
    if data.participants is not None:
        _apply_participants(meeting, data.participants)
    db.commit()
    db.refresh(meeting)
    return get_meeting(db, meeting.id)


def delete_meeting(db: Session, meeting: models.Meeting) -> None:
    db.delete(meeting)
    db.commit()


# --------------------------------------------------------------------------- #
# Action items
# --------------------------------------------------------------------------- #
def add_action_item(
    db: Session, meeting: models.Meeting, data: schemas.ActionItemCreate
) -> models.ActionItem:
    next_idx = (max((a.idx for a in meeting.action_items), default=-1)) + 1
    item = models.ActionItem(
        meeting_id=meeting.id,
        idx=next_idx,
        text=data.text,
        assignee=data.assignee,
        completed=data.completed,
        due_date=data.due_date,
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


def get_action_item(db: Session, item_id: int) -> models.ActionItem | None:
    return db.get(models.ActionItem, item_id)


def update_action_item(
    db: Session, item: models.ActionItem, data: schemas.ActionItemUpdate
) -> models.ActionItem:
    if data.text is not None:
        item.text = data.text
    if data.assignee is not None:
        item.assignee = data.assignee
    if data.completed is not None:
        item.completed = data.completed
    if data.due_date is not None:
        item.due_date = data.due_date
    db.commit()
    db.refresh(item)
    return item


def delete_action_item(db: Session, item: models.ActionItem) -> None:
    db.delete(item)
    db.commit()


def meeting_to_list_item(m: models.Meeting) -> dict:
    return {
        "id": m.id,
        "title": m.title,
        "meeting_date": m.meeting_date,
        "duration_seconds": m.duration_seconds,
        "organizer": m.organizer,
        "participants": m.participants,
        "action_item_count": len(m.action_items),
        "gist": m.summary.gist if m.summary else "",
    }
