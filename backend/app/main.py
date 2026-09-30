"""
Trajecta API — academic risk prediction and advisor support (demo mode).

Run from backend/:  uvicorn app.main:app --reload --port 8000
Docs:               http://localhost:8000/docs
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import CORS_ORIGIN_REGEX, CORS_ORIGINS
from app.routers import advisor, alerts, students, system

app = FastAPI(
    title="Trajecta API",
    version="1.0.0",
    description="Predicts each student's risk of failing or withdrawing from a course, projects grades "
                "and CGPA on the 5.0 scale, and raises alerts for advisers. Runs on fixed demo data.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_origin_regex=CORS_ORIGIN_REGEX,
    allow_methods=["*"],
    allow_headers=["*"],
)

for r in (system.router, students.router, alerts.router, advisor.router):
    app.include_router(r, prefix="/api")
