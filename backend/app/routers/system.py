from fastapi import APIRouter

from app.services import analysis
from app.services.predictor import predictor
from app.services.store import store

router = APIRouter(tags=["system & demo"])


@router.get("/health")
def health():
    return {"status": "ok", "model_version": predictor.version, "students": len(store.students)}


@router.get("/model")
def model_info():
    m = predictor.metrics
    return {
        "trained_on": predictor.trained_on,
        "version": predictor.version,
        "predicts": "Probability that a student fails or withdraws from a course",
        "thresholds": predictor.thresholds,
        "features": predictor.features,
        "metrics": {
            "overall": m["overall"],
            "baseline": m["baseline_logistic_regression"],
            "by_snapshot_day": m["by_snapshot_day"],
            "calibration": m["calibration"],
        },
        "feature_importance": m["feature_importance"],
    }


@router.get("/demo/personas")
def personas():
    reports = {r["student"]["id"]: r for r in analysis.all_reports()}
    featured = [s for s in store.students.values() if s["featured"]]
    return {
        "students": [{
            "id": s["id"], "name": s["name"], "level": s["level"], "blurb": s["blurb"],
            "overall_risk": reports[s["id"]]["overall_risk"]["level"],
        } for s in featured],
        "advisor": next(iter(store.advisors.values())),
    }


@router.post("/demo/reset")
def reset():
    store.reset()
    return {"status": "reset"}
