"""Nigerian 5.0 grading scale, GPA/CGPA and degree class."""

GRADE_BANDS = [  # (minimum score, grade, grade points)
    (70, "A", 5),
    (60, "B", 4),
    (50, "C", 3),
    (45, "D", 2),
    (40, "E", 1),
    (0, "F", 0),
]

DEGREE_CLASSES = [  # (minimum CGPA, class)
    (4.50, "First Class"),
    (3.50, "Second Class Upper"),
    (2.40, "Second Class Lower"),
    (1.50, "Third Class"),
    (1.00, "Pass"),
    (0.00, "Fail"),
]


def grade_for(score):
    for minimum, grade, points in GRADE_BANDS:
        if score >= minimum:
            return grade, points
    return "F", 0


def gpa(items):
    """items: iterable of (units, grade_points). Returns GPA rounded to 2 dp (0 if no units)."""
    items = list(items)
    units = sum(u for u, _ in items)
    return round(sum(u * p for u, p in items) / units, 2) if units else 0.0


def degree_class(cgpa):
    for minimum, name in DEGREE_CLASSES:
        if cgpa >= minimum:
            return name
    return "Fail"


def history_summary(history):
    """Per-semester GPA and running CGPA from raw past scores."""
    semesters, all_items = [], []
    for sem in history:
        items = []
        courses = []
        for c in sem["courses"]:
            grade, points = grade_for(c["score"])
            items.append((c["units"], points))
            courses.append({**c, "grade": grade, "grade_points": points})
        all_items.extend(items)
        semesters.append({
            "session": sem["session"],
            "semester": sem["semester"],
            "level": sem["level"],
            "courses": courses,
            "units": sum(u for u, _ in items),
            "gpa": gpa(items),
            "cgpa": gpa(all_items),
        })
    return semesters, all_items
