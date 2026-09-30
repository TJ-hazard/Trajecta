"""
Builds the full picture for a student: academic record, per-course risk
(ML) and grade projection (arithmetic), semester projections and alerts.

Reports for the unmodified seed data are computed once and cached; what-if
requests are computed fresh on a modified copy of the student.
"""

import copy
from functools import lru_cache

from app.services.grading import degree_class, history_summary
from app.services.predictor import RECENT_WEEKS, predictor
from app.services.projection import project_course, project_semester
from app.services.rules import build_alerts
from app.services.store import store

LEVEL_ORDER = {"low": 0, "medium": 1, "high": 2}


def analyse(students, week=None):
    """Reports for a list of student dicts, using one batched model call."""
    week = week or store.semester["current_week"]
    total_weeks = store.semester["total_weeks"]

    rows, raws, keys = [], [], []
    for s in students:
        units = _semester_units(s)
        for e in s["current_courses"]:
            values, raw = predictor.build_inputs(store.courses[e["code"]], e, week, total_weeks, units)
            rows.append(values)
            raws.append(raw)
            keys.append((s["id"], e["code"]))
    predictions = dict(zip(keys, zip(rows, raws, predictor.predict(rows))))

    return [_report(s, week, predictions) for s in students]


def _report(student, week, predictions):
    semesters, history_items = history_summary(student["history"])
    prior_cgpa = semesters[-1]["cgpa"] if semesters else None
    history_avg = (sum(c["score"] for sem in student["history"] for c in sem["courses"])
                   / max(1, sum(len(sem["courses"]) for sem in student["history"])))

    courses, course_projections = [], []
    for e in student["current_courses"]:
        course = store.courses[e["code"]]
        values, raw, (prob, level, contribs) = predictions[(student["id"], e["code"])]
        reasons, strengths = predictor.explain(values, raw, contribs)
        projection = project_course(course, e, week, fallback_rate=history_avg / 100)
        course_projections.append((course["units"], projection))
        held, attended = e["attendance"]["held"], e["attendance"]["attended"]
        courses.append({
            "code": course["code"],
            "title": course["title"],
            "units": course["units"],
            "attempt": e["attempt"],
            "risk": {"probability": round(prob, 3), "level": level, "reasons": reasons, "strengths": strengths},
            "projection": projection,
            "assessments": _assessment_status(course, e, week),
            "attendance": {"held": held, "attended": attended, "rate": round(attended / held * 100, 1)},
            "activity": {
                "weekly_clicks": e["activity"]["weekly_clicks"][:week],
                "class_median_weekly_clicks": course["class_median_weekly_clicks"],
                "activity_vs_class": round(values["clicks_rel"], 2),
                "recent_activity_vs_class": round(values["recent_clicks_rel"], 2),
                "recent_weeks": RECENT_WEEKS,
                "days_since_active": raw["days_idle"],
                "forum_posts": e["activity"]["forum_posts"],
            },
        })

    semester_proj = project_semester(course_projections, history_items)
    top = max(courses, key=lambda c: c["risk"]["probability"]) if courses else None
    report = {
        "student": _profile(student),
        "semester": {**store.semester, "week": week, "units": _semester_units(student)},
        "academic_record": {
            "semesters": semesters,
            "prior_cgpa": prior_cgpa,
            "prior_class": degree_class(prior_cgpa) if prior_cgpa is not None else None,
        },
        "courses": courses,
        "projection": {
            **semester_proj,
            "class": {k: degree_class(v) for k, v in semester_proj["cgpa"].items()},
        },
        "overall_risk": {
            "level": top["risk"]["level"] if top else "low",
            "highest_probability": top["risk"]["probability"] if top else 0.0,
            "highest_course": top["code"] if top else None,
            "courses_at_risk": sum(1 for c in courses if c["risk"]["level"] != "low"),
        },
    }
    report["alerts"] = build_alerts(report)
    return report


@lru_cache(maxsize=1)
def _cached_reports():
    return {r["student"]["id"]: r for r in analyse(list(store.students.values()))}


def all_reports():
    """Reports for every seed student (cached), with alert statuses applied."""
    return [_with_status(r) for r in _cached_reports().values()]


def report_for(student_id):
    r = _cached_reports().get(student_id)
    return _with_status(r) if r else None


def report_at_week(student, week):
    """A student's report as it looked at the end of an earlier week."""
    return _with_status(analyse([student], week=week)[0])


def _with_status(report):
    report = copy.copy(report)
    report["alerts"] = [{**a, "status": store.alert_status.get(a["id"], "open")} for a in report["alerts"]]
    return report


def summary(report):
    """Compact row for lists."""
    open_alerts = [a for a in report["alerts"] if a["status"] == "open"]
    return {
        **report["student"],
        "prior_cgpa": report["academic_record"]["prior_cgpa"],
        "projected_cgpa": report["projection"]["cgpa"],
        "projected_gpa": report["projection"]["gpa"],
        "overall_risk": report["overall_risk"],
        "open_alerts": len(open_alerts),
        "high_alerts": sum(1 for a in open_alerts if a["severity"] == "high"),
    }


# ── timeline ─────────────────────────────────────────────────
def timeline(student):
    """Risk per course for each week from 1 to the current week."""
    total_weeks, current = store.semester["total_weeks"], store.semester["current_week"]
    units = _semester_units(student)
    rows, keys = [], []
    for w in range(1, current + 1):
        for e in student["current_courses"]:
            values, _ = predictor.build_inputs(store.courses[e["code"]], e, w, total_weeks, units)
            rows.append(values)
            keys.append((e["code"], w))
    series = {}
    for (code, w), (p, level, _) in zip(keys, predictor.predict(rows)):
        series.setdefault(code, []).append({"week": w, "probability": round(p, 3), "level": level})
    return [{"code": code, "title": store.courses[code]["title"], "points": pts} for code, pts in series.items()]


# ── what-if ──────────────────────────────────────────────────
def apply_changes(student, changes):
    """Return a modified copy of the student. `changes` follows schemas.WhatIfRequest."""
    s = copy.deepcopy(student)
    week = store.semester["current_week"]
    enrolments = {e["code"]: e for e in s["current_courses"]}
    for change in changes:
        e = enrolments.get(change["code"])
        if e is None:
            raise KeyError(change["code"])
        course = store.courses[e["code"]]
        by_id = {a["id"]: a for a in course["assessments"]}

        for aid, score in (change.get("assessment_scores") or {}).items():
            if aid not in by_id:
                raise KeyError(aid)
            entry = next(x for x in e["assessments"] if x["id"] == aid)
            if score is None:
                entry.update(score=None, submitted_week=None)
            else:
                entry["score"] = round(min(max(score, 0), by_id[aid]["max"]), 1)
                # A newly added submission counts as on time; future ones are not visible to the model yet
                entry["submitted_week"] = entry["submitted_week"] or by_id[aid]["due_week"]

        if change.get("attendance_rate") is not None:
            held = e["attendance"]["held"]
            e["attendance"]["attended"] = round(held * min(max(change["attendance_rate"], 0), 100) / 100)

        if change.get("recent_weekly_clicks") is not None:
            clicks = max(0, int(change["recent_weekly_clicks"]))
            median = course["class_median_weekly_clicks"]
            days = 0 if clicks == 0 else min(7, max(1, round(2 * clicks / median)))
            for i in range(week - RECENT_WEEKS, week):
                e["activity"]["weekly_clicks"][i] = clicks
                e["activity"]["weekly_active_days"][i] = days
            if clicks > 0:
                e["activity"]["last_active_day"] = week * 7

        if change.get("forum_active") is not None:
            e["activity"]["forum_posts"] = max(1, e["activity"]["forum_posts"]) if change["forum_active"] else 0
    return s


def whatif(student, changes):
    before = report_for(student["id"])
    after = _with_status(analyse([apply_changes(student, changes)])[0])
    before_courses = {c["code"]: c for c in before["courses"]}
    deltas = []
    for c in after["courses"]:
        b = before_courses[c["code"]]
        deltas.append({
            "code": c["code"],
            "risk_before": b["risk"]["probability"],
            "risk_after": c["risk"]["probability"],
            "level_before": b["risk"]["level"],
            "level_after": c["risk"]["level"],
            "score_before": b["projection"]["score"]["expected"],
            "score_after": c["projection"]["score"]["expected"],
            "grade_before": b["projection"]["grade"]["expected"],
            "grade_after": c["projection"]["grade"]["expected"],
        })
    return {
        "before": before,
        "after": after,
        "changes": {
            "courses": deltas,
            "gpa_before": before["projection"]["gpa"]["expected"],
            "gpa_after": after["projection"]["gpa"]["expected"],
            "cgpa_before": before["projection"]["cgpa"]["expected"],
            "cgpa_after": after["projection"]["cgpa"]["expected"],
        },
    }


# ── helpers ──────────────────────────────────────────────────
def _semester_units(student):
    return sum(store.courses[e["code"]]["units"] for e in student["current_courses"])


def _profile(student):
    return {k: student[k] for k in ("id", "matric_no", "name", "department", "level", "advisor_id",
                                     "featured", "blurb")}


def _assessment_status(course, enrolment, week):
    scores = {s["id"]: s for s in enrolment["assessments"]}
    out = []
    for a in course["assessments"]:
        s = scores.get(a["id"], {"score": None, "submitted_week": None})
        if s["submitted_week"] is not None and s["submitted_week"] <= week:
            status = "late" if s["submitted_week"] > a["due_week"] else "submitted"
        elif a["due_week"] <= week:
            status = "missed"
        else:
            status = "upcoming"
        out.append({**a, "score": s["score"], "submitted_week": s["submitted_week"], "status": status})
    return out
