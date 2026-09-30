"""
Build the training table for the Trajecta risk model from OULAD.

Each row is one student in one course run, observed at a snapshot day
(e.g. day 60). Features use ONLY information available on that day.
Label: at_risk = 1 if the final result was Fail or Withdrawn.

Students who had already withdrawn before the snapshot day are dropped
from that snapshot (they are gone; predicting for them inflates accuracy).

All activity features are expressed relative to classmates in the same
course run, so they transfer to courses of a different size.

Run from backend/:  python ml/prepare_data.py
Output:             data/processed/features.csv.gz
"""

from pathlib import Path

import numpy as np
import pandas as pd

BACKEND_DIR = Path(__file__).resolve().parents[1]
RAW_DIR = BACKEND_DIR / "data" / "raw" / "oulad"
OUT_PATH = BACKEND_DIR / "data" / "processed" / "features.csv.gz"

SNAPSHOT_DAYS = [14, 30, 60, 90, 120, 150]
RECENT_WINDOW = 14  # days counted as "recent" activity
RUN = ["code_module", "code_presentation"]
KEY = RUN + ["id_student"]
PRESENTATION_ORDER = {"2013B": 0, "2013J": 1, "2014B": 2, "2014J": 3}

FEATURES = [
    "progress",                # fraction of the course elapsed (0-1)
    "score_avg",               # mean coursework score so far (0-100)
    "score_min",               # lowest coursework score so far
    "score_last",              # most recent coursework score
    "submission_rate",         # coursework submitted / coursework due
    "late_rate",               # share of submissions made after the due date
    "clicks_rel",              # online activity vs. course median (1.0 = typical)
    "recent_clicks_rel",       # last 14 days of activity vs. course median
    "active_day_rate",         # share of days with any online activity
    "days_since_active",       # days since last online activity
    "forum_active",            # has used the discussion forum (0/1)
    "prev_attempts",           # previous attempts at this course
    "credit_load_rel",         # credit load vs. typical load (1.0 = typical)
    "course_pass_rate",        # pass rate of earlier runs of this course
]


def load_raw():
    info = pd.read_csv(RAW_DIR / "studentInfo.csv")
    reg = pd.read_csv(RAW_DIR / "studentRegistration.csv")
    courses = pd.read_csv(RAW_DIR / "courses.csv")
    assessments = pd.read_csv(RAW_DIR / "assessments.csv")
    student_assessment = pd.read_csv(RAW_DIR / "studentAssessment.csv")
    vle = pd.read_csv(RAW_DIR / "vle.csv", usecols=["id_site", "activity_type"])
    student_vle = pd.read_csv(
        RAW_DIR / "studentVle.csv",
        usecols=KEY + ["id_site", "date", "sum_click"],
        dtype={"id_student": "int32", "id_site": "int32", "date": "int16", "sum_click": "int32"},
    )

    # OULAD uses "?" for missing values
    for df, cols in [
        (reg, ["date_registration", "date_unregistration"]),
        (assessments, ["date"]),
        (student_assessment, ["score"]),
    ]:
        for col in cols:
            df[col] = pd.to_numeric(df[col], errors="coerce")

    student_vle = student_vle.merge(vle, on="id_site", how="left")
    return info, reg, courses, assessments, student_assessment, student_vle


def course_pass_rates(info):
    """Pass rate of each course from its EARLIER runs only (no look-ahead)."""
    runs = info.assign(
        passed=info.final_result.isin(["Pass", "Distinction"]),
        order=info.code_presentation.map(PRESENTATION_ORDER),
    )
    per_run = runs.groupby(RUN + ["order"]).passed.agg(["sum", "count"]).reset_index()
    rows = []
    for _, r in per_run.iterrows():
        earlier = per_run[(per_run.code_module == r.code_module) & (per_run.order < r.order)]
        rate = earlier["sum"].sum() / earlier["count"].sum() if len(earlier) else np.nan
        rows.append({"code_module": r.code_module, "code_presentation": r.code_presentation,
                     "course_pass_rate": rate})
    return pd.DataFrame(rows)


def snapshot(day, base, assessments, student_assessment, student_vle):
    """Features for every student still enrolled on `day`."""
    snap = base[~(base.date_unregistration < day)].copy()
    snap["progress"] = day / snap.module_presentation_length

    # --- coursework (exams excluded: they happen at the end) ---
    coursework = assessments[assessments.assessment_type != "Exam"]
    due = coursework[coursework.date <= day]
    n_due = due.groupby(RUN).size().rename("n_due").reset_index()

    subs = student_assessment.merge(coursework[["id_assessment", "date"] + RUN], on="id_assessment")
    subs = subs[subs.date_submitted <= day].sort_values("date_submitted")
    subs["late"] = subs.date_submitted > subs.date
    score_feats = subs.groupby(KEY).agg(
        score_avg=("score", "mean"),
        score_min=("score", "min"),
        score_last=("score", "last"),
        n_submitted=("score", "size"),
        n_late=("late", "sum"),
    ).reset_index()

    # --- online activity ---
    activity = student_vle[student_vle.date <= day]
    act = activity.groupby(KEY).agg(
        clicks=("sum_click", "sum"),
        active_days=("date", "nunique"),
        last_active=("date", "max"),
    ).reset_index()
    recent = (activity[activity.date > day - RECENT_WINDOW]
              .groupby(KEY).sum_click.sum().rename("recent_clicks").reset_index())
    forum = (activity[activity.activity_type == "forumng"]
             .groupby(KEY).size().rename("forum_events").reset_index())

    snap = (snap.merge(n_due, on=RUN, how="left")
                .merge(score_feats, on=KEY, how="left")
                .merge(act, on=KEY, how="left")
                .merge(recent, on=KEY, how="left")
                .merge(forum, on=KEY, how="left"))

    fill_zero = ["n_due", "n_submitted", "n_late", "clicks", "active_days", "recent_clicks", "forum_events"]
    snap[fill_zero] = snap[fill_zero].fillna(0)

    snap["submission_rate"] = np.where(snap.n_due > 0, (snap.n_submitted / snap.n_due).clip(upper=1), np.nan)
    snap["late_rate"] = np.where(snap.n_submitted > 0, snap.n_late / snap.n_submitted, np.nan)

    # Relative to classmates in the same course run (median of enrolled students)
    for col in ["clicks", "recent_clicks"]:
        median = snap.groupby(RUN)[col].transform("median").replace(0, np.nan)
        snap[f"{col}_rel"] = (snap[col] / median).fillna(0)

    # Course "day 0" is the official start; activity can begin before it
    days_open = day - snap.date_registration.clip(upper=0).fillna(0)
    snap["active_day_rate"] = (snap.active_days / days_open.clip(lower=1)).clip(upper=1)
    snap["days_since_active"] = (day - snap.last_active).fillna(days_open).clip(lower=0)
    snap["forum_active"] = (snap.forum_events > 0).astype(int)
    snap["snapshot_day"] = day
    return snap


def main():
    info, reg, courses, assessments, student_assessment, student_vle = load_raw()

    base = (info.merge(reg, on=KEY)
                .merge(courses, on=RUN)
                .merge(course_pass_rates(info), on=RUN, how="left"))
    base["at_risk"] = base.final_result.isin(["Fail", "Withdrawn"]).astype(int)
    base["prev_attempts"] = base.num_of_prev_attempts
    base["credit_load_rel"] = base.studied_credits / base.studied_credits.median()

    snaps = [snapshot(d, base, assessments, student_assessment, student_vle) for d in SNAPSHOT_DAYS]
    table = pd.concat(snaps, ignore_index=True)[KEY + ["snapshot_day", "final_result", "at_risk"] + FEATURES]

    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    table.to_csv(OUT_PATH, index=False, compression="gzip")

    print(f"Saved {len(table):,} rows -> {OUT_PATH.relative_to(BACKEND_DIR)}")
    print(table.groupby("snapshot_day").agg(rows=("at_risk", "size"), at_risk_rate=("at_risk", "mean")).round(3))


if __name__ == "__main__":
    main()
