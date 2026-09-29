"""
Transparent grade projection (not ML).

For each course: marks earned so far + the student's current rate applied
to everything still to come (remaining CA and the exam). The range applies
the same calculation at PROJECTION_BAND percentage points below and above.
Missed assessments that are past due count as zero.
"""

from app.config import PROJECTION_BAND
from app.services.grading import gpa, grade_for


def project_course(course, enrolment, week, fallback_rate):
    """fallback_rate (0-1) is used before any coursework has been assessed."""
    due_or_done = [
        (a, s) for a, s in _paired(course, enrolment)
        if a["due_week"] <= week or s["score"] is not None
    ]
    earned = sum(s["score"] or 0 for _, s in due_or_done)
    assessed_max = sum(a["max"] for a, _ in due_or_done)
    rate = earned / assessed_max if assessed_max else fallback_rate
    still_to_come = (course["ca_max"] - assessed_max) + course["exam_max"]

    def total(r):
        r = min(max(r, 0.0), 1.0)
        return round(earned + r * still_to_come, 1)

    low, mid, high = total(rate - PROJECTION_BAND / 100), total(rate), total(rate + PROJECTION_BAND / 100)
    return {
        "ca_earned": round(earned, 1),
        "ca_assessed_max": assessed_max,
        "ca_max": course["ca_max"],
        "current_rate_pct": round(rate * 100, 1),
        "score": {"low": low, "expected": mid, "high": high},
        "grade": {"low": grade_for(low)[0], "expected": grade_for(mid)[0], "high": grade_for(high)[0]},
        "grade_points": {"low": grade_for(low)[1], "expected": grade_for(mid)[1], "high": grade_for(high)[1]},
    }


def project_semester(course_projections, history_items):
    """course_projections: list of (units, projection). history_items: [(units, points)] from past semesters."""
    out = {}
    for key in ("low", "expected", "high"):
        sem_items = [(u, p["grade_points"][key]) for u, p in course_projections]
        out[key] = {"gpa": gpa(sem_items), "cgpa": gpa(history_items + sem_items)}
    return {
        "gpa": {k: v["gpa"] for k, v in out.items()},
        "cgpa": {k: v["cgpa"] for k, v in out.items()},
    }


def _paired(course, enrolment):
    scores = {s["id"]: s for s in enrolment["assessments"]}
    return [(a, scores.get(a["id"], {"score": None, "submitted_week": None})) for a in course["assessments"]]
