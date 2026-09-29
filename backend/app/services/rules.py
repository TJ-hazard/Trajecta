"""
Alerts: model-based (course risk) plus rule-based checks the model does not
cover (attendance, prior CGPA, prolonged inactivity). At most one alert per
student per type; multi-course alerts list the courses affected.

Alert ids are deterministic (student + course + type) so a status set by
the advisor sticks to the same alert across requests.
"""

from app.config import (ATTENDANCE_CRITICAL, ATTENDANCE_WARNING, CGPA_CRITICAL, CGPA_WARNING,
                        INACTIVE_CRITICAL_DAYS, INACTIVE_WARNING_DAYS)

SEVERITY_ORDER = {"high": 0, "medium": 1}


def build_alerts(report):
    student = report["student"]
    alerts = []

    def add(kind, severity, title, message, course=None):
        alerts.append({
            "id": f"{student['id']}-{course['code'].replace(' ', '') if course else 'ALL'}-{kind}",
            "student_id": student["id"],
            "student_name": student["name"],
            "course_code": course["code"] if course else None,
            "type": kind,
            "severity": severity,
            "title": title,
            "message": message,
            "week": report["semester"]["week"],
        })

    prior = report["academic_record"]["prior_cgpa"]
    if prior is not None and prior < CGPA_WARNING:
        add("low_cgpa", "high" if prior < CGPA_CRITICAL else "medium",
            "Low prior CGPA",
            f"CGPA of {prior:.2f} going into this semester is below {CGPA_WARNING:.2f} (Second Class Lower).")

    # One alert per student and type, listing the courses affected
    at_risk = sorted((c for c in report["courses"] if c["risk"]["level"] != "low"),
                     key=lambda c: -c["risk"]["probability"])
    if at_risk:
        top = at_risk[0]
        worst = "high" if any(c["risk"]["level"] == "high" for c in at_risk) else "medium"
        main_factor = top["risk"]["reasons"][0]["text"].lower() if top["risk"]["reasons"] else "several factors"
        add("model_risk", worst,
            f"{'High' if worst == 'high' else 'Elevated'} risk in {_count(at_risk)}",
            ", ".join(f"{c['code']} ({c['risk']['probability']:.0%})" for c in at_risk)
            + f" predicted chance of failing or withdrawing. In {top['code']}: {main_factor}.",
            top if len(at_risk) == 1 else None)

    low_attendance = [c for c in report["courses"] if c["attendance"]["rate"] < ATTENDANCE_WARNING]
    if low_attendance:
        worst = min(c["attendance"]["rate"] for c in low_attendance)
        add("attendance", "high" if worst < ATTENDANCE_CRITICAL else "medium",
            f"Low attendance in {_count(low_attendance)}",
            "; ".join(f"{c['code']}: {c['attendance']['attended']}/{c['attendance']['held']} classes "
                      f"({c['attendance']['rate']:.0f}%)" for c in low_attendance) + ".")

    inactive = [c for c in report["courses"] if c["activity"]["days_since_active"] >= INACTIVE_WARNING_DAYS]
    if inactive:
        longest = max(c["activity"]["days_since_active"] for c in inactive)
        add("inactivity", "high" if longest >= INACTIVE_CRITICAL_DAYS else "medium",
            f"No online activity in {_count(inactive)}",
            "; ".join(f"{c['code']}: {c['activity']['days_since_active']} days" for c in inactive) + ".")

    return sorted(alerts, key=lambda a: (SEVERITY_ORDER[a["severity"]], a["course_code"] or ""))


def _count(courses):
    return courses[0]["code"] if len(courses) == 1 else f"{len(courses)} courses"
