"""Vercel Python serverless entrypoint for the EcoSphere FastAPI backend."""
import sys
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parent.parent / "app" / "backend"
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from ecosphere_api.main import app  # noqa: E402,F401
