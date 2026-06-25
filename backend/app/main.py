"""FastAPI application entrypoint."""
from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import select
from sqlalchemy.orm import Session

from . import models, schemas
from .database import Base, SessionLocal, engine, get_db
from .routers import meetings
from .seed import seed_if_empty


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create tables and seed sample data on first boot.
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_if_empty(db)
    finally:
        db.close()
    yield


app = FastAPI(title="Fireflies Clone API", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # default-user app, no auth — open CORS is fine here.
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(meetings.router)


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.get("/api/me", response_model=schemas.UserOut)
def me(db: Session = Depends(get_db)):
    """Return the default logged-in user (auth is out of scope)."""
    user = db.execute(select(models.User)).scalars().first()
    return user
