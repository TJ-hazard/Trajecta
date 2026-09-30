"""
Train the Trajecta risk model: P(student fails or withdraws from a course).

- Split by student, so no student appears in both training and test data.
- XGBoost model, compared against a logistic-regression baseline.
- Risk thresholds are tuned on a validation set:
    Medium = catch at least 80% of at-risk students (recall)
    High   = at least 80% of flagged students are truly at risk (precision)
- Reports AUC, recall/precision and calibration, overall and per snapshot.

Run from backend/ (after prepare_data.py):  python ml/train.py
Output: models/risk_model.joblib, models/metrics.json
"""

import json
from datetime import date
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
import xgboost as xgb
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import brier_score_loss, precision_score, recall_score, roc_auc_score
from sklearn.model_selection import GroupShuffleSplit
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

from prepare_data import FEATURES, OUT_PATH as FEATURES_PATH

BACKEND_DIR = Path(__file__).resolve().parents[1]
MODEL_DIR = BACKEND_DIR / "models"
SEED = 42
TARGET_RECALL = 0.80     # Medium threshold
TARGET_PRECISION = 0.80  # High threshold


def split_by_student(df, test_size, seed):
    splitter = GroupShuffleSplit(n_splits=1, test_size=test_size, random_state=seed)
    a, b = next(splitter.split(df, groups=df.id_student))
    return df.iloc[a], df.iloc[b]


def pick_thresholds(y, p):
    """Medium: highest threshold still catching TARGET_RECALL of at-risk students.
    High: lowest threshold where TARGET_PRECISION of flagged students are at risk."""
    grid = np.round(np.arange(0.05, 0.96, 0.01), 2)
    medium = max(t for t in grid if recall_score(y, p >= t) >= TARGET_RECALL)
    high = min(t for t in grid if (p >= t).any() and precision_score(y, p >= t) >= TARGET_PRECISION)
    return float(medium), float(max(high, medium))


def evaluate(y, p, thresholds):
    med, high = thresholds["medium"], thresholds["high"]
    return {
        "n": int(len(y)),
        "at_risk_rate": round(float(y.mean()), 3),
        "auc": round(roc_auc_score(y, p), 3),
        "brier": round(brier_score_loss(y, p), 3),
        "recall_medium_or_high": round(recall_score(y, p >= med), 3),
        "precision_medium_or_high": round(precision_score(y, p >= med), 3),
        "recall_high": round(recall_score(y, p >= high), 3),
        "precision_high": round(precision_score(y, p >= high), 3),
    }


def calibration_table(y, p, bins=10):
    """Predicted vs. actual at-risk rate per probability bin."""
    df = pd.DataFrame({"y": y, "p": p})
    df["bin"] = pd.cut(df.p, np.linspace(0, 1, bins + 1), include_lowest=True)
    t = df.groupby("bin", observed=True).agg(predicted=("p", "mean"), actual=("y", "mean"), n=("y", "size"))
    return [{"predicted": round(r.predicted, 3), "actual": round(r.actual, 3), "n": int(r.n)} for r in t.itertuples()]


def main():
    df = pd.read_csv(FEATURES_PATH)
    train_full, test = split_by_student(df, test_size=0.20, seed=SEED)
    train, valid = split_by_student(train_full, test_size=0.15, seed=SEED)
    print(f"Students  train {train.id_student.nunique():,} | valid {valid.id_student.nunique():,} "
          f"| test {test.id_student.nunique():,}")

    X_tr, y_tr = train[FEATURES], train.at_risk
    X_va, y_va = valid[FEATURES], valid.at_risk
    X_te, y_te = test[FEATURES], test.at_risk

    # --- Baseline: logistic regression ---
    baseline = make_pipeline(SimpleImputer(strategy="median", add_indicator=True), StandardScaler(),
                             LogisticRegression(max_iter=2000))
    baseline.fit(X_tr, y_tr)

    # --- Main model: XGBoost (handles missing values natively) ---
    model = xgb.XGBClassifier(
        n_estimators=2000, learning_rate=0.03, max_depth=5, min_child_weight=5,
        subsample=0.8, colsample_bytree=0.8, reg_lambda=1.0,
        eval_metric="logloss", early_stopping_rounds=100, random_state=SEED, n_jobs=-1,
    )
    model.fit(X_tr, y_tr, eval_set=[(X_va, y_va)], verbose=False)
    print(f"XGBoost stopped at {model.best_iteration + 1} trees")

    p_va = model.predict_proba(X_va)[:, 1]
    medium, high = pick_thresholds(y_va, p_va)
    thresholds = {"medium": medium, "high": high}
    print(f"Thresholds  Medium >= {medium:.2f}  |  High >= {high:.2f}")

    # --- Test-set evaluation ---
    p_te = model.predict_proba(X_te)[:, 1]
    p_base = baseline.predict_proba(X_te)[:, 1]
    metrics = {
        "overall": evaluate(y_te, p_te, thresholds),
        "baseline_logistic_regression": evaluate(y_te, p_base, thresholds),
        "by_snapshot_day": {
            int(d): evaluate(y_te[test.snapshot_day == d], p_te[test.snapshot_day == d], thresholds)
            for d in sorted(test.snapshot_day.unique())
        },
        "calibration": calibration_table(y_te, p_te),
    }

    # Global importance = mean |SHAP value| per feature (XGBoost's built-in TreeSHAP)
    contribs = model.get_booster().predict(xgb.DMatrix(X_te), pred_contribs=True)[:, :-1]
    importance = pd.Series(np.abs(contribs).mean(axis=0), index=FEATURES).sort_values(ascending=False)
    metrics["feature_importance"] = importance.round(4).to_dict()

    # --- Save ---
    MODEL_DIR.mkdir(exist_ok=True)
    joblib.dump({
        "model": model,
        "features": FEATURES,
        "thresholds": thresholds,
        "trained_on": "OULAD (Open University Learning Analytics Dataset), CC-BY 4.0",
        "version": date.today().isoformat(),
        "metrics": metrics,
    }, MODEL_DIR / "risk_model.joblib")
    (MODEL_DIR / "metrics.json").write_text(json.dumps(metrics, indent=2))

    # --- Report ---
    o, b = metrics["overall"], metrics["baseline_logistic_regression"]
    print(f"\nTest set: {o['n']:,} snapshots, {o['at_risk_rate']:.0%} at risk")
    print(f"{'':28}{'XGBoost':>10}{'Baseline':>10}")
    for k in ["auc", "brier", "recall_medium_or_high", "precision_medium_or_high", "recall_high", "precision_high"]:
        print(f"{k:28}{o[k]:>10}{b[k]:>10}")
    print("\nBy snapshot day (XGBoost):")
    print(pd.DataFrame(metrics["by_snapshot_day"]).T[["n", "at_risk_rate", "auc", "recall_medium_or_high",
                                                       "precision_high"]])
    print("\nCalibration (predicted vs actual):")
    print(pd.DataFrame(metrics["calibration"]).to_string(index=False))
    print("\nFeature importance (mean |SHAP|):")
    print(importance.round(3).to_string())


if __name__ == "__main__":
    main()
