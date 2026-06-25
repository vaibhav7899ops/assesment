# Fireflies Clone

A meeting-transcription web app. Upload or paste a meeting transcript and the
app stores it, parses speaker segments, and surfaces a summary, chapters, and
extracted action items — with full search, edit, and export.

- **Backend:** FastAPI + SQLAlchemy (SQLite), Python 3.13
- **Frontend:** Next.js 14 (App Router) + TypeScript + Tailwind, Node 20

## Project layout

```
backend/    FastAPI app (app/main.py is the entrypoint)
frontend/   Next.js app
```

## Running it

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

- List, search, filter, and sort meetings
- Meeting detail view: transcript, AI-style summary, chapters, action items, media player
- Create a meeting by pasting transcript text or uploading a file (`.txt`, `.vtt`, `.json`)
- Transcript parser auto-extracts speaker segments and action items on create
- Add / edit / complete / delete action items
- Edit and delete meetings
- Export

## API overview

| Method | Path | Purpose |
| ------ | ---- | ------- |
| GET | `/api/health` | Health check |
| GET | `/api/me` | Current (default) user |
| GET | `/api/meetings` | List meetings (`search`, `participant`, `sort`) |
| POST | `/api/meetings` | Create a meeting (parses transcript) |
| GET | `/api/meetings/{id}` | Meeting detail |
| PATCH | `/api/meetings/{id}` | Update a meeting |
| DELETE | `/api/meetings/{id}` | Delete a meeting |
| POST | `/api/meetings/{id}/action-items` | Add an action item |
| PATCH | `/api/meetings/{id}/action-items/{item_id}` | Update an action item |
| DELETE | `/api/meetings/{id}/action-items/{item_id}` | Delete an action item |
| POST | `/api/meetings/upload-transcript` | Return raw text of an uploaded transcript file |

## Notes

- No authentication — the app runs as a single default user (`/api/me`), so CORS is open.
- The SQLite database file is created on first run and is gitignored.
