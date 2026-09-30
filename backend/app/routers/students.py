from typing import Literal, Optional

from fastapi import APIRouter, HTTPException, Query

from app.schemas import InterventionCreate, NoteCreate, WhatIfRequest
from app.services import analysis
from app.services.store import store

router = APIRouter(prefix="/students", tags=["students"])

LEVEL_ORDER = {"low": 0, "medium": 1, "high": 2}


def _get(student_id):
    student = store.students.get(student_id)
    if student is None:
        raise HTTPException(404, f"Student {student_id} not found")
    return student


@router.get("")
def list_students(
    risk: Optional[Literal["low", "medium", "high"]] = None,
    level: Optional[int] = None,
    search: Optional[str] = None,
    sort: Literal["risk", "name", "cgpa"] = "risk",
):
    rows = [analysis.summary(r) for r in analysis.all_reports()]
    if risk:
        rows = [r for r in rows if r["overall_risk"]["level"] == risk]
    if level:
        rows = [r for r in rows if r["level"] == level]
    if search:
        q = search.lower()
        rows = [r for r in rows if q in r["name"].lower() or q in r["matric_no"].lower()]
    if sort == "risk":
        rows.sort(key=lambda r: (-LEVEL_ORDER[r["overall_risk"]["level"]], -r["overall_risk"]["highest_probability"]))
    elif sort == "name":
        rows.sort(key=lambda r: r["name"])
    else:
        rows.sort(key=lambda r: r["projected_cgpa"]["expected"])
    return {"count": len(rows), "students": rows}


@router.get("/{student_id}")
def get_student(student_id: str):
    _get(student_id)
    report = analysis.report_for(student_id)
    return {k: report[k] for k in ("student", "semester", "academic_record")} | {
        "courses": [{k: c[k] for k in ("code", "title", "units", "attempt", "assessments", "attendance", "activity")}
                    for c in report["courses"]],
        "advisor": store.advisors.get(report["student"]["advisor_id"]),
    }


@router.get("/{student_id}/prediction")
def get_prediction(
    student_id: str,
    week: Optional[int] = Query(None, ge=1, description="See the prediction as it was at the end of an earlier week"),
):
    student = _get(student_id)
    current = store.semester["current_week"]
    if week is not None and week > current:
        raise HTTPException(422, f"week must be between 1 and {current}")
    report = (analysis.report_at_week(student, week) if week and week != current
              else analysis.report_for(student_id))
    return {
        "student": report["student"],
        "semester": report["semester"],
        "overall_risk": report["overall_risk"],
        "projection": report["projection"],
        "prior_cgpa": report["academic_record"]["prior_cgpa"],
        "courses": [{k: c[k] for k in ("code", "title", "units", "risk", "projection")} for c in report["courses"]],
        "alerts": report["alerts"],
    }


@router.get("/{student_id}/timeline")
def get_timeline(student_id: str):
    return {"student_id": student_id, "courses": analysis.timeline(_get(student_id))}


@router.post("/{student_id}/whatif")
def post_whatif(student_id: str, body: WhatIfRequest):
    student = _get(student_id)
    try:
        return analysis.whatif(student, [c.model_dump() for c in body.changes])
    except KeyError as e:
        raise HTTPException(422, f"Unknown course or assessment for this student: {e.args[0]}")


@router.get("/{student_id}/notes")
def get_notes(student_id: str):
    _get(student_id)
    return {"notes": store.notes_for(student_id)}


@router.post("/{student_id}/notes", status_code=201)
def post_note(student_id: str, body: NoteCreate):
    student = _get(student_id)
    author = store.advisors[student["advisor_id"]]["name"]
    return store.add_note(student_id, author, body.text)


@router.get("/{student_id}/interventions")
def get_interventions(student_id: str):
    _get(student_id)
    return {"interventions": store.interventions_for(student_id)}


@router.post("/{student_id}/interventions", status_code=201)
def post_intervention(student_id: str, body: InterventionCreate):
    student = _get(student_id)
    if body.course_code and body.course_code not in {e["code"] for e in student["current_courses"]}:
        raise HTTPException(422, f"{student_id} is not taking {body.course_code}")
    return store.add_intervention(student_id, {**body.model_dump(), "status": "planned"})
