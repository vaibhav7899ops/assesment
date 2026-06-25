"""Pydantic request/response schemas."""
from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field


# ---------- Participants ----------
class ParticipantBase(BaseModel):
    name: str
    email: str = ""
    avatar_color: str = "#7c5cff"


class ParticipantOut(ParticipantBase):
    model_config = ConfigDict(from_attributes=True)
    id: int


# ---------- Transcript ----------
class SegmentBase(BaseModel):
    speaker: str = "Speaker"
    start_time: float = 0.0
    end_time: float = 0.0
    text: str = ""


class SegmentOut(SegmentBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    idx: int


# ---------- Summary ----------
class SummaryBulletOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    idx: int
    text: str


class SummaryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    gist: str
    overview: str
    generated_at: datetime
    bullets: list[SummaryBulletOut] = []


# ---------- Chapters ----------
class ChapterOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    idx: int
    title: str
    summary: str
    start_time: float


# ---------- Action items ----------
class ActionItemBase(BaseModel):
    text: str
    assignee: str = ""
    completed: bool = False
    due_date: Optional[datetime] = None


class ActionItemCreate(ActionItemBase):
    pass


class ActionItemUpdate(BaseModel):
    text: Optional[str] = None
    assignee: Optional[str] = None
    completed: Optional[bool] = None
    due_date: Optional[datetime] = None


class ActionItemOut(ActionItemBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    idx: int
    created_at: datetime


# ---------- Meetings ----------
class MeetingListItem(BaseModel):
    """Lightweight shape used by the dashboard list."""

    model_config = ConfigDict(from_attributes=True)
    id: int
    title: str
    meeting_date: datetime
    duration_seconds: int
    organizer: str
    participants: list[ParticipantOut] = []
    action_item_count: int = 0
    gist: str = ""


class MeetingDetail(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    title: str
    description: str
    meeting_date: datetime
    duration_seconds: int
    organizer: str
    audio_url: str
    created_at: datetime
    updated_at: datetime
    participants: list[ParticipantOut] = []
    segments: list[SegmentOut] = []
    summary: Optional[SummaryOut] = None
    chapters: list[ChapterOut] = []
    action_items: list[ActionItemOut] = []


class MeetingCreate(BaseModel):
    title: str = Field(min_length=1)
    description: str = ""
    meeting_date: Optional[datetime] = None
    organizer: str = ""
    audio_url: str = ""
    participants: list[ParticipantBase] = []
    # Raw transcript text (plain "Speaker: text" lines, VTT, or JSON string).
    transcript_text: str = ""
    transcript_format: str = "auto"  # auto | txt | vtt | json
    # If true, derive a summary / chapters / action items from the transcript.
    generate_insights: bool = True


class MeetingUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    meeting_date: Optional[datetime] = None
    organizer: Optional[str] = None
    audio_url: Optional[str] = None
    participants: Optional[list[ParticipantBase]] = None


# ---------- Misc ----------
class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    email: str
    avatar_color: str
