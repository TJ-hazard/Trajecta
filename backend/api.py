# =============================================================================
# api.py — FastAPI backend for CGPA Regression Prediction
# Loads regression model.pkl and exposes a /predict endpoint.
#
# Response includes:
#   predicted_cgpa      → weighted ensemble CGPA (float, 0–4)
#   risk_level          → At-Risk / Average / Good / Excellent
#   insights            → list of actionable recommendation strings
#   model_breakdown     → per-model predictions + weights
#   dt_path             → Decision Tree rule chain (interpretability)
# =============================================================================

import joblib
import numpy as np
import pandas as pd

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sklearn.tree import DecisionTreeRegressor

# ---------------------------------------------------------------------------
# App setup
# ---------------------------------------------------------------------------
app = FastAPI(title="CGPA Prediction API", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],      # Tighten this in production
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------------------------
# Load model package
# ---------------------------------------------------------------------------
try:
    pkg = joblib.load("./outputs/model.pkl")
except FileNotFoundError:
    raise RuntimeError(
        "model.pkl not found at ./outputs/model.pkl — "
        "run regression_model.py first to train and save the model."
    )

dt:      DecisionTreeRegressor = pkg["decision_tree"]
rf                              = pkg["random_forest"]
xgb                             = pkg["xgboost"]
weights: dict                   = pkg["weights"]        # {'Decision Tree': w, ...}
scaler                          = pkg["scaler"]
le_content                      = pkg["content_encoder"]
features: list                  = pkg["features"]


# ---------------------------------------------------------------------------
# Helper: weighted ensemble prediction
# ---------------------------------------------------------------------------
def weighted_predict(X_scaled: np.ndarray) -> np.ndarray:
    """Returns weighted-average CGPA predictions, clipped to [0, 4]."""
    preds = (
        weights["Decision Tree"] * dt.predict(X_scaled) +
        weights["Random Forest"] * rf.predict(X_scaled) +
        weights["XGBoost"]       * xgb.predict(X_scaled)
    )
    return np.clip(preds, 0.0, 4.0)


# ---------------------------------------------------------------------------
# Helper: Decision Tree path explanation
# ---------------------------------------------------------------------------
def explain_dt_path(X_scaled: np.ndarray, feature_names: list) -> list[str]:
    """
    Traces the Decision Tree nodes visited for a single student.
    Returns a list of human-readable rule strings in original (unscaled) units.
    """
    node_indicator = dt.decision_path(X_scaled.reshape(1, -1))
    node_ids       = node_indicator.indices
    tree           = dt.tree_
    rules          = []

    for node_id in node_ids[:-1]:
        feat_idx   = tree.feature[node_id]
        threshold  = tree.threshold[node_id]
        feat_name  = feature_names[feat_idx]

        left_child = tree.children_left[node_id]
        next_node  = node_ids[node_ids.tolist().index(node_id) + 1]
        direction  = "≤" if next_node == left_child else ">"

        # Convert threshold back from scaled → original units
        col_idx        = feature_names.index(feat_name)
        orig_threshold = (threshold * scaler.scale_[col_idx]
                          + scaler.mean_[col_idx])

        rules.append(f"{feat_name} {direction} {orig_threshold:.2f}")

    leaf_value = tree.value[node_ids[-1]][0][0]
    rules.append(f"Leaf → CGPA = {leaf_value:.3f}")
    return rules


# ---------------------------------------------------------------------------
# Helper: risk band from CGPA
# ---------------------------------------------------------------------------
def cgpa_to_risk(cgpa: float) -> str:
    if cgpa > 4.5:
        return "Low Risk"
    elif cgpa > 3.5:
        return "Moderate Risk"
    elif cgpa > 2.5:
        return "High Risk"
    else:
        return "Critical Risk"

# ---------------------------------------------------------------------------
# Helper: rule-based insights
# ---------------------------------------------------------------------------
def get_insights(student) -> list[str]:
    insights = []
    if student.attendance < 70:
        insights.append(f"⚠️ Attendance is {student.attendance:.0f}% — aim for ≥ 70%")
    if student.study_hours < 10:
        insights.append(f"📚 Study hours ({student.study_hours:.0f} hrs/week) are low — target ≥ 10")
    if student.lms_hours < 5:
        insights.append(f"💻 LMS time ({student.lms_hours:.1f} hrs/week) is low — aim for ≥ 5")
    if student.assignment_score < 10:
        insights.append(f"📝 Assignment score ({student.assignment_score:.0f}/20) below 50% — seek help")
    if student.midterm_score < 15:
        insights.append(f"📊 Midterm score ({student.midterm_score:.0f}/30) below 50% — review materials")
    if student.quiz_score < 7.5:
        insights.append(f"❓ Quiz score ({student.quiz_score:.0f}/15) below 50% — practice more")
    if student.lms_logins < 2:
        insights.append(f"🔗 LMS login frequency ({student.lms_logins:.0f}/week) is very low")
    if not insights:
        insights.append("✅ All indicators look healthy — keep up the excellent work!")
    return insights


# ---------------------------------------------------------------------------
# Pydantic schemas
# ---------------------------------------------------------------------------
class StudentInput(BaseModel):
    previous_gpa:     float = Field(..., ge=0.0, le=4.0,  description="Prior semester GPA (0–4)")
    study_hours:      float = Field(..., ge=0.0, le=168.0, description="Weekly study hours")
    attendance:       float = Field(..., ge=0.0, le=100.0, description="Attendance rate (%)")
    assignment_score: float = Field(..., ge=0.0, le=20.0,  description="Assignment score (out of 20)")
    midterm_score:    float = Field(..., ge=0.0, le=30.0,  description="Midterm score (out of 30)")
    quiz_score:       float = Field(..., ge=0.0, le=15.0,  description="Quiz score (out of 15)")
    lms_logins:       float = Field(..., ge=0.0,           description="LMS logins per week")
    lms_hours:        float = Field(..., ge=0.0,           description="Hours on LMS per week")
    content_type:     str   = Field(...,                   description="Preferred content type (e.g. Visual)")


class ModelBreakdownItem(BaseModel):
    model:      str
    prediction: float
    weight:     float
    weight_pct: float


class PredictionResponse(BaseModel):
    predicted_cgpa:  float
    risk_level:      str
    insights:        list[str]
    model_breakdown: list[ModelBreakdownItem]
    dt_path:         list[str]


# ---------------------------------------------------------------------------
# /predict endpoint
# ---------------------------------------------------------------------------
@app.post("/predict", response_model=PredictionResponse)
def predict(student: StudentInput):
    # 1. Build DataFrame with the exact column names used during training
    df = pd.DataFrame([{
        "Previous_GPA":                   student.previous_gpa,
        "Weekly_Study_Hours":             student.study_hours,
        "Attendance_Rate(%)":             student.attendance,
        "Assignment_Score(20)":           student.assignment_score,
        "Midterm_Score(30)":              student.midterm_score,
        "Quiz_Score(15)":                 student.quiz_score,
        "LMS_Login_Frequency(per_week)":  student.lms_logins,
        "Time_on_LMS_Platform(hrs/week)": student.lms_hours,
        "Preferred_Content_Type":         student.content_type,
    }])

    # 2. Encode categorical feature
    try:
        df["Preferred_Content_Type"] = le_content.transform(df["Preferred_Content_Type"])
    except ValueError:
        valid = list(le_content.classes_)
        raise HTTPException(
            status_code=422,
            detail=f"Invalid content_type '{student.content_type}'. Valid values: {valid}"
        )

    # 3. Scale — use the same scaler fitted during training
    scaled = scaler.transform(df[features])

    # 4. Per-model predictions
    dt_pred  = float(np.clip(dt.predict(scaled)[0],  0.0, 4.0))
    rf_pred  = float(np.clip(rf.predict(scaled)[0],  0.0, 4.0))
    xgb_pred = float(np.clip(xgb.predict(scaled)[0], 0.0, 4.0))

    # 5. Weighted ensemble prediction
    predicted_cgpa = float(weighted_predict(scaled)[0])

    # 6. Model breakdown (for front-end chart)
    model_breakdown = [
        ModelBreakdownItem(
            model="Decision Tree",
            prediction=round(dt_pred, 3),
            weight=round(weights["Decision Tree"], 4),
            weight_pct=round(weights["Decision Tree"] * 100, 1),
        ),
        ModelBreakdownItem(
            model="Random Forest",
            prediction=round(rf_pred, 3),
            weight=round(weights["Random Forest"], 4),
            weight_pct=round(weights["Random Forest"] * 100, 1),
        ),
        ModelBreakdownItem(
            model="XGBoost",
            prediction=round(xgb_pred, 3),
            weight=round(weights["XGBoost"], 4),
            weight_pct=round(weights["XGBoost"] * 100, 1),
        ),
    ]

    # 7. Decision Tree explanation path
    dt_path = explain_dt_path(scaled[0], features)

    # 8. Risk band + insights
    risk_level = cgpa_to_risk(predicted_cgpa)
    insights   = get_insights(student)

    return PredictionResponse(
        predicted_cgpa=round(predicted_cgpa, 3),
        risk_level=risk_level,
        insights=insights,
        model_breakdown=model_breakdown,
        dt_path=dt_path,
    )


# ---------------------------------------------------------------------------
# /health endpoint — quick liveness check
# ---------------------------------------------------------------------------
@app.get("/health")
def health():
    return {
        "status": "ok",
        "models_loaded": ["decision_tree", "random_forest", "xgboost"],
        "valid_content_types": list(le_content.classes_),
    }


# ---------------------------------------------------------------------------
# Run with: uvicorn api:app --reload --port 8000
# ---------------------------------------------------------------------------
