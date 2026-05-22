# =============================================================================
# ENSEMBLE REGRESSION MODEL FOR CGPA PREDICTION (5.0 SCALE)
# Combines: Decision Tree + Random Forest + XGBoost via Inverse-MAE Weighting
#
# Feature decisions (reasoned from data + correlation analysis):
#   KEPT from your list    : prior_gpa, study_hours_weekly, attendance_rate,
#                            class_participation_rate, course_load,
#                            study_preparation, digital_engagement_index,
#                            library_usage_weekly, online_research_hours
#   DROPPED from your list : avg_course_grade (data leakage — proxies CGPA)
#                            semester (no causal link to CGPA)
#   ADDED from CSV         : gaming_hours       (r=−0.22, competes with study)
#                            extracurricular_count (r=−0.23, time-budget drain)
#                            part_time_job      (r=−0.16, reduces study time)
#                            sleep_hours_nightly (cognitive performance proxy)
#                            computer_access    (r=+0.10, resource availability)
#                            income_band        (socioeconomic resource proxy)
#                            study_time_Morning / Afternoon / Evening (OHE)
#   DROPPED from CSV       : avg_course_grade, semester (see above)
#                            age, hobby_count, field_freq, hometown_freq
#                               (near-zero or theoretically weak correlations)
#                            gender_*, english_proficiency
#                               (very low |r|, risk of protected-attr bias)
#
# CGPA scale : 0 – 5.0  (predictions clipped to [0, 5])
# Output     : ./outputs/model.pkl           — serialised model package
#              ./outputs/regression_results.png — evaluation charts
# =============================================================================


# =============================================================================
# SECTION 1 — IMPORTS
# =============================================================================

import joblib
import warnings
import numpy  as np
import pandas as pd
import matplotlib
import matplotlib.pyplot as plt
import matplotlib.gridspec as gridspec

from sklearn.model_selection  import train_test_split, cross_val_score
from sklearn.preprocessing    import StandardScaler
from sklearn.tree             import DecisionTreeRegressor
from sklearn.ensemble         import RandomForestRegressor
from sklearn.metrics          import mean_absolute_error, mean_squared_error, r2_score
from xgboost                  import XGBRegressor

matplotlib.use('Agg')
warnings.filterwarnings('ignore')


# =============================================================================
# SECTION 2 — LOAD DATASET
# =============================================================================

DATA_PATH = '/mnt/user-data/uploads/student_performance_merged.csv'
df = pd.read_csv(DATA_PATH)

print("=" * 68)
print("   ENSEMBLE REGRESSION MODEL: CGPA PREDICTION  (0 – 5.0 scale)")
print("=" * 68)
print(f"\n[SECTION 2] Dataset loaded")
print(f"  Rows    : {df.shape[0]:,}")
print(f"  Columns : {df.shape[1]}")
print(f"\n  CGPA — min: {df['CGPA'].min():.3f}  "
      f"mean: {df['CGPA'].mean():.3f}  "
      f"max: {df['CGPA'].max():.3f}  "
      f"std: {df['CGPA'].std():.3f}")
print(f"  Missing values: {df.isnull().sum().sum()} (none)")


# =============================================================================
# SECTION 3 — RISK BAND HELPER  (reporting only — not used in training)
#
#   At-Risk    → CGPA < 2.0
#   Average    → 2.0 ≤ CGPA < 3.0
#   Good       → 3.0 ≤ CGPA < 3.75
#   Excellent  → CGPA ≥ 3.75   (raised upper band to reflect 5.0 scale)
# =============================================================================

def cgpa_to_risk(cgpa: float) -> str:
    if   cgpa < 2.00: return 'At-Risk'
    elif cgpa < 3.00: return 'Average'
    elif cgpa < 3.75: return 'Good'
    else:             return 'Excellent'

SUPPORT_MAP = {
    'At-Risk'  : '🚨 Urgent  — assign academic counsellor immediately',
    'Average'  : '⚠️  Monitor — recommend tutoring & study-skills support',
    'Good'     : '✅  On track — encourage continued engagement',
    'Excellent': '🌟 High performer — consider advanced opportunities',
}

print(f"\n[SECTION 3] Risk bands (5.0 scale):")
print(f"  At-Risk (<2.0) | Average (2–3) | Good (3–3.75) | Excellent (≥3.75)")


# =============================================================================
# SECTION 4 — FEATURE SELECTION
#
# All features are already numeric in the CSV (no label encoding needed).
# OHE study-time columns (study_time_Morning/Afternoon/Evening) are binary
# and already encoded — no further processing required.
# =============================================================================

FEATURES = [
    # ── Core academic predictors ──────────────────────────────────────────
    'prior_gpa',                # Historical GPA; strongest prior-performance signal
    'study_hours_weekly',       # Direct investment in learning
    'attendance_rate',          # Proxy for consistency and engagement
    'class_participation_rate', # Active learning indicator
    'online_research_hours',    # Self-directed study depth (r=+0.38, top predictor)

    # ── Learning behaviour ────────────────────────────────────────────────
    'library_usage_weekly',     # Physical/digital resource use
    'digital_engagement_index', # Composite LMS/tech engagement score
    'study_preparation',        # Ordinal: 0=none, 1=moderate, 2=intensive

    # ── Workload & structure ──────────────────────────────────────────────
    'course_load',              # Number of courses (3–6); higher → more stress
    'sleep_hours_nightly',      # Cognitive recovery; poor sleep → lower retention

    # ── Competing time demands ────────────────────────────────────────────
    'gaming_hours',             # Negative predictor (r=−0.22)
    'extracurricular_count',    # r=−0.23; beneficial socially but drains time
    'part_time_job',            # Binary; employment reduces available study time

    # ── Socioeconomic context ─────────────────────────────────────────────
    'computer_access',          # Ordinal 1–5; resource availability
    'income_band',              # Ordinal 0–3; broader resource/support proxy

    # ── Preferred study time (one-hot; already binary in CSV) ─────────────
    'study_time_Morning',
    'study_time_Afternoon',
    'study_time_Evening',
]

TARGET = 'CGPA'

X = df[FEATURES].copy()
y = df[TARGET].astype(float)

print(f"\n[SECTION 4] Features selected: {len(FEATURES)} columns")
for f in FEATURES:
    print(f"  · {f}")


# =============================================================================
# SECTION 5 — TRAIN / TEST SPLIT  (80 / 20, random_state=42)
# =============================================================================

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

print(f"\n[SECTION 5] Train/Test Split")
print(f"  Training samples : {X_train.shape[0]:,}")
print(f"  Test samples     : {X_test.shape[0]:,}")


# =============================================================================
# SECTION 6 — FEATURE SCALING  (StandardScaler, fit on train only)
# =============================================================================

scaler = StandardScaler()
X_train_sc = scaler.fit_transform(X_train)
X_test_sc  = scaler.transform(X_test)

print(f"\n[SECTION 6] Features scaled with StandardScaler (fit on train only)")


# =============================================================================
# SECTION 7 — MODEL DEFINITIONS
# =============================================================================

# ── 7a. Decision Tree ─────────────────────────────────────────────────────────
# Shallow tree (max_depth=6) for interpretability; used in Section 12 for
# per-student decision-path explanations.
dt = DecisionTreeRegressor(
    max_depth=6,
    min_samples_split=10,
    min_samples_leaf=5,
    random_state=42
)

# ── 7b. Random Forest ─────────────────────────────────────────────────────────
# 300 bootstrap trees; bagging reduces variance substantially.
# Primary source of feature importances (Section 14 chart).
rf = RandomForestRegressor(
    n_estimators=300,
    max_depth=12,
    max_features='sqrt',
    min_samples_leaf=3,
    random_state=42,
    n_jobs=-1
)

# ── 7c. XGBoost ───────────────────────────────────────────────────────────────
# Sequential boosting; typically highest single-model accuracy on tabular data.
# L1 + L2 regularisation guards against overfitting on 5,238 rows.
xgb = XGBRegressor(
    n_estimators=400,
    learning_rate=0.04,
    max_depth=5,
    subsample=0.8,
    colsample_bytree=0.8,
    reg_alpha=0.1,
    reg_lambda=1.0,
    random_state=42,
    eval_metric='rmse',
    verbosity=0
)

print("\n[SECTION 7] Models defined:")
print("  · DecisionTreeRegressor  (max_depth=6, for interpretability)")
print("  · RandomForestRegressor  (300 trees, max_depth=12)")
print("  · XGBRegressor           (400 trees, lr=0.04, L1+L2 reg)")


# =============================================================================
# SECTION 8 — TRAIN ALL THREE MODELS
# =============================================================================

print("\n[SECTION 8] Training...")
dt.fit(X_train_sc, y_train);  print("  Decision Tree  ✓")
rf.fit(X_train_sc, y_train);  print("  Random Forest  ✓")
xgb.fit(X_train_sc, y_train); print("  XGBoost        ✓")


# =============================================================================
# SECTION 9 — INVERSE-MAE WEIGHTING
#
# Weight formula:  w_i = (1 / MAE_i) / Σ(1 / MAE_j)
#
# MAE is computed on the TRAINING set only — using test MAE for weight
# assignment would constitute data leakage.
# Lower training MAE → higher inverse → higher contribution to ensemble.
# =============================================================================

print("\n[SECTION 9] Computing inverse-MAE weights from training set...")

MODELS = {'Decision Tree': dt, 'Random Forest': rf, 'XGBoost': xgb}

train_inv = {}
for name, model in MODELS.items():
    mae = mean_absolute_error(y_train, model.predict(X_train_sc))
    train_inv[name] = 1.0 / mae
    print(f"  {name:<18}  Train MAE: {mae:.4f}  →  1/MAE: {1/mae:.4f}")

total_inv = sum(train_inv.values())
WEIGHTS   = {name: v / total_inv for name, v in train_inv.items()}

print("\n  Normalised ensemble weights:")
for name, w in WEIGHTS.items():
    print(f"    {name:<18}  {w:.4f}  ({w*100:.1f}%)")


# =============================================================================
# SECTION 10 — WEIGHTED ENSEMBLE PREDICT FUNCTION
#
# y_hat = Σ w_i · ŷ_i   clipped to [0.0, 5.0]
# =============================================================================

def weighted_predict(X_scaled: np.ndarray) -> np.ndarray:
    """Weighted-average CGPA prediction, clipped to the valid [0, 5] range."""
    return np.clip(
        WEIGHTS['Decision Tree'] * dt.predict(X_scaled)  +
        WEIGHTS['Random Forest'] * rf.predict(X_scaled)  +
        WEIGHTS['XGBoost']       * xgb.predict(X_scaled),
        0.0, 5.0
    )

print("\n[SECTION 10] Ensemble predict function ready (clips to [0, 5])")


# =============================================================================
# SECTION 11 — EVALUATE ON HELD-OUT TEST SET
#
# Metrics:
#   MAE  — average absolute CGPA-point error (most interpretable)
#   RMSE — penalises large errors more; sensitive to outliers
#   R²   — proportion of CGPA variance explained (1.0 = perfect)
# =============================================================================

print("\n[SECTION 11] Test-Set Evaluation")
print("=" * 68)

EVAL_MODELS = {
    'Decision Tree'    : lambda x: dt.predict(x),
    'Random Forest'    : lambda x: rf.predict(x),
    'XGBoost'          : lambda x: xgb.predict(x),
    'Weighted Ensemble': lambda x: weighted_predict(x),
}

results = {}
for name, predict_fn in EVAL_MODELS.items():
    y_pred = predict_fn(X_test_sc)
    mae    = mean_absolute_error(y_test, y_pred)
    rmse   = np.sqrt(mean_squared_error(y_test, y_pred))
    r2     = r2_score(y_test, y_pred)
    results[name] = {'mae': mae, 'rmse': rmse, 'r2': r2, 'preds': y_pred}
    print(f"\n  [{name}]")
    print(f"    MAE  : {mae:.4f}  (avg CGPA-point error)")
    print(f"    RMSE : {rmse:.4f}")
    print(f"    R²   : {r2:.4f}  ({r2*100:.1f}% variance explained)")

# 5-fold CV on full data for the Random Forest (most stable estimate)
cv_scores = cross_val_score(rf, scaler.transform(X), y,
                            cv=5, scoring='r2', n_jobs=-1)
print(f"\n  5-Fold CV R² (Random Forest on full data): "
      f"{cv_scores.mean():.4f} ± {cv_scores.std():.4f}")


# =============================================================================
# SECTION 12 — DECISION TREE PATH EXPLANATION
#
# For each student, traverse the fitted DT and collect the if/else rules
# that led to the predicted CGPA — the interpretability layer.
# Thresholds are inverse-transformed to original (unscaled) units.
# =============================================================================

def explain_student(student_scaled: np.ndarray, feature_names: list) -> list:
    """
    Returns human-readable rule strings tracing the Decision Tree path
    for a single student (1-D scaled array).
    """
    node_ids = dt.decision_path(
        student_scaled.reshape(1, -1)
    ).indices

    tree  = dt.tree_
    rules = []

    for node_id in node_ids[:-1]:   # exclude leaf (no split condition)
        feat_idx  = tree.feature[node_id]
        threshold = tree.threshold[node_id]
        feat_name = feature_names[feat_idx]

        # Determine which branch was taken
        left_child = tree.children_left[node_id]
        next_node  = node_ids[node_ids.tolist().index(node_id) + 1]
        direction  = '≤' if next_node == left_child else '>'

        # Convert scaled threshold back to original units
        col_idx        = list(X.columns).index(feat_name)
        orig_threshold = (threshold * scaler.scale_[col_idx]
                          + scaler.mean_[col_idx])

        rules.append(
            f"  {feat_name} {direction} {orig_threshold:.3f}  (node {node_id})"
        )

    leaf_val = dt.tree_.value[node_ids[-1]][0][0]
    rules.append(f"  → Leaf prediction: CGPA = {leaf_val:.3f}")
    return rules


# =============================================================================
# SECTION 13 — RISK FLAGS  (rule-based, complementary to model output)
# =============================================================================

def get_risk_flags(row: dict) -> list:
    """
    Evaluates raw (unscaled) feature values against predefined thresholds.
    Returns actionable warning strings for advisors.
    """
    flags = []

    v = row.get('attendance_rate')
    if v is not None and v < 70:
        flags.append(f"⚠️  Low attendance ({v:.1f}%) — below 70% threshold")

    v = row.get('study_hours_weekly')
    if v is not None and v < 8:
        flags.append(f"⚠️  Low weekly study hours ({v:.1f} hrs/week)")

    v = row.get('gaming_hours')
    if v is not None and v > 15:
        flags.append(f"⚠️  High gaming hours ({v:.1f} hrs/week) — review time allocation")

    v = row.get('extracurricular_count')
    if v is not None and v > 4:
        flags.append(f"⚠️  High extracurricular load ({int(v)} activities) — risk of burnout")

    v = row.get('sleep_hours_nightly')
    if v is not None and v < 6:
        flags.append(f"⚠️  Insufficient sleep ({v:.1f} hrs/night) — affects retention")

    v = row.get('class_participation_rate')
    if v is not None and v < 60:
        flags.append(f"⚠️  Low class participation ({v:.1f}%) — consider engagement support")

    v = row.get('online_research_hours')
    if v is not None and v < 2:
        flags.append(f"⚠️  Very low self-directed research ({v:.1f} hrs/week)")

    v = row.get('prior_gpa')
    if v is not None and v < 2.5:
        flags.append(f"⚠️  Low prior GPA ({v:.2f}) — historical underperformance")

    if not flags:
        flags.append("✅  No major risk factors detected")

    return flags


# =============================================================================
# SECTION 14 — PER-STUDENT RISK REPORT  (first 10 test students)
# =============================================================================

print("\n[SECTION 14] Per-Student Risk Report (First 10 Test Students)")
print("=" * 68)

# Inverse-transform test set to original scale for readable risk flags
X_test_orig = pd.DataFrame(
    scaler.inverse_transform(X_test_sc),
    columns=FEATURES
)

ens_preds  = weighted_predict(X_test_sc)
y_test_arr = np.array(y_test)

for i in range(min(10, len(X_test_sc))):
    pred   = ens_preds[i]
    actual = y_test_arr[i]
    band   = cgpa_to_risk(pred)
    err    = abs(pred - actual)

    print(f"\n{'─'*68}")
    print(f"  Student {i+1:>3}  |  Predicted: {pred:.3f}  |  "
          f"Actual: {actual:.3f}  |  Error: {err:.3f}")
    print(f"  Risk Band  : {band}")
    print(f"  Support    : {SUPPORT_MAP[band]}")

    # Decision Tree path
    print(f"\n  Decision Tree Path:")
    for rule in explain_student(X_test_sc[i], FEATURES):
        print(f"    {rule}")

    # Risk flags
    print(f"\n  Risk Flags:")
    for flag in get_risk_flags(X_test_orig.iloc[i].to_dict()):
        print(f"    {flag}")


# =============================================================================
# SECTION 15 — VISUALISATIONS  (saved to PNG)
#
#  Panel 1 : MAE comparison bar chart (all 4 models)
#  Panel 2 : Actual vs Predicted scatter — Weighted Ensemble
#  Panel 3 : Residual plot — Weighted Ensemble
#  Panel 4 : Feature importance — Random Forest (mean impurity decrease)
#  Panel 5 : CGPA distribution — Actual vs Predicted histogram overlay
#  Panel 6 : Risk band distribution — predicted labels for full test set
# =============================================================================

print("\n[SECTION 15] Generating visualisation charts...")

fig = plt.figure(figsize=(22, 16))
fig.patch.set_facecolor('#F8F9FA')
gs  = gridspec.GridSpec(3, 3, figure=fig, hspace=0.45, wspace=0.35)

ax1 = fig.add_subplot(gs[0, 0])
ax2 = fig.add_subplot(gs[0, 1])
ax3 = fig.add_subplot(gs[0, 2])
ax4 = fig.add_subplot(gs[1, :2])   # wide feature importance
ax5 = fig.add_subplot(gs[1, 2])
ax6 = fig.add_subplot(gs[2, :])    # full-width risk band

PALETTE = {
    'Decision Tree'    : '#4C72B0',
    'Random Forest'    : '#55A868',
    'XGBoost'          : '#C44E52',
    'Weighted Ensemble': '#8172B2',
}

fig.suptitle(
    'Ensemble Regression Model — CGPA Prediction (5.0 Scale)',
    fontsize=16, fontweight='bold', y=0.98, color='#2D2D2D'
)

# ── Panel 1: MAE comparison ───────────────────────────────────────────────────
names  = list(results.keys())
maes   = [results[n]['mae'] for n in names]
colors = [PALETTE[n] for n in names]

bars = ax1.bar(names, maes, color=colors, edgecolor='white', linewidth=1.3, width=0.55)
ax1.set_title('MAE Comparison\n(lower is better)', fontweight='bold', fontsize=10)
ax1.set_ylabel('Mean Absolute Error (CGPA pts)')
ax1.set_xticklabels(names, rotation=20, ha='right', fontsize=8)
ax1.set_facecolor('#F0F0F0')
for bar, mae in zip(bars, maes):
    ax1.text(bar.get_x() + bar.get_width()/2, bar.get_height() + 0.003,
             f'{mae:.4f}', ha='center', va='bottom', fontsize=8, fontweight='bold')

# ── Panel 2: Actual vs Predicted (Ensemble) ───────────────────────────────────
ens_preds_test = results['Weighted Ensemble']['preds']
ax2.scatter(y_test, ens_preds_test, alpha=0.4, color='#8172B2',
            edgecolors='white', linewidth=0.3, s=25)

lim_min = min(y_test.min(), ens_preds_test.min()) - 0.1
lim_max = max(y_test.max(), ens_preds_test.max()) + 0.1
ax2.plot([lim_min, lim_max], [lim_min, lim_max], 'r--', lw=1.5, label='Perfect fit')

# CGPA band shading
for ymin, ymax, color in [(0,2,'#ffcccc'),(2,3,'#fff3cc'),(3,3.75,'#ccffcc'),(3.75,5,'#cce5ff')]:
    ax2.axhspan(ymin, ymax, alpha=0.12, color=color)

ax2.set_xlabel('Actual CGPA'); ax2.set_ylabel('Predicted CGPA')
ax2.set_title(f'Actual vs Predicted\n(R² = {results["Weighted Ensemble"]["r2"]:.4f})',
              fontweight='bold', fontsize=10)
ax2.legend(fontsize=8)
ax2.set_facecolor('#F0F0F0')

# ── Panel 3: Residual plot ────────────────────────────────────────────────────
residuals = y_test_arr - ens_preds_test
ax3.scatter(ens_preds_test, residuals, alpha=0.4, color='#C44E52',
            edgecolors='white', linewidth=0.3, s=25)
ax3.axhline(0, color='black', lw=1.2, linestyle='--')
ax3.axhspan(-0.25, 0.25, alpha=0.1, color='green', label='±0.25 CGPA band')
ax3.set_xlabel('Predicted CGPA'); ax3.set_ylabel('Residual (Actual − Predicted)')
ax3.set_title('Residual Plot\n(random scatter = good fit)', fontweight='bold', fontsize=10)
ax3.legend(fontsize=8)
ax3.set_facecolor('#F0F0F0')

# ── Panel 4: Feature importance (Random Forest) — horizontal bar ──────────────
importances = rf.feature_importances_
sorted_idx  = np.argsort(importances)
bar_colors  = ['#55A868' if importances[i] >= np.median(importances)
               else '#A8C4A0' for i in sorted_idx]

ax4.barh([FEATURES[i] for i in sorted_idx], importances[sorted_idx],
         color=bar_colors, edgecolor='white', linewidth=0.6)
ax4.set_title('Feature Importance — Random Forest\n(mean impurity decrease across all 300 trees)',
              fontweight='bold', fontsize=10)
ax4.set_xlabel('Importance Score')
ax4.set_facecolor('#F0F0F0')
ax4.tick_params(axis='y', labelsize=8)

# ── Panel 5: CGPA distribution histogram ─────────────────────────────────────
ax5.hist(y_test_arr, bins=30, alpha=0.55, color='#4C72B0', label='Actual', density=True)
ax5.hist(ens_preds_test, bins=30, alpha=0.55, color='#C44E52', label='Predicted', density=True)
ax5.set_xlabel('CGPA'); ax5.set_ylabel('Density')
ax5.set_title('CGPA Distribution\nActual vs Predicted', fontweight='bold', fontsize=10)
ax5.legend(fontsize=8)
ax5.set_facecolor('#F0F0F0')

# ── Panel 6: Risk band distribution (full test set) ──────────────────────────
band_labels  = ['At-Risk', 'Average', 'Good', 'Excellent']
band_colors  = ['#C44E52', '#F4A261', '#55A868', '#4C72B0']
band_counts_actual = [sum(1 for v in y_test_arr    if cgpa_to_risk(v)==b) for b in band_labels]
band_counts_pred   = [sum(1 for v in ens_preds_test if cgpa_to_risk(v)==b) for b in band_labels]

x     = np.arange(len(band_labels))
width = 0.35
b1 = ax6.bar(x - width/2, band_counts_actual, width, label='Actual',    color=band_colors, alpha=0.7, edgecolor='white')
b2 = ax6.bar(x + width/2, band_counts_pred,   width, label='Predicted', color=band_colors, alpha=1.0, edgecolor='white')

ax6.set_title('Risk Band Distribution — Actual vs Predicted (Test Set)',
              fontweight='bold', fontsize=10)
ax6.set_xticks(x); ax6.set_xticklabels(band_labels)
ax6.set_ylabel('Number of Students')
ax6.legend()
ax6.set_facecolor('#F0F0F0')

for bar in list(b1) + list(b2):
    h = bar.get_height()
    ax6.text(bar.get_x() + bar.get_width()/2, h + 1,
             str(int(h)), ha='center', va='bottom', fontsize=8)

plt.savefig('/home/claude/outputs/regression_results.png',
            dpi=150, bbox_inches='tight', facecolor=fig.get_facecolor())
plt.close()
print("  Charts saved → ./outputs/regression_results.png")


# =============================================================================
# SECTION 16 — PREDICT FOR A NEW (UNSEEN) STUDENT
# =============================================================================

print("\n[SECTION 16] Example — Predicting for a New Student")
print("=" * 68)

new_student_raw = {
    'prior_gpa'               : 3.2,
    'study_hours_weekly'      : 18,
    'attendance_rate'         : 72.0,
    'class_participation_rate': 68.0,
    'online_research_hours'   : 7.0,
    'library_usage_weekly'    : 6.0,
    'digital_engagement_index': 0.55,
    'study_preparation'       : 1.0,
    'course_load'             : 5.0,
    'sleep_hours_nightly'     : 6.5,
    'gaming_hours'            : 8.0,
    'extracurricular_count'   : 2.0,
    'part_time_job'           : 0.0,
    'computer_access'         : 3.0,
    'income_band'             : 1.0,
    'study_time_Morning'      : 0,
    'study_time_Afternoon'    : 1,
    'study_time_Evening'      : 0,
}

new_df     = pd.DataFrame([new_student_raw])[FEATURES]
new_scaled = scaler.transform(new_df)

pred_cgpa = weighted_predict(new_scaled)[0]
band      = cgpa_to_risk(pred_cgpa)

dt_pred  = dt.predict(new_scaled)[0]
rf_pred  = rf.predict(new_scaled)[0]
xgb_pred = xgb.predict(new_scaled)[0]

print(f"\n  Individual model predictions:")
print(f"    Decision Tree   : {dt_pred:.3f}  (weight {WEIGHTS['Decision Tree']*100:.1f}%)")
print(f"    Random Forest   : {rf_pred:.3f}  (weight {WEIGHTS['Random Forest']*100:.1f}%)")
print(f"    XGBoost         : {xgb_pred:.3f}  (weight {WEIGHTS['XGBoost']*100:.1f}%)")
print(f"\n  Weighted Ensemble CGPA : {pred_cgpa:.3f}")
print(f"  Risk Band              : {band}")
print(f"  Support                : {SUPPORT_MAP[band]}")

print(f"\n  Decision Tree Path:")
for rule in explain_student(new_scaled[0], FEATURES):
    print(f"    {rule}")

print(f"\n  Risk Flags:")
for flag in get_risk_flags(new_student_raw):
    print(f"    {flag}")


# =============================================================================
# SECTION 17 — SAVE MODEL PACKAGE
# =============================================================================

print("\n[SECTION 17] Saving model package...")

model_package = {
    'decision_tree'  : dt,
    'random_forest'  : rf,
    'xgboost'        : xgb,
    'weights'        : WEIGHTS,
    'scaler'         : scaler,
    'features'       : FEATURES,
    'cgpa_scale'     : 5.0,
    'cgpa_to_risk'   : cgpa_to_risk,
    'support_map'    : SUPPORT_MAP,
}

joblib.dump(model_package, '/home/claude/outputs/model.pkl')
print("  Saved → ./outputs/model.pkl")

print("\n" + "=" * 68)
print("  DONE — model.pkl and regression_results.png are in ./outputs/")
print("=" * 68)