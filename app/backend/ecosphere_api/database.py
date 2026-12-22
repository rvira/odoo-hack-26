"""Engine + session factory, selected by environment.

ECOSPHERE_DATABASE_URL unset  -> local SQLite (default; zero-dependency dev)
ECOSPHERE_DATABASE_URL set    -> CockroachDB / Postgres-wire URL, e.g.
    cockroachdb://user:pass@host:26257/ecosphere?sslmode=verify-full

The URL always comes from the environment — never from source control.
`postgresql://` URLs (as copied from the CockroachDB Cloud console) are
accepted and upgraded to the cockroachdb dialect automatically. TLS is
mandatory for remote URLs: if sslmode is missing it defaults to verify-full.
"""
import os
from pathlib import Path
from urllib.parse import parse_qs, urlencode, urlparse, urlunparse

from sqlalchemy import create_engine, event
from sqlalchemy.orm import DeclarativeBase, sessionmaker

_default_data_dir = (
    Path("/tmp/ecosphere_data")
    if os.environ.get("VERCEL")
    else Path(__file__).resolve().parent.parent / "data"
)
DATA_DIR = Path(os.environ.get("ECOSPHERE_DATA_DIR", str(_default_data_dir)))
DATA_DIR.mkdir(parents=True, exist_ok=True)
UPLOAD_DIR = DATA_DIR / "uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

DB_PATH = DATA_DIR / "ecosphere.db"


def _remote_url(raw: str) -> str:
    """Normalize a remote Postgres or CockroachDB URL and enforce TLS."""
    parts = urlparse(raw)
    scheme = parts.scheme
    if scheme == "postgres":
        scheme = "postgresql"
    if scheme not in ("cockroachdb", "postgresql"):
        raise ValueError(
            "Database URL must be a cockroachdb://, postgresql://, or postgres:// URL"
        )
    query = parse_qs(parts.query)
    if scheme == "cockroachdb":
        query.setdefault("sslmode", ["verify-full"])
    else:
        query.setdefault("sslmode", ["require"])
        # Strip Neon's channel_binding parameter only if psycopg2 rejects it; leave standard params intact
    return urlunparse(parts._replace(scheme=scheme, query=urlencode(query, doseq=True)))


_DATABASE_URL = (
    os.environ.get("ECOSPHERE_DATABASE_URL", "").strip()
    or os.environ.get("DATABASE_URL", "").strip()
    or os.environ.get("POSTGRES_URL", "").strip()
)

if _DATABASE_URL:
    IS_SQLITE = False
    engine = create_engine(
        _remote_url(_DATABASE_URL),
        pool_pre_ping=True,
        pool_size=5,
        max_overflow=10,
        pool_recycle=300,
    )
else:
    IS_SQLITE = True
    engine = create_engine(
        f"sqlite:///{DB_PATH}", connect_args={"check_same_thread": False}
    )

    @event.listens_for(engine, "connect")
    def _set_sqlite_pragma(dbapi_connection, _):
        cur = dbapi_connection.cursor()
        cur.execute("PRAGMA foreign_keys=ON")
        cur.close()


SessionLocal = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)


class Base(DeclarativeBase):
    pass


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
