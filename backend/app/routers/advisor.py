from collections import Counter

from fastapi import APIRouter

from app.services import analysis
from app.services.rules import SEVERITY_ORDER
from app.services.store import store

router = APIRouter(prefix="/advisor", tags=["advisor"])


@router.get("/overview")
def overview():
    reports = analysis.all_reports()
    summaries = [analysis.summary(r) for r in reports]

    by_level = Counter(s["overall_risk"]["level"] for s in summaries)
    most_at_risk = sorted(summaries, key=lambda s: -s["overall_risk"]["highest_probability"])[:5]

    course_stats = {}
    for r in reports:
        for c in r["courses"]:
            stat = course_stats.setdefault(c["code"], {"code": c["code"], "title": c["title"],
                                                       "students": 0, "medium": 0, "high": 0, "_risk": 0.0})
            stat["students"] += 1
            stat["_risk"] += c["risk"]["probability"]
            if c["risk"]["level"] != "low":
                stat[c["risk"]["level"]] += 1
    courses = []
    for s in course_stats.values():
        s["average_risk"] = round(s.pop("_risk") / s["students"], 3)
        courses.append(s)
    courses.sort(key=lambda s: (-(s["high"] + s["medium"]), -s["average_risk"]))

    open_alerts = [a for r in reports for a in r["alerts"] if a["status"] == "open"]
    open_alerts.sort(key=lambda a: (SEVERITY_ORDER[a["severity"]], a["student_name"]))

    return {
        "advisor": next(iter(store.advisors.values())),
        "semester": store.semester,
        "totals": {
            "students": len(summaries),
            "by_risk": {lvl: by_level.get(lvl, 0) for lvl in ("high", "medium", "low")},
            "open_alerts": len(open_alerts),
            "high_alerts": sum(1 for a in open_alerts if a["severity"] == "high"),
            "average_projected_cgpa": round(
                sum(s["projected_cgpa"]["expected"] for s in summaries) / len(summaries), 2),
        },
        "most_at_risk": most_at_risk,
        "courses": courses,
        "recent_alerts": open_alerts[:8],
    }
