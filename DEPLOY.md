# Deploying

The app is two services: a FastAPI **backend** and a Next.js **frontend**.
Deploy the backend first, copy its public URL, then deploy the frontend
pointing at that URL.

```
GitHub repo ──► Render (backend, FastAPI)  ──►  public API URL
                                                     │
                                                     ▼
            ──► Vercel (frontend, Next.js) ── reads NEXT_PUBLIC_API_URL
```

---

## Step 1 — Backend on Render

1. Go to https://dashboard.render.com → **New** → **Blueprint**.
2. Connect the GitHub repo `vaibhav7899ops/assesment`.
3. Render reads `render.yaml` and proposes a web service **`fireflies-clone-api`**.
   Click **Apply**. (Settings, if you do it manually instead of the Blueprint:
   - Root Directory: `backend`
   - Build Command: `pip install -r requirements.txt`
   - Start Command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   - Health Check Path: `/api/health`)
4. Wait for the first deploy. You'll get a URL like
   `https://fireflies-clone-api.onrender.com`.
5. Verify: open `https://<your-render-url>/docs` and `…/api/health`
   (should return `{"status":"ok"}`). On first boot it auto-creates the
   database and seeds 5 sample meetings.

> **Note on the database:** the app uses SQLite on the instance's local disk.
> On Render's free tier that disk is **ephemeral** — it resets (and re-seeds)
> on every redeploy or when the instance spins down. Fine for a demo. For real
> persistence, switch to a Render Postgres add-on and point
> `SQLALCHEMY_DATABASE_URL` at it.
>
> **Free-tier cold starts:** a free Render service sleeps after ~15 min idle and
> takes ~30–60s to wake on the next request. The first frontend load after idle
> will be slow — that's expected.

---

## Step 2 — Frontend on Vercel

1. Go to https://vercel.com → **Add New… → Project** → import
   `vaibhav7899ops/assesment`.
2. Set **Root Directory** to `frontend`. Vercel auto-detects Next.js
   (build command `next build`, no extra config needed).
3. Under **Environment Variables**, add:
   - **Name:** `NEXT_PUBLIC_API_URL`
   - **Value:** your Render URL from Step 1, e.g.
     `https://fireflies-clone-api.onrender.com` (no trailing slash)
4. Click **Deploy**. You'll get a URL like
   `https://assesment.vercel.app`.

---

## Step 3 — Test the deployed app

1. Open the Vercel URL. The 5 seeded meetings should load.
2. Open a meeting → confirm transcript, summary, chapters, action items render.
3. Create a new meeting by pasting a transcript → confirm segments and action
   items are extracted.
4. Toggle/add/delete an action item; edit and delete a meeting.

If meetings don't load, it's almost always the API URL: open the browser
devtools Network tab — the requests should be hitting your Render URL, not
`localhost`. If they hit localhost, the `NEXT_PUBLIC_API_URL` env var wasn't set
before the build — re-set it in Vercel and **redeploy** (env vars are baked in
at build time for `NEXT_PUBLIC_*`).

CORS is already open on the backend (`allow_origins=["*"]`), so no extra CORS
setup is needed.
