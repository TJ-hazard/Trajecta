"""
Risk model wrapper: turns a student's course record into the model's inputs,
predicts P(fail or withdraw) and explains each prediction with SHAP values
(XGBoost's built-in TreeSHAP).
"""

import math

import joblib
import numpy as np
import pandas as pd
import xgboost as xgb

from app.config import MODEL_PATH, OULAD_COURSE_DAYS, TYPICAL_UNITS

RECENT_WEEKS = 2
# Features that are context rather than something the student or advisor can act on
NOT_EXPLAINED = {"progress"}
# Yes/no features have a "good" value. The model occasionally gives them a small
# counterintuitive push (e.g. "no forum posts" lowering risk); such items are left
# out of explanations rather than shown as a confusing reason.
GOOD_VALUE = {"forum_active": 1, "prev_attempts": 0}
# The three score features are closely related (identical after one submission), and
# SHAP can split their credit in opposite directions. They are explained as one factor.
SCORE_FEATURES = ("score_avg", "score_min", "score_last")


class Predictor:
    def __init__(self):
        if not MODEL_PATH.exists():
            raise RuntimeError(
                f"Risk model not found at {MODEL_PATH}. From backend/, run:\n"
                "  python ml/prepare_data.py\n  python ml/train.py"
            )
        package = joblib.load(MODEL_PATH)
        self.model = package["model"]
        self.features = package["features"]
        self.thresholds = package["thresholds"]
        self.metrics = package["metrics"]
        self.version = package["version"]
        self.trained_on = package["trained_on"]

    # ── inputs ────────────────────────────────────────────────
    def build_inputs(self, course, enrolment, week, total_weeks, semester_units):
        """Model inputs for one course as seen at the end of `week`, plus the raw
        values used to phrase explanations."""
        scores = {s["id"]: s for s in enrolment["assessments"]}
        due = [a for a in course["assessments"] if a["due_week"] <= week]
        submitted = sorted(
            [(a, scores[a["id"]]) for a in course["assessments"]
             if scores.get(a["id"], {}).get("submitted_week") is not None
             and scores[a["id"]]["submitted_week"] <= week],
            key=lambda pair: pair[1]["submitted_week"],
        )
        pcts = [s["score"] / a["max"] * 100 for a, s in submitted]
        n_late = sum(1 for a, s in submitted if s["submitted_week"] > a["due_week"])

        activity = enrolment["activity"]
        clicks = activity["weekly_clicks"][:week]
        active_days = activity["weekly_active_days"][:week]
        median = course["class_median_weekly_clicks"]
        recent = clicks[-RECENT_WEEKS:]

        day = week * 7
        last_active = self._last_active_day(activity, week)
        days_idle = day - last_active if last_active is not None else day
        day_scale = OULAD_COURSE_DAYS / (total_weeks * 7)

        values = {
            "progress": week / total_weeks,
            "score_avg": float(np.mean(pcts)) if pcts else math.nan,
            "score_min": float(min(pcts)) if pcts else math.nan,
            "score_last": float(pcts[-1]) if pcts else math.nan,
            "submission_rate": min(len(submitted) / len(due), 1.0) if due else math.nan,
            "late_rate": n_late / len(submitted) if submitted else math.nan,
            "clicks_rel": sum(clicks) / (median * week) if week else 0.0,
            "recent_clicks_rel": sum(recent) / (median * len(recent)) if recent else 0.0,
            "active_day_rate": sum(active_days) / day if day else 0.0,
            "days_since_active": days_idle * day_scale,
            "forum_active": int(activity["forum_posts"] > 0),
            "prev_attempts": enrolment["attempt"] - 1,
            "credit_load_rel": semester_units / TYPICAL_UNITS,
            "course_pass_rate": course["historical_pass_rate"],
        }
        raw = {
            "week": week,
            "n_due": len(due),
            "n_submitted": len(submitted),
            "n_late": n_late,
            "days_idle": days_idle,
            "active_days": sum(active_days),
            "days_elapsed": day,
            "forum_posts": activity["forum_posts"],
            "units": semester_units,
            "attempt": enrolment["attempt"],
        }
        return values, raw

    @staticmethod
    def _last_active_day(activity, week):
        clicks = activity["weekly_clicks"][:week]
        active_weeks = [i for i, c in enumerate(clicks, start=1) if c > 0]
        if not active_weeks:
            return None
        last_week = active_weeks[-1]
        stored = activity["last_active_day"]
        # The stored day applies when it falls in that week; otherwise assume the end of that week
        return stored if (last_week - 1) * 7 < stored <= last_week * 7 else last_week * 7

    # ── prediction ────────────────────────────────────────────
    def predict(self, rows):
        """rows: list of feature dicts. Returns list of (probability, level, contributions)."""
        if not rows:
            return []
        X = pd.DataFrame(rows)[self.features]
        probs = self.model.predict_proba(X)[:, 1]
        contribs = self.model.get_booster().predict(xgb.DMatrix(X), pred_contribs=True)[:, :-1]
        return [(float(p), self.level(p), dict(zip(self.features, c.tolist()))) for p, c in zip(probs, contribs)]

    def level(self, p):
        if p >= self.thresholds["high"]:
            return "high"
        if p >= self.thresholds["medium"]:
            return "medium"
        return "low"

    # ── explanation ───────────────────────────────────────────
    def explain(self, values, raw, contributions, n_risks=3, n_strengths=2):
        """Top factors raising and lowering risk, in plain English."""
        def sensible(f, c):
            if f not in GOOD_VALUE:
                return True
            is_good = values[f] == GOOD_VALUE[f]
            return (is_good and c < 0) or (not is_good and c > 0)

        contributions = {f: c for f, c in contributions.items() if f not in SCORE_FEATURES} | {
            "coursework_scores": sum(contributions[f] for f in SCORE_FEATURES)
        }
        ranked = sorted(
            ((f, c) for f, c in contributions.items()
             if f not in NOT_EXPLAINED and abs(c) > 0.02 and sensible(f, c)),
            key=lambda fc: abs(fc[1]), reverse=True,
        )
        def top(items, n):
            out, seen = [], set()
            for f, c in items:
                reason = self._reason(f, c, values, raw)
                if reason and reason["text"] not in seen:  # e.g. "No coursework has been assessed yet" once
                    seen.add(reason["text"])
                    out.append(reason)
            return out[:n]

        return top([fc for fc in ranked if fc[1] > 0], n_risks), top([fc for fc in ranked if fc[1] < 0], n_strengths)

    @staticmethod
    def _reason(feature, contribution, v, raw):
        text = {
            "coursework_scores": lambda: (
                f"Coursework score of {v['score_avg']:.0f}% so far" if raw["n_submitted"] == 1
                else f"Coursework scores average {v['score_avg']:.0f}% "
                     f"(lowest {v['score_min']:.0f}%, latest {v['score_last']:.0f}%)"
            ),
            "submission_rate": lambda: f"Submitted {raw['n_submitted']} of {raw['n_due']} assessments due so far",
            "late_rate": lambda: (f"{raw['n_late']} of {raw['n_submitted']} submissions were late" if raw["n_late"]
                                  else "No late submissions"),
            "clicks_rel": lambda: f"Online activity this semester is {v['clicks_rel']:.0%} of the class median",
            "recent_clicks_rel": lambda: f"Online activity in the last {RECENT_WEEKS} weeks is "
                                         f"{v['recent_clicks_rel']:.0%} of the class median",
            "active_day_rate": lambda: f"Active online on {raw['active_days']} of {raw['days_elapsed']} days",
            "days_since_active": lambda: (f"No online activity for {raw['days_idle']} days" if raw["days_idle"] > 3
                                          else "Active online in the last few days"),
            "forum_active": lambda: ("Has taken part in the course forum" if v["forum_active"]
                                     else "Has not taken part in the course forum"),
            "prev_attempts": lambda: ("Repeating this course" if raw["attempt"] > 1
                                      else "First attempt at this course"),
            "credit_load_rel": lambda: f"Carrying {raw['units']} units this semester",
            "course_pass_rate": lambda: f"Historically {v['course_pass_rate']:.0%} of students pass this course",
        }.get(feature)
        if text is None:
            return None
        # NaN inputs (e.g. no coursework yet) get a neutral phrasing
        value = v["score_avg"] if feature == "coursework_scores" else v.get(feature)
        if isinstance(value, float) and math.isnan(value):
            if feature in ("coursework_scores", "submission_rate", "late_rate"):
                return {"feature": feature, "text": "No coursework has been assessed yet",
                        "effect": "raises" if contribution > 0 else "lowers", "impact": round(contribution, 3)}
        return {"feature": feature, "text": text(), "effect": "raises" if contribution > 0 else "lowers",
                "impact": round(contribution, 3)}


predictor = Predictor()
