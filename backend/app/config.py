import os
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parents[1]
DATA_DIR = BACKEND_DIR / "app" / "data"
MODEL_PATH = BACKEND_DIR / "models" / "risk_model.joblib"

# Frontends allowed to call the API: comma-separated, e.g. "https://trajecta.vercel.app"
CORS_ORIGINS = [o.strip() for o in os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",") if o.strip()]
# Also allow Vercel preview deployments (e.g. https://trajecta-git-branch-user.vercel.app) when set
CORS_ORIGIN_REGEX = os.getenv("CORS_ORIGIN_REGEX") or None

# ── Mapping a semester onto the model's (OULAD) time scale ──
OULAD_COURSE_DAYS = 260   # typical OULAD course length
TYPICAL_UNITS = 20        # a typical semester load; credit_load_rel = units / this

# ── Grade projection ──
PROJECTION_BAND = 10      # +/- percentage points applied to marks still to come

# ── Rule-based alerts ──
ATTENDANCE_WARNING = 75   # % below which a medium alert is raised
ATTENDANCE_CRITICAL = 60  # % below which a high alert is raised
CGPA_WARNING = 2.40       # prior CGPA below this -> medium alert (Third Class or below)
CGPA_CRITICAL = 1.50      # prior CGPA below this -> high alert
INACTIVE_WARNING_DAYS = 14
INACTIVE_CRITICAL_DAYS = 21
