"""Transcript parsing + lightweight insight generation.

Supports three input formats:

* ``txt``  – lines like ``[00:12] Alice: Hello everyone`` or ``Alice: Hello``.
* ``vtt``  – standard WebVTT cue blocks; the speaker may be embedded as
  ``<v Alice>`` or as a ``Alice:`` prefix inside the cue text.
* ``json`` – a list of ``{"speaker", "start", "end", "text"}`` objects.

The insight generator is intentionally heuristic (no real LLM call). It produces
a believable summary, key topics/chapters and action items purely from the
transcript text so the app is fully functional offline.
"""
from __future__ import annotations

import json
import re
from dataclasses import dataclass, field


@dataclass
class ParsedSegment:
    speaker: str
    start_time: float
    end_time: float
    text: str


@dataclass
class ParsedTranscript:
    segments: list[ParsedSegment] = field(default_factory=list)
    speakers: list[str] = field(default_factory=list)

    @property
    def duration(self) -> float:
        return max((s.end_time for s in self.segments), default=0.0)


_TS = r"(?:(\d+):)?(\d{1,2}):(\d{2})(?:[.,](\d{1,3}))?"


def _ts_to_seconds(h, m, s, ms) -> float:
    total = int(m) * 60 + int(s)
    if h:
        total += int(h) * 3600
    if ms:
        total += int(ms.ljust(3, "0")) / 1000
    return float(total)


def detect_format(text: str, declared: str = "auto") -> str:
    if declared and declared != "auto":
        return declared
    stripped = text.strip()
    if stripped.startswith("[") or stripped.startswith("{"):
        try:
            json.loads(stripped)
            return "json"
        except ValueError:
            pass
    if "WEBVTT" in stripped[:20] or "-->" in stripped:
        return "vtt"
    return "txt"


def _parse_json(text: str) -> list[ParsedSegment]:
    data = json.loads(text)
    if isinstance(data, dict):
        data = data.get("segments") or data.get("transcript") or []
    segs: list[ParsedSegment] = []
    for item in data:
        segs.append(
            ParsedSegment(
                speaker=str(item.get("speaker") or item.get("name") or "Speaker").strip(),
                start_time=float(item.get("start") or item.get("start_time") or 0.0),
                end_time=float(item.get("end") or item.get("end_time") or 0.0),
                text=str(item.get("text") or item.get("content") or "").strip(),
            )
        )
    return segs


def _parse_vtt(text: str) -> list[ParsedSegment]:
    segs: list[ParsedSegment] = []
    blocks = re.split(r"\n\s*\n", text.strip())
    cue_re = re.compile(rf"({_TS})\s*-->\s*({_TS})")
    for block in blocks:
        lines = [ln for ln in block.splitlines() if ln.strip()]
        if not lines:
            continue
        time_line = next((ln for ln in lines if "-->" in ln), None)
        if not time_line:
            continue
        m = cue_re.search(time_line)
        if not m:
            continue
        start = _ts_to_seconds(m.group(2), m.group(3), m.group(4), m.group(5))
        end = _ts_to_seconds(m.group(7), m.group(8), m.group(9), m.group(10))
        body = " ".join(ln for ln in lines if "-->" not in ln and ln.upper() != "WEBVTT")
        speaker = "Speaker"
        v = re.search(r"<v\s+([^>]+)>", body)
        if v:
            speaker = v.group(1).strip()
            body = re.sub(r"</?v[^>]*>", "", body).strip()
        elif ":" in body and len(body.split(":", 1)[0]) < 40:
            speaker, body = (p.strip() for p in body.split(":", 1))
        if body:
            segs.append(ParsedSegment(speaker, start, end, body))
    return segs


def _parse_txt(text: str) -> list[ParsedSegment]:
    segs: list[ParsedSegment] = []
    ts_prefix = re.compile(rf"^\[?\s*({_TS})\s*\]?\s*")
    clock = 0.0
    for raw in text.splitlines():
        line = raw.strip()
        if not line:
            continue
        start = clock
        m = ts_prefix.match(line)
        if m:
            start = _ts_to_seconds(m.group(2), m.group(3), m.group(4), m.group(5))
            line = line[m.end():].strip()
        speaker = "Speaker"
        if ":" in line:
            head, rest = line.split(":", 1)
            if 0 < len(head) <= 40 and "\t" not in head:
                speaker, line = head.strip(), rest.strip()
        if not line:
            continue
        # Estimate ~3 words/second of speech for a plausible end time.
        words = max(len(line.split()), 1)
        end = start + max(words / 3.0, 1.5)
        segs.append(ParsedSegment(speaker, start, end, line))
        clock = end
    return segs


def parse_transcript(text: str, declared: str = "auto") -> ParsedTranscript:
    fmt = detect_format(text, declared)
    if fmt == "json":
        segs = _parse_json(text)
    elif fmt == "vtt":
        segs = _parse_vtt(text)
    else:
        segs = _parse_txt(text)

    # Backfill any missing end times sequentially so the player seek bar works.
    for i, seg in enumerate(segs):
        if seg.end_time <= seg.start_time:
            nxt = segs[i + 1].start_time if i + 1 < len(segs) else seg.start_time + 4
            seg.end_time = max(nxt, seg.start_time + 2)

    speakers: list[str] = []
    for seg in segs:
        if seg.speaker not in speakers:
            speakers.append(seg.speaker)
    return ParsedTranscript(segments=segs, speakers=speakers)


# --------------------------------------------------------------------------- #
# Heuristic insight generation (mock "AI")
# --------------------------------------------------------------------------- #
_STOPWORDS = set(
    """a an the and or but so if then this that these those is are was were be been being
    i you he she it we they me him her us them my your his its our their to of in on at for
    with as by from up down out about into over after before just like really very well okay
    ok yeah yes no not do does did done have has had will would can could should may might
    going get got go know think want need make made say said see look come back right thing
    things stuff gonna want let lets us also too much many more most some any what when where
    who how why which there here their they're we're i'm it's that's let's
    sure alright morning afternoon evening great thanks thank today yesterday
    tomorrow guys everyone team hey hello hi yep nope maybe quick start started
    finish finished work working day week month talk talked discuss discussed
    sorry please around bit lot able actually basically literally definitely""".split()
)

_ACTION_RE = re.compile(
    r"\b(i'?ll|we'?ll|i will|we will|let'?s|let us|need to|needs to|should|"
    r"have to|has to|going to|gonna|action item|todo|to-do|follow up|follow-up|"
    r"please|make sure|by (?:monday|tuesday|wednesday|thursday|friday|next week|eod|tomorrow))\b",
    re.IGNORECASE,
)


def _keywords(text: str, limit: int = 8) -> list[str]:
    words = re.findall(r"[a-zA-Z][a-zA-Z'-]{2,}", text.lower())
    freq: dict[str, int] = {}
    for w in words:
        if w in _STOPWORDS or "'" in w:  # skip stopwords and contractions
            continue
        freq[w] = freq.get(w, 0) + 1
    ranked = sorted(freq.items(), key=lambda kv: (-kv[1], kv[0]))
    return [w for w, _ in ranked[:limit]]


def generate_insights(parsed: ParsedTranscript) -> dict:
    segments = parsed.segments
    full_text = " ".join(s.text for s in segments)
    speakers = parsed.speakers

    # ----- Gist + overview -----
    topics = _keywords(full_text, 6)
    topic_phrase = ", ".join(topics[:3]) if topics else "the agenda"
    who = ", ".join(speakers[:3]) + (" and others" if len(speakers) > 3 else "")
    gist = (
        f"{who or 'The team'} discussed {topic_phrase}."
        if segments
        else "No transcript content was provided."
    )
    overview = (
        f"This {round(parsed.duration / 60)}-minute conversation involved "
        f"{len(speakers)} participant(s). The discussion centred on "
        f"{topic_phrase}. Key points were raised by {who or 'attendees'}, "
        f"with several follow-up actions agreed upon."
    )

    # ----- Bullet highlights: pick the longest, most substantive lines -----
    candidates = sorted(
        (s for s in segments if len(s.text.split()) >= 6),
        key=lambda s: len(s.text),
        reverse=True,
    )[:5]
    candidates.sort(key=lambda s: s.start_time)
    bullets = [s.text if len(s.text) <= 180 else s.text[:177] + "..." for s in candidates]

    # ----- Chapters: split the timeline into up to 5 evenly spaced sections -----
    chapters = []
    if segments:
        n_chapters = min(5, max(1, len(segments) // 4))
        per = max(1, len(segments) // n_chapters)
        for ci in range(n_chapters):
            chunk = segments[ci * per : (ci + 1) * per] or [segments[-1]]
            chunk_text = " ".join(s.text for s in chunk)
            kw = _keywords(chunk_text, 3)
            title = (kw[0].title() + (" & " + kw[1].title() if len(kw) > 1 else "")) if kw else "Discussion"
            chapters.append(
                {
                    "title": title,
                    "summary": (chunk_text[:160] + "...") if len(chunk_text) > 160 else chunk_text,
                    "start_time": chunk[0].start_time,
                }
            )

    # ----- Action items -----
    actions = []
    seen: set[str] = set()
    for seg in segments:
        for sentence in re.split(r"(?<=[.!?])\s+", seg.text):
            sentence = sentence.strip()
            if len(sentence.split()) < 3 or sentence.lower() in seen:
                continue
            if _ACTION_RE.search(sentence):
                seen.add(sentence.lower())
                actions.append({"text": sentence, "assignee": seg.speaker})
            if len(actions) >= 6:
                break
        if len(actions) >= 6:
            break

    return {
        "gist": gist,
        "overview": overview,
        "bullets": bullets,
        "chapters": chapters,
        "action_items": actions,
        "topics": topics,
    }
