import os
import re
import sqlite3
import time
from collections import defaultdict, deque
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from pathlib import Path

from fastapi import FastAPI, HTTPException, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, field_validator

DB_PATH = Path(os.getenv("CONTACT_DB_PATH", Path(__file__).parent / "messages.db"))
DEFAULT_ORIGINS = "http://localhost:5500,http://127.0.0.1:5500,http://localhost:8000,http://127.0.0.1:8000"
ALLOWED_ORIGINS = [
    origin.strip()
    for origin in os.getenv("ALLOWED_ORIGINS", DEFAULT_ORIGINS).split(",")
    if origin.strip()
]
MAX_BODY_BYTES = 16 * 1024
RATE_LIMIT_MAX_REQUESTS = int(os.getenv("RATE_LIMIT_MAX_REQUESTS", "5"))
RATE_LIMIT_WINDOW_SECONDS = int(os.getenv("RATE_LIMIT_WINDOW_SECONDS", "60"))
_rate_buckets: dict[str, deque[float]] = defaultdict(deque)


def reset_rate_limiter() -> None:
    """Clear in-memory rate limit buckets (primarily for isolated testing)."""
    _rate_buckets.clear()


def check_rate_limit(client_ip: str) -> None:
    """Enforce a sliding-window per-IP rate limit on contact submissions."""
    now = time.monotonic()
    cutoff = now - RATE_LIMIT_WINDOW_SECONDS
    bucket = _rate_buckets[client_ip]
    while bucket and bucket[0] <= cutoff:
        bucket.popleft()
    if len(bucket) >= RATE_LIMIT_MAX_REQUESTS:
        retry_after = max(1, int(RATE_LIMIT_WINDOW_SECONDS - (now - bucket[0])) + 1)
        raise HTTPException(
            status_code=429,
            detail="Too many requests. Please wait a minute before trying again.",
            headers={"Retry-After": str(retry_after)},
        )
    if len(_rate_buckets) > 2048:
        stale_ips = [ip for ip, dq in _rate_buckets.items() if not dq or dq[-1] <= cutoff]
        for ip in stale_ips:
            del _rate_buckets[ip]
    bucket.append(now)

SPAM_PATTERNS = [
    r"\bfree\s+bitcoin\b",
    r"\bbuy\s+crypto\b",
    r"\bwin\s+a\s+prize\b",
    r"\bclick\s+here\s+to\s+claim\b",
    r"\bviagra\b",
]


def init_db(db_path: Path = DB_PATH) -> None:
    """Create the contacts table if it does not exist."""
    db_path.parent.mkdir(parents=True, exist_ok=True)
    with sqlite3.connect(db_path) as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS contacts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT NOT NULL,
                message TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
            """
        )
        conn.commit()


def is_spam(text: str) -> bool:
    """Simple deterministic spam check on message content."""
    lowered = text.lower()
    if any(re.search(pat, lowered) for pat in SPAM_PATTERNS):
        return True
    url_count = len(re.findall(r"https?://", lowered))
    return url_count >= 3


class ContactRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    email: str = Field(..., min_length=5, max_length=120)
    message: str = Field(..., min_length=10, max_length=2000)
    website: str = Field("", max_length=120)

    @field_validator("email")
    @classmethod
    def validate_email(cls, v: str) -> str:
        v = v.strip()
        if not re.match(r"^[^@\s]+@[^@\s]+\.[^@\s]+$", v):
            raise ValueError("Invalid email address")
        return v

    @field_validator("name", "message")
    @classmethod
    def strip_text(cls, v: str) -> str:
        return v.strip()


@asynccontextmanager
async def lifespan(_: FastAPI) -> AsyncIterator[None]:
    """Ensure the SQLite schema exists when the API starts."""
    init_db(Path(os.getenv("CONTACT_DB_PATH", DB_PATH)))
    yield


app = FastAPI(title="Gourav Portfolio API", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type"],
)


@app.middleware("http")
async def add_security_headers_and_limits(request: Request, call_next) -> Response:
    """Reject oversized payloads and attach baseline HTTP security headers."""
    if request.method in {"POST", "PUT", "PATCH"}:
        content_length = request.headers.get("content-length")
        if content_length and content_length.isdigit() and int(content_length) > MAX_BODY_BYTES:
            return Response(status_code=413, content="Request body too large.")
        body = await request.body()
        if len(body) > MAX_BODY_BYTES:
            return Response(status_code=413, content="Request body too large.")
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    return response


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/api/contact", status_code=201)
def submit_contact(payload: ContactRequest, request: Request) -> dict[str, object]:
    client_ip = request.client.host if request.client else "unknown"
    check_rate_limit(client_ip)

    if payload.website.strip():
        raise HTTPException(status_code=400, detail="Automated submission rejected.")

    if is_spam(payload.message):
        raise HTTPException(status_code=400, detail="Message flagged as spam.")

    db_path = Path(os.getenv("CONTACT_DB_PATH", DB_PATH))
    init_db(db_path)
    created_at = datetime.now(timezone.utc).isoformat()

    with sqlite3.connect(db_path, timeout=5.0) as conn:
        cur = conn.execute(
            "INSERT INTO contacts (name, email, message, created_at) VALUES (?, ?, ?, ?)",
            (payload.name, payload.email, payload.message, created_at),
        )
        conn.commit()
        row_id = cur.lastrowid

    return {"status": "saved", "id": row_id}
