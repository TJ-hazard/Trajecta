"""
Generate the Trajecta demo data: a course catalogue and 30 sample students.

Output is deterministic (fixed seed) and committed to the repo:
    app/data/courses.json
    app/data/students.json

Each student follows one of five profiles. The profile only steers the
generator; it is not exposed by the API.

Scales are chosen to sit inside the ranges the risk model was trained on
(OULAD): coursework percentages, online activity relative to the class
median, share of days active, and course pass rates of roughly 0.35-0.75.

Run from backend/:  python scripts/generate_students.py
"""

import json
from pathlib import Path

import numpy as np

SEED = 2025
OUT_DIR = Path(__file__).resolve().parents[1] / "app" / "data"

SEMESTER = {"session": "2025/2026", "semester": "First", "current_week": 8, "total_weeks": 15}
CLASSES_PER_WEEK = 2

ADVISOR = {
    "id": "ADV-01",
    "name": "Dr. Emeka Nwosu",
    "title": "Level Adviser",
    "department": "Computer Science",
    "email": "e.nwosu@trajecta.demo",
}

# ── Course catalogue ─────────────────────────────────────────
# (code, title, units, historical pass rate, class median weekly clicks)
CURRENT_COURSES = {
    200: [
        ("CSC 201", "Computer Programming II", 3, 0.62, 48),
        ("CSC 203", "Discrete Structures", 3, 0.48, 36),
        ("CSC 205", "Digital Logic Design", 3, 0.55, 32),
        ("MTH 201", "Linear Algebra I", 3, 0.42, 28),
        ("STA 201", "Statistics for Physical Sciences", 3, 0.58, 30),
        ("GST 201", "Entrepreneurship Studies", 2, 0.72, 18),
    ],
    300: [
        ("CSC 301", "Data Structures and Algorithms", 3, 0.45, 52),
        ("CSC 303", "Operating Systems", 3, 0.52, 40),
        ("CSC 305", "Database Management Systems", 3, 0.60, 44),
        ("CSC 307", "Computer Networks", 3, 0.56, 34),
        ("CSC 309", "Software Engineering", 3, 0.66, 38),
        ("MTH 301", "Numerical Analysis", 3, 0.38, 26),
        ("GST 301", "Peace and Conflict Resolution", 2, 0.74, 16),
    ],
}

PAST_COURSES = {
    (100, "First"): [("CSC 101", "Introduction to Computer Science", 3), ("MTH 101", "Elementary Mathematics I", 3),
                     ("PHY 101", "General Physics I", 3), ("CHM 101", "General Chemistry I", 3),
                     ("GST 101", "Use of English I", 2), ("STA 111", "Descriptive Statistics", 3)],
    (100, "Second"): [("CSC 102", "Introduction to Programming", 3), ("MTH 102", "Elementary Mathematics II", 3),
                      ("PHY 102", "General Physics II", 3), ("CHM 102", "General Chemistry II", 3),
                      ("GST 102", "Use of English II", 2), ("MTH 104", "Vectors and Geometry", 3)],
    (200, "First"): [(c, t, u) for c, t, u, _, _ in CURRENT_COURSES[200]],
    (200, "Second"): [("CSC 202", "Object-Oriented Programming", 3), ("CSC 204", "Computer Architecture", 3),
                      ("CSC 206", "Web Technologies", 3), ("MTH 202", "Linear Algebra II", 3),
                      ("STA 202", "Probability Theory", 3), ("GST 202", "Philosophy and Logic", 2)],
}

SESSIONS = {100: "2023/2024", 200: "2024/2025", 300: "2025/2026"}


def build_assessments(code, rng):
    """Five CA items totalling 30 marks; due weeks jittered per course."""
    slug = code.replace(" ", "")
    shift = int(rng.integers(-1, 2))
    plan = [("A1", "Assignment 1", "assignment", 5, 3), ("Q1", "Quiz 1", "quiz", 5, 5),
            ("T1", "Test 1", "test", 10, 7), ("A2", "Assignment 2", "assignment", 5, 10),
            ("Q2", "Quiz 2", "quiz", 5, 12)]
    return [{"id": f"{slug}-{k}", "name": n, "type": t, "max": m, "due_week": int(np.clip(w + shift, 2, 13))}
            for k, n, t, m, w in plan]


def build_catalogue(rng):
    catalogue = []
    for level, courses in CURRENT_COURSES.items():
        for code, title, units, pass_rate, median_clicks in courses:
            catalogue.append({
                "code": code, "title": title, "units": units, "level": level,
                "ca_max": 30, "exam_max": 70,
                "historical_pass_rate": pass_rate,
                "class_median_weekly_clicks": median_clicks,
                "assessments": build_assessments(code, rng),
            })
    return catalogue


# ── Profiles ─────────────────────────────────────────────────
# hist: mean past exam-score; ca: mean coursework %; ca_drift: change per week;
# submit / late: probabilities; clicks: activity vs class median (early, late);
# active: share of days active; attendance: rate (early, late); forum: posts range
PROFILES = {
    "strong":      dict(hist=71, ca=86, ca_drift=0.0, submit=0.99, late=0.03, clicks=(1.8, 1.9),
                        active=0.34, attendance=(0.95, 0.95), forum=(3, 9), repeat=0.0),
    "steady":      dict(hist=60, ca=77, ca_drift=0.0, submit=0.95, late=0.08, clicks=(1.1, 1.1),
                        active=0.23, attendance=(0.86, 0.84), forum=(1, 4), repeat=0.0),
    "slipping":    dict(hist=59, ca=78, ca_drift=-3.0, submit=0.95, late=0.25, clicks=(1.1, 0.25),
                        active=0.20, attendance=(0.85, 0.60), forum=(0, 2), repeat=0.0),
    "struggling":  dict(hist=45, ca=60, ca_drift=-0.5, submit=0.65, late=0.40, clicks=(0.5, 0.35),
                        active=0.09, attendance=(0.65, 0.55), forum=(0, 1), repeat=0.35),
    "disengaging": dict(hist=65, ca=84, ca_drift=0.0, submit=0.92, late=0.10, clicks=(1.3, 0.0),
                        active=0.22, attendance=(0.85, 0.50), forum=(0, 2), repeat=0.0),
}

# 30 students: (profile, level)
ROSTER = (
    [("strong", 300)] * 4 + [("strong", 200)] * 2 +
    [("steady", 300)] * 5 + [("steady", 200)] * 4 +
    [("slipping", 300)] * 4 + [("slipping", 200)] * 2 +
    [("struggling", 300)] * 3 + [("struggling", 200)] * 2 +
    [("disengaging", 300)] * 2 + [("disengaging", 200)] * 2
)

FIRST_NAMES = ["Chidinma", "Tunde", "Aisha", "Emeka", "Ngozi", "Ibrahim", "Funmilayo", "Chukwuemeka", "Zainab",
               "Olumide", "Adaeze", "Musa", "Temitope", "Obinna", "Hauwa", "Babajide", "Ifeoma", "Yusuf",
               "Kemi", "Chinedu", "Amina", "Segun", "Nneka", "Abdullahi", "Bukola", "Ikenna", "Fatima",
               "Damilola", "Uchenna", "Halima"]
LAST_NAMES = ["Eze", "Adeyemi", "Bello", "Okonkwo", "Okafor", "Abubakar", "Adebayo", "Nwachukwu", "Yusuf",
              "Ogunleye", "Obi", "Garba", "Ajayi", "Nwosu", "Mohammed", "Oladipo", "Chukwu", "Danjuma",
              "Afolabi", "Onyeka", "Sani", "Balogun", "Umeh", "Aliyu", "Olawale", "Ibe", "Suleiman",
              "Adewale", "Anyanwu", "Lawal"]

FEATURED = {  # roster index -> blurb shown on the demo picker
    0: "Consistently strong — a low-risk reference student.",
    15: "Solid record, but engagement has been fading since week 4.",
    21: "Low prior CGPA and missed coursework — clearly struggling.",
    26: "Good marks, but has gone quiet online and stopped attending.",
}


def score(rng, mean, sd, lo=0, hi=100):
    return float(np.clip(rng.normal(mean, sd), lo, hi))


def build_history(rng, profile, level):
    history = []
    for past_level in range(100, level, 100):
        for sem in ["First", "Second"]:
            courses = [{"code": c, "title": t, "units": u, "score": round(score(rng, profile["hist"], 9, 18, 97))}
                       for c, t, u in PAST_COURSES[(past_level, sem)]]
            history.append({"session": SESSIONS[past_level], "semester": sem, "level": past_level,
                            "courses": courses})
    return history


def build_current_course(rng, course, profile, ability_offset):
    week = SEMESTER["current_week"]
    difficulty = (0.55 - course["historical_pass_rate"]) * 25  # harder course -> lower marks
    offset = ability_offset + rng.normal(0, 4) - difficulty

    assessments = []
    for a in course["assessments"]:
        if a["due_week"] > week:
            assessments.append({"id": a["id"], "score": None, "submitted_week": None})
            continue
        submit_p = profile["submit"] - (0.35 if profile is PROFILES["slipping"] and a["due_week"] >= 6 else 0)
        if rng.random() > submit_p:
            assessments.append({"id": a["id"], "score": None, "submitted_week": None})
            continue
        pct = score(rng, profile["ca"] + offset + profile["ca_drift"] * a["due_week"], 9, 15, 100)
        late = rng.random() < profile["late"]
        submitted = min(week, a["due_week"] + (int(rng.integers(1, 3)) if late else 0))
        assessments.append({"id": a["id"], "score": round(pct / 100 * a["max"], 1), "submitted_week": submitted})

    # Weekly online activity: interpolate from early to late level, with noise
    median = course["class_median_weekly_clicks"]
    early, late_level = profile["clicks"]
    clicks, active_days = [], []
    for w in range(1, week + 1):
        level = early + (late_level - early) * (w - 1) / (week - 1)
        if profile is PROFILES["disengaging"] and w > 4:
            level = 0.0
        c = max(0, round(median * level * rng.lognormal(0, 0.25)))
        clicks.append(c)
        days = 0 if c == 0 else int(np.clip(round(7 * profile["active"] * (level / max(early, 0.1))
                                                  + rng.normal(0, 0.6)), 1, 7))
        active_days.append(days)

    active_weeks = [i for i, c in enumerate(clicks, start=1) if c > 0]
    last_active_day = (active_weeks[-1] - 1) * 7 + int(rng.integers(3, 8)) if active_weeks else 0

    held = week * CLASSES_PER_WEEK - int(rng.integers(0, 3))  # a few cancelled classes
    att_early, att_late = profile["attendance"]
    attended = round(held * np.clip(rng.normal((att_early + att_late) / 2, 0.05), 0.2, 1.0))

    return {
        "code": course["code"],
        "attempt": 2 if rng.random() < profile["repeat"] else 1,
        "assessments": assessments,
        "attendance": {"held": held, "attended": int(attended)},
        "activity": {
            "weekly_clicks": clicks,
            "weekly_active_days": active_days,
            "last_active_day": last_active_day,
            "forum_posts": int(rng.integers(profile["forum"][0], profile["forum"][1] + 1)),
        },
    }


def main():
    rng = np.random.default_rng(SEED)
    catalogue = build_catalogue(rng)
    by_level = {lvl: [c for c in catalogue if c["level"] == lvl] for lvl in CURRENT_COURSES}

    students, notes = [], []
    intake_counters = {200: 0, 300: 0}
    for i, (profile_name, level) in enumerate(ROSTER):
        profile = PROFILES[profile_name]
        intake_year = 2025 - level // 100 + 1
        intake_counters[level] += 1
        ability_offset = rng.normal(0, 3)
        student = {
            "id": f"STU-{i + 1:04d}",
            "matric_no": f"CSC/{intake_year}/{intake_counters[level]:03d}",
            "name": f"{FIRST_NAMES[i]} {LAST_NAMES[i]}",
            "department": "Computer Science",
            "level": level,
            "advisor_id": ADVISOR["id"],
            "featured": i in FEATURED,
            "blurb": FEATURED.get(i),
            "history": build_history(rng, profile, level),
            "current_courses": [build_current_course(rng, c, profile, ability_offset) for c in by_level[level]],
        }
        students.append(student)

        if profile_name == "struggling":
            notes.append({
                "id": f"NOTE-{len(notes) + 1:03d}", "student_id": student["id"], "author": ADVISOR["name"],
                "week": 4, "text": "Met briefly after Test 1 feedback. Student mentioned difficulty keeping up "
                                   "with the pace in maths-heavy courses. Suggested the department tutorial sessions.",
            })

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    (OUT_DIR / "courses.json").write_text(json.dumps(catalogue, indent=2), encoding="utf-8")
    (OUT_DIR / "students.json").write_text(json.dumps({
        "semester": SEMESTER,
        "advisors": [ADVISOR],
        "students": students,
        "notes": notes,
        "interventions": [],
    }, indent=2), encoding="utf-8")
    print(f"Wrote {len(catalogue)} courses and {len(students)} students -> {OUT_DIR}")


if __name__ == "__main__":
    main()
