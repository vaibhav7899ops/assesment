# Fireflies Clone — Meeting Notes & Transcription Platform

A functional clone of the Fireflies.ai meeting assistant. Browse a library of
meetings, view interactive transcripts with speaker labels and timestamps, read
AI-style summaries / action items / chapters, search within and across
transcripts, and manage meetings end to end. Real speech-to-text is out of
scope — transcripts are seeded or parsed from uploaded/pasted text, and
summaries, chapters and action items are derived from that text.

- **Frontend:** Next.js 14 (App Router) + TypeScript + Tailwind CSS, Node 20
- **Backend:** FastAPI + SQLAlchemy 2.0, Python 3.12/3.13
- **Database:** SQLite

## Live demo

- **App (frontend):** https://assesment-azure-alpha.vercel.app
- **API (backend):** https://fireflies-clone-api.onrender.com (`/docs` for Swagger UI)

> The backend runs on a free Render tier and sleeps after ~15 min idle, so the
> first request may take ~30–60s to wake. Deployment steps are in [`DEPLOY.md`](./DEPLOY.md).

## Project layout

```
backend/    FastAPI app (app/main.py is the entrypoint)
frontend/   Next.js app
```

## Running it locally

Run the backend and frontend in two separate terminals.

### 1. Backend (port 8000)

```bash
cd backend
python3 -m venv .venv && source .venv/bin/activate   # first time only
pip install -r requirements.txt                      # first time only
uvicorn app.main:app --reload --port 8000
```

On first boot it creates the SQLite database, the tables, and seeds 5 sample
meetings automatically. API docs are available at http://localhost:8000/docs.

### 2. Frontend (port 3000)

```bash
cd frontend
npm install            # first time only
npm run dev
```

Open http://localhost:3000. The frontend reads the backend URL from
`.env.local` (`NEXT_PUBLIC_API_URL`, defaults to `http://localhost:8000`).

## Features

- **Meetings library / dashboard** — list with title, date, duration and
  participants; search and filter by title/date/participant; sort by recency,
  age, title or duration; aggregate stats; sidebar navigation.
- **Meeting / transcript detail** — interactive transcript with speaker labels
  and timestamps; media player with a seek bar, play/pause, ±10s skip and
  playback speed. Clicking a transcript line seeks the player; as the player
  advances, the active line highlights and auto-scrolls into view. In-transcript
  search highlights matches and shows a match count.
- **AI summary & notes** — one-line gist, paragraph overview, bullet summary,
  extracted action items, and key-topic chapters that seek the player.
- **Meeting management (CRUD)** — create by pasting transcript text or uploading
  a `.txt` / `.vtt` / `.json` file (or a metadata-only form); edit metadata and
  participants; delete; add / edit / complete / delete action items. Everything
  persists in SQLite.
- **Fireflies experience** — library + detail layout, transcript/summary panels,
  modals, toasts, settings and integrations placeholders ("Coming Soon").
- **Bonus** — global search across all meetings, export transcript (`.txt`) and
  summary (`.md`), and dark mode.

## Architecture overview

```
┌─────────────────────────────┐         HTTP/JSON          ┌──────────────────────────────┐
│        Next.js (App Router)  │  ───────────────────────►  │           FastAPI            │
│  - Server-rendered pages     │                            │  routers/  → request layer   │
│  - Client components for the │  ◄───────────────────────  │  crud.py   → DB operations   │
│    player, transcript, forms │      JSON responses        │  schemas.py→ Pydantic I/O    │
│  - lib/api.ts (fetch client) │                            │  models.py → SQLAlchemy ORM  │
└─────────────────────────────┘                            │  transcript_parser.py        │
                                                            │  seed.py   → sample data     │
                                                            └───────────────┬──────────────┘
                                                                            │ SQLAlchemy
                                                                            ▼
                                                                     ┌─────────────┐
                                                                     │   SQLite    │
                                                                     └─────────────┘
```

**Backend** is layered for separation of concerns:
- `routers/meetings.py` — HTTP routing and validation only.
- `crud.py` — all database reads/writes; the only layer that touches the ORM session.
- `schemas.py` — Pydantic request/response models (decoupled from ORM models).
- `models.py` — SQLAlchemy ORM models and relationships.
- `transcript_parser.py` — parses pasted/uploaded transcripts (timestamped lines,
  `.vtt`, `.json`) into speaker segments and derives summary/chapters/action items.
- `seed.py` — idempotent seeding (runs only when the DB is empty).
- Tables are created and seeded on startup via the FastAPI `lifespan` hook.

**Frontend** uses the App Router with route segments under `app/` (`/`,
`/meetings`, `/meetings/[id]`, `/upload`, `/search`, `/settings`,
`/integrations`). Reusable UI lives in `components/`, with a typed fetch client
in `lib/api.ts`, shared types in `lib/types.ts`, and toast/theme React context
providers. The media player and transcript share a single `currentTime` state in
the detail page, which is what makes transcript↔player seeking bidirectional. A
real `<audio>` element is used when an `audio_url` is present; otherwise it falls
back to a simulated playback clock so the seek bar still works.

## Database schema

SQLite via SQLAlchemy. One default `users` row owns everything (auth is out of
scope). All meeting-owned tables cascade-delete with their meeting.

```
users
  id, name, email (unique), avatar_color, created_at

meetings
  id, title (idx), description, meeting_date (idx), duration_seconds,
  organizer, audio_url, created_at, updated_at
    │
    ├─1:N─ participants        (id, meeting_id→meetings, name, email, avatar_color)
    │
    ├─1:N─ transcript_segments (id, meeting_id→meetings, idx, speaker,
    │                           start_time, end_time, text)
    │
    ├─1:1─ summaries           (id, meeting_id→meetings [unique], gist, overview,
    │         │                 generated_at)
    │         └─1:N─ summary_bullets (id, summary_id→summaries, idx, text)
    │
    ├─1:N─ chapters            (id, meeting_id→meetings, idx, title, summary,
    │                           start_time)        — key topics / outline
    │
    └─1:N─ action_items        (id, meeting_id→meetings, idx, text, assignee,
                                completed, due_date, created_at)
```

Relationships (all foreign keys are `ON DELETE CASCADE`):

| Parent | Child | Cardinality |
| ------ | ----- | ----------- |
| meeting | participant | 1 : N |
| meeting | transcript_segment | 1 : N (ordered by `idx`) |
| meeting | summary | 1 : 1 |
| summary | summary_bullet | 1 : N (ordered by `idx`) |
| meeting | chapter | 1 : N (ordered by `idx`) |
| meeting | action_item | 1 : N (ordered by `idx`) |

`idx` columns preserve display order independent of primary-key/insert order.
Timestamps (`start_time`, `end_time`) are stored in seconds (float) so the
player and transcript can sync precisely.

## API overview

Base path: `/api`. Interactive docs at `/docs`.

| Method | Path | Purpose |
| ------ | ---- | ------- |
| GET | `/api/health` | Health check |
| GET | `/api/me` | Current (default) user |
| GET | `/api/meetings` | List meetings — query params: `search`, `participant`, `sort` (`recent`/`oldest`/`title`/`duration`) |
| POST | `/api/meetings` | Create a meeting (parses transcript text into segments + insights) |
| GET | `/api/meetings/{id}` | Meeting detail (participants, segments, summary, chapters, action items) |
| PATCH | `/api/meetings/{id}` | Update meeting metadata / participants |
| DELETE | `/api/meetings/{id}` | Delete a meeting (cascades) |
| POST | `/api/meetings/{id}/action-items` | Add an action item |
| PATCH | `/api/meetings/{id}/action-items/{item_id}` | Update / complete an action item |
| DELETE | `/api/meetings/{id}/action-items/{item_id}` | Delete an action item |
| POST | `/api/meetings/upload-transcript` | Return the raw text of an uploaded transcript file (used to pre-fill the create form) |

## Assumptions made

- **No authentication.** A single default user is seeded and returned by
  `/api/me`; every meeting belongs to that user. CORS is therefore open
  (`allow_origins=["*"]`). Real auth is an explicit out-of-scope placeholder.
- **No real speech-to-text.** Transcripts are seeded or parsed from
  pasted/uploaded text. Summaries, chapters and action items are derived
  heuristically from transcript text in `transcript_parser.py` (no external LLM
  call required), so the app is fully self-contained and runs offline.
- **Media is a placeholder.** Meetings may have an `audio_url`; when present a
  real `<audio>` element drives the player, otherwise a simulated clock advances
  `currentTime` so the seek bar and transcript-sync still demonstrate the UX.
- **SQLite, created and seeded on first boot.** The DB file is gitignored. On
  ephemeral hosting (e.g. Render free tier) the file resets on redeploy and the
  5 sample meetings are re-seeded; for durable persistence, point
  `SQLALCHEMY_DATABASE_URL` at Postgres.
- **Placeholders** for live-call bots, third-party integrations (Zoom/Meet/CRM),
  and team/sharing are intentionally "Coming Soon" screens, per the brief.
