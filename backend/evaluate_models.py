# =============================================================================
# FILE: evaluate_models.py
# PURPOSE: Load saved model package and dataset, generate 11 diagnostic PNGs
#          for the CGPA ensemble regression model (0–5 scale)
# MODELS:  Decision Tree · Random Forest · XGBoost · Weighted Ensemble
# OUTPUT:  11 separate .png files → ./outputs/results/
#
# COMPATIBILITY NOTES (differences from the original evaluation script):
#   • The pkl uses flat keys ('decision_tree', 'random_forest', 'xgboost')
#     rather than a nested eval_models dict — this script rebuilds those.
#   • The pkl stores a fitted StandardScaler; X_test must be scaled before
#     any model.predict() call, using the same scaler used during training.
#   • Only 18 specific feature columns are used (stored in pkl['features']).
#   • cgpa_to_risk is redefined locally to avoid the __main__ pickle issue.
#   • SHAP uses the model objects directly (no separate 'models' key needed).
# =============================================================================


# =============================================================================
# SECTION 1 — IMPORTS
# =============================================================================

import os
import warnings
import numpy  as np
import pandas as pd
import joblib
import scipy.stats as stats
import shap
import matplotlib
import matplotlib.pyplot as plt

from sklearn.model_selection import train_test_split
from sklearn.metrics         import mean_absolute_error, mean_squared_error, r2_score

matplotlib.use('Agg')
warnings.filterwarnings('ignore')


# =============================================================================
# SECTION 2 — CONFIGURATION
# Edit these paths if your environment differs
# =============================================================================

DATA_PATH    = '/mnt/user-data/uploads/student_performance_merged.csv'
MODEL_PATH   = '/home/claude/outputs/model.pkl'
OUTPUT_DIR   = '/home/claude/outputs/results/'
TARGET       = 'CGPA'
TEST_SIZE    = 0.2      # must match training split
RANDOM_STATE = 42       # must match training seed

os.makedirs(OUTPUT_DIR, exist_ok=True)
print(f"Output folder ready: {OUTPUT_DIR}")


# =============================================================================
# SECTION 3 — LOAD MODEL PACKAGE
# Extracts all components needed to reconstruct predictions identically
# to how they were made during training.
# =============================================================================

print("Loading model package...")
saved = joblib.load(MODEL_PATH)

dt      = saved['decision_tree']    # DecisionTreeRegressor (fitted)
rf      = saved['random_forest']    # RandomForestRegressor (fitted)
xgb     = saved['xgboost']          # XGBRegressor (fitted)
WEIGHTS = saved['weights']          # {'Decision Tree': w1, 'Random Forest': w2, 'XGBoost': w3}
scaler  = saved['scaler']           # StandardScaler fitted on training data
FEATURES= saved['features']         # Ordered list of 18 feature column names

print(f"  Models loaded: Decision Tree · Random Forest · XGBoost")
print(f"  Ensemble weights: DT={WEIGHTS['Decision Tree']:.3f} "
      f"RF={WEIGHTS['Random Forest']:.3f} XGB={WEIGHTS['XGBoost']:.3f}")
print(f"  Features ({len(FEATURES)}): {FEATURES}")


# =============================================================================
# SECTION 4 — REDEFINE HELPERS LOCALLY
# cgpa_to_risk was saved as a reference to __main__ in the training script,
# which breaks deserialization in a different script. Redefine it here.
# =============================================================================

def cgpa_to_risk(cgpa: float) -> str:
    if   cgpa < 2.00: return 'At-Risk'
    elif cgpa < 3.00: return 'Average'
    elif cgpa < 3.75: return 'Good'
    else:             return 'Excellent'

def weighted_predict(X_scaled: np.ndarray) -> np.ndarray:
    """Weighted-average ensemble prediction, clipped to [0, 5]."""
    return np.clip(
        WEIGHTS['Decision Tree'] * dt.predict(X_scaled)  +
        WEIGHTS['Random Forest'] * rf.predict(X_scaled)  +
        WEIGHTS['XGBoost']       * xgb.predict(X_scaled),
        0.0, 5.0
    )


# =============================================================================
# SECTION 5 — LOAD DATASET AND RECREATE EXACT TRAIN/TEST SPLIT
# The split must use the same random_state=42 and test_size=0.2 as training,
# and X must contain only the 18 model features (in the same column order),
# then be passed through the fitted scaler before any prediction call.
# =============================================================================

print("\nLoading dataset and recreating train/test split...")
df = pd.read_csv(DATA_PATH)

X_raw = df[FEATURES]           # 18 columns only, correct order
y     = df[TARGET].astype(float)

X_train_raw, X_test_raw, y_train, y_test = train_test_split(
    X_raw, y, test_size=TEST_SIZE, random_state=RANDOM_STATE
)

# Scale using the scaler that was fitted on training data during model training.
# NEVER refit the scaler here — that would shift the feature distributions
# and produce predictions inconsistent with how the models were trained.
X_test_sc = scaler.transform(X_test_raw)

y_test_arr = np.array(y_test)
print(f"  Total rows: {len(df):,}  |  Test rows: {len(y_test_arr):,}")


# =============================================================================
# SECTION 6 — BUILD eval_models DICT AND GENERATE PREDICTIONS
# Mirrors the structure expected by the original evaluation script.
# All predict calls use X_test_sc (scaled), not raw X_test.
# =============================================================================

eval_models = {
    'Decision Tree'    : lambda x: dt.predict(x),
    'Random Forest'    : lambda x: rf.predict(x),
    'XGBoost'          : lambda x: xgb.predict(x),
    'Weighted Ensemble': lambda x: weighted_predict(x),
}

print("\nGenerating predictions...")
predictions = {}
residuals   = {}

for name, fn in eval_models.items():
    y_pred           = fn(X_test_sc)
    predictions[name]= np.array(y_pred)
    residuals[name]  = y_test_arr - np.array(y_pred)

print("  Predictions complete.")


# =============================================================================
# SECTION 7 — COMPUTE METRICS
# MAE · RMSE · R² · MAPE for all four models
# =============================================================================

print("\nComputing metrics...")

metrics_summary = {}
for name, y_pred in predictions.items():
    mae  = mean_absolute_error(y_test_arr, y_pred)
    rmse = np.sqrt(mean_squared_error(y_test_arr, y_pred))
    r2   = r2_score(y_test_arr, y_pred)
    mape = np.mean(np.abs((y_test_arr - y_pred) / (y_test_arr + 1e-10))) * 100
    metrics_summary[name] = {'MAE': mae, 'RMSE': rmse, 'R²': r2, 'MAPE (%)': mape}
    print(f"  {name:<20} MAE={mae:.4f}  RMSE={rmse:.4f}  R²={r2:.4f}  MAPE={mape:.2f}%")


# =============================================================================
# COLOUR PALETTE — consistent model colours across all 11 diagrams
# =============================================================================

COLOURS = {
    'Decision Tree'    : '#4C72B0',
    'Random Forest'    : '#55A868',
    'XGBoost'          : '#C44E52',
    'Weighted Ensemble': '#DD8452',
}


# =============================================================================
# DIAGRAM 01 — ACTUAL VS PREDICTED  (2×2 grid, one panel per model)
# Points cluster tightly around the diagonal = accurate model.
# Colour-shaded bands mark the four CGPA risk tiers.
# =============================================================================

print("\nDiagram 01: Actual vs Predicted...")

fig, axes = plt.subplots(2, 2, figsize=(14, 10))
fig.suptitle('Actual vs Predicted CGPA — All Models', fontsize=15, fontweight='bold')

for ax, (name, y_pred) in zip(axes.flatten(), predictions.items()):
    m   = metrics_summary[name]
    col = COLOURS[name]

    ax.scatter(y_test_arr, y_pred, alpha=0.45, s=18, color=col)

    lo = min(y_test_arr.min(), y_pred.min()) - 0.1
    hi = max(y_test_arr.max(), y_pred.max()) + 0.1
    ax.plot([lo, hi], [lo, hi], 'k--', lw=1.5, label='Perfect fit')

    # Risk-tier shading (background only)
    for ymin, ymax, bg in [(0,2,'#ffcccc'),(2,3,'#fff3cc'),(3,3.75,'#ccffcc'),(3.75,5,'#cce5ff')]:
        ax.axhspan(ymin, ymax, alpha=0.10, color=bg)

    ax.text(0.05, 0.95,
            f"R²   = {m['R²']:.3f}\nRMSE = {m['RMSE']:.3f}\nMAE  = {m['MAE']:.3f}",
            transform=ax.transAxes, fontsize=9, va='top',
            bbox=dict(boxstyle='round', fc='white', alpha=0.85))

    ax.set_title(name, fontsize=11, fontweight='bold')
    ax.set_xlabel('Actual CGPA'); ax.set_ylabel('Predicted CGPA')
    ax.legend(fontsize=8); ax.grid(True, ls='--', alpha=0.35)

plt.tight_layout()
plt.savefig(os.path.join(OUTPUT_DIR, '01_actual_vs_predicted.png'), dpi=150, bbox_inches='tight')
plt.close()
print("  Saved: 01_actual_vs_predicted.png")


# =============================================================================
# DIAGRAM 02 — RESIDUALS VS PREDICTED  (2×2 grid)
# Random scatter around zero = well-behaved errors.
# Funnel or curve pattern = heteroscedasticity or systematic bias.
# =============================================================================

print("Diagram 02: Residuals vs Predicted...")

fig, axes = plt.subplots(2, 2, figsize=(14, 10))
fig.suptitle('Residuals vs Predicted CGPA — All Models', fontsize=15, fontweight='bold')

for ax, (name, y_pred) in zip(axes.flatten(), predictions.items()):
    res = residuals[name]
    ax.scatter(y_pred, res, alpha=0.45, s=18, color=COLOURS[name])
    ax.axhline(0, color='black', ls='--', lw=1.5)
    ax.axhspan(-0.25, 0.25, alpha=0.08, color='green', label='±0.25 CGPA band')
    ax.text(0.05, 0.95,
            f"Mean = {np.mean(res):.4f}\nStd  = {np.std(res):.4f}",
            transform=ax.transAxes, fontsize=9, va='top',
            bbox=dict(boxstyle='round', fc='white', alpha=0.85))
    ax.set_title(name, fontsize=11, fontweight='bold')
    ax.set_xlabel('Predicted CGPA'); ax.set_ylabel('Residual (Actual − Predicted)')
    ax.legend(fontsize=8); ax.grid(True, ls='--', alpha=0.35)

plt.tight_layout()
plt.savefig(os.path.join(OUTPUT_DIR, '02_residuals_vs_predicted.png'), dpi=150, bbox_inches='tight')
plt.close()
print("  Saved: 02_residuals_vs_predicted.png")


# =============================================================================
# DIAGRAM 03 — RESIDUALS DISTRIBUTION  (histogram + fitted normal curve)
# Zero-centred bell shape = errors are unbiased and approximately normal.
# Heavy tails or skew = model systematically under/over-predicts in a range.
# =============================================================================

print("Diagram 03: Residuals Distribution...")

fig, axes = plt.subplots(2, 2, figsize=(14, 10))
fig.suptitle('Residuals Distribution — All Models', fontsize=15, fontweight='bold')

for ax, (name, _) in zip(axes.flatten(), predictions.items()):
    res  = residuals[name]
    col  = COLOURS[name]
    mu, sigma = np.mean(res), np.std(res)

    ax.hist(res, bins=40, color=col, alpha=0.55, density=True, label='Residuals')

    xr = np.linspace(res.min(), res.max(), 200)
    ax.plot(xr, stats.norm.pdf(xr, mu, sigma), 'k-', lw=2, label='Normal fit')
    ax.axvline(0, color='red', ls='--', lw=1.2, alpha=0.8)

    skew = stats.skew(res); kurt = stats.kurtosis(res)
    ax.text(0.05, 0.95,
            f"μ={mu:.4f}  σ={sigma:.4f}\nSkew={skew:.3f}  Kurt={kurt:.3f}",
            transform=ax.transAxes, fontsize=9, va='top',
            bbox=dict(boxstyle='round', fc='white', alpha=0.85))

    ax.set_title(name, fontsize=11, fontweight='bold')
    ax.set_xlabel('Residual (Actual − Predicted)'); ax.set_ylabel('Density')
    ax.legend(fontsize=8); ax.grid(True, ls='--', alpha=0.35)

plt.tight_layout()
plt.savefig(os.path.join(OUTPUT_DIR, '03_residuals_distribution.png'), dpi=150, bbox_inches='tight')
plt.close()
print("  Saved: 03_residuals_distribution.png")


# =============================================================================
# DIAGRAM 04 — Q-Q PLOT  (quantile–quantile, 2×2 grid)
# Points on the diagonal = residuals follow a normal distribution.
# S-curve deviation = heavy tails; bow = skewness.
# =============================================================================

print("Diagram 04: Q-Q Plot...")

fig, axes = plt.subplots(2, 2, figsize=(14, 10))
fig.suptitle('Q-Q Plot of Residuals — All Models', fontsize=15, fontweight='bold')

for ax, (name, _) in zip(axes.flatten(), predictions.items()):
    res = residuals[name]
    col = COLOURS[name]

    (theor_q, sample_q), (slope, intercept, _) = stats.probplot(res, dist='norm')
    ax.scatter(theor_q, sample_q, alpha=0.45, s=18, color=col)
    lx = np.array([theor_q.min(), theor_q.max()])
    ax.plot(lx, slope * lx + intercept, 'k--', lw=1.5, label='Normal reference')

    ax.set_title(name, fontsize=11, fontweight='bold')
    ax.set_xlabel('Theoretical Quantiles'); ax.set_ylabel('Sample Quantiles')
    ax.legend(fontsize=8); ax.grid(True, ls='--', alpha=0.35)

plt.tight_layout()
plt.savefig(os.path.join(OUTPUT_DIR, '04_qq_plot.png'), dpi=150, bbox_inches='tight')
plt.close()
print("  Saved: 04_qq_plot.png")


# =============================================================================
# DIAGRAM 05 — METRICS COMPARISON BAR CHART  (MAE · RMSE · R² · MAPE)
# Side-by-side grouped bars for quick model ranking.
# Lower MAE/RMSE/MAPE = better; higher R² = better (max 1.0).
# =============================================================================

print("Diagram 05: Metrics Comparison...")

metric_names = ['MAE', 'RMSE', 'R²', 'MAPE (%)']
model_names  = list(metrics_summary.keys())

fig, axes = plt.subplots(2, 2, figsize=(14, 10))
fig.suptitle('Regression Metrics Comparison — All Models', fontsize=15, fontweight='bold')

for ax, metric in zip(axes.flatten(), metric_names):
    values  = [metrics_summary[m][metric] for m in model_names]
    colours = [COLOURS[m] for m in model_names]
    bars    = ax.bar(model_names, values, color=colours, alpha=0.85,
                     edgecolor='black', linewidth=0.5)

    for bar, val in zip(bars, values):
        ax.text(bar.get_x() + bar.get_width()/2,
                bar.get_height() + max(values)*0.01,
                f'{val:.4f}', ha='center', va='bottom', fontsize=9)

    ax.set_title(metric, fontsize=12, fontweight='bold')
    ax.set_ylabel(metric)
    ax.set_xticklabels(model_names, rotation=15, ha='right', fontsize=9)
    ax.grid(True, axis='y', ls='--', alpha=0.35)

plt.tight_layout()
plt.savefig(os.path.join(OUTPUT_DIR, '05_metrics_comparison.png'), dpi=150, bbox_inches='tight')
plt.close()
print("  Saved: 05_metrics_comparison.png")


# =============================================================================
# DIAGRAM 06 — ERROR TOLERANCE CURVE
# For each absolute error threshold T, shows what % of predictions are within T.
# A steep rise staying high = tightly accurate model.
# Reference lines at 80% and 90% coverage for easy comparison.
# =============================================================================

print("Diagram 06: Error Tolerance Curve...")

fig, ax = plt.subplots(figsize=(10, 6))

for name, y_pred in predictions.items():
    abs_err    = np.abs(y_test_arr - y_pred)
    thresholds = np.linspace(0, abs_err.max(), 300)
    pct_within = [(abs_err <= t).mean() * 100 for t in thresholds]
    ax.plot(thresholds, pct_within, label=name, color=COLOURS[name], lw=2)

ax.axhline(80, color='grey', ls=':',  lw=1.2, alpha=0.7, label='80% coverage')
ax.axhline(90, color='grey', ls='--', lw=1.2, alpha=0.7, label='90% coverage')
ax.set_title('Error Tolerance Curve — All Models\n'
             '(% of predictions within each absolute error threshold)',
             fontsize=13, fontweight='bold')
ax.set_xlabel('Absolute Error Tolerance (CGPA units)')
ax.set_ylabel('% of Predictions Within Tolerance')
ax.legend(fontsize=10); ax.grid(True, ls='--', alpha=0.35)

plt.tight_layout()
plt.savefig(os.path.join(OUTPUT_DIR, '06_error_tolerance_curve.png'), dpi=150, bbox_inches='tight')
plt.close()
print("  Saved: 06_error_tolerance_curve.png")


# =============================================================================
# DIAGRAM 07 — CUMULATIVE ERROR DISTRIBUTION
# Ranks all test samples by absolute error, then plots their cumulative %.
# Read as: "X% of students were predicted within Y CGPA points."
# A curve hugging the top-left corner = most predictions are very accurate.
# =============================================================================

print("Diagram 07: Cumulative Error Distribution...")

fig, ax = plt.subplots(figsize=(10, 6))

for name, y_pred in predictions.items():
    abs_err       = np.abs(y_test_arr - y_pred)
    sorted_err    = np.sort(abs_err)
    cumulative_pct= np.arange(1, len(sorted_err)+1) / len(sorted_err) * 100
    ax.plot(sorted_err, cumulative_pct, label=name, color=COLOURS[name], lw=2)

ax.set_title('Cumulative Error Distribution — All Models\n'
             '(What % of students were predicted within each absolute error level)',
             fontsize=13, fontweight='bold')
ax.set_xlabel('Absolute Error (CGPA units)')
ax.set_ylabel('Cumulative % of Test Students')
ax.legend(fontsize=10); ax.grid(True, ls='--', alpha=0.35)

plt.tight_layout()
plt.savefig(os.path.join(OUTPUT_DIR, '07_cumulative_error_distribution.png'), dpi=150, bbox_inches='tight')
plt.close()
print("  Saved: 07_cumulative_error_distribution.png")


# =============================================================================
# DIAGRAM 08 — THRESHOLD TOLERANCE ANALYSIS (% error tolerance)
# Like Diagram 06 but tolerance is expressed as a percentage of the actual CGPA,
# so it's scale-aware. Annotates where each model first hits 80% / 90% coverage.
# =============================================================================

print("Diagram 08: Threshold Tolerance Analysis...")

fig, ax = plt.subplots(figsize=(10, 6))
tol_range = np.linspace(0.01, 0.50, 300)

for name, y_pred in predictions.items():
    pct_errors = np.abs((y_test_arr - y_pred) / (y_test_arr + 1e-10))
    pct_within = [(pct_errors <= t).mean() * 100 for t in tol_range]
    ax.plot(tol_range * 100, pct_within, label=name, color=COLOURS[name], lw=2)

    for target, ls in [(80, ':'), (90, '--')]:
        for i, p in enumerate(pct_within):
            if p >= target:
                ax.annotate(f'{name[:2]} {target}%\n@{tol_range[i]*100:.1f}%',
                            xy=(tol_range[i]*100, p), fontsize=7,
                            color=COLOURS[name], xytext=(4, -10),
                            textcoords='offset points')
                break

ax.axhline(80, color='grey', ls=':',  lw=1, alpha=0.7, label='80% target')
ax.axhline(90, color='grey', ls='--', lw=1, alpha=0.7, label='90% target')
ax.set_title('Threshold Tolerance Analysis — All Models\n'
             '(% of predictions within ±X% of actual CGPA)',
             fontsize=13, fontweight='bold')
ax.set_xlabel('Percentage Error Tolerance (%)')
ax.set_ylabel('% of Predictions Within Tolerance')
ax.legend(fontsize=9); ax.grid(True, ls='--', alpha=0.35)

plt.tight_layout()
plt.savefig(os.path.join(OUTPUT_DIR, '08_threshold_tolerance_analysis.png'), dpi=150, bbox_inches='tight')
plt.close()
print("  Saved: 08_threshold_tolerance_analysis.png")


# =============================================================================
# DIAGRAM 09 — SHAP SUMMARY BEESWARM  (2×2 grid, one panel per model)
# Each dot = one test student.
# X-axis = SHAP value: how much this feature pushed CGPA prediction up or down.
# Colour = feature value (red = high, blue = low).
# Features ranked by mean |SHAP| — most impactful at the top.
#
# Weighted Ensemble SHAP = inverse-MAE weighted average of base model SHAP values
# (approximation — there is no direct SHAP explainer for a manual ensemble).
# =============================================================================

print("Diagram 09: SHAP Summary Beeswarm...")

# Build SHAP values for the three base models using TreeExplainer
# X_test_sc is a numpy array; pass feature names separately for labelling
X_test_df = pd.DataFrame(X_test_sc, columns=FEATURES)

shap_vals = {}
for name, model in [('Decision Tree', dt), ('Random Forest', rf), ('XGBoost', xgb)]:
    explainer         = shap.TreeExplainer(model)
    shap_vals[name]   = explainer.shap_values(X_test_df)

# Weighted Ensemble: weighted average of base SHAP values using the same
# inverse-MAE weights used for prediction
shap_vals['Weighted Ensemble'] = (
    WEIGHTS['Decision Tree'] * shap_vals['Decision Tree']  +
    WEIGHTS['Random Forest'] * shap_vals['Random Forest']  +
    WEIGHTS['XGBoost']       * shap_vals['XGBoost']
)

fig, axes = plt.subplots(2, 2, figsize=(18, 13))
fig.suptitle('SHAP Summary (Beeswarm) — Feature Impact per Model',
             fontsize=15, fontweight='bold')

for ax, (name, sv) in zip(axes.flatten(), shap_vals.items()):
    plt.sca(ax)
    shap.summary_plot(sv, X_test_df, plot_type='dot',
                      show=False, max_display=15)
    ax.set_title(name, fontsize=11, fontweight='bold')

plt.tight_layout()
plt.savefig(os.path.join(OUTPUT_DIR, '09_shap_summary_beeswarm.png'), dpi=150, bbox_inches='tight')
plt.close()
print("  Saved: 09_shap_summary_beeswarm.png")


# =============================================================================
# DIAGRAM 10 — SHAP FEATURE IMPORTANCE BAR  (mean |SHAP value|, 2×2 grid)
# Shows how much each feature contributes on average across all test students.
# Complements the beeswarm (Diagram 09) with a cleaner ranking view.
# =============================================================================

print("Diagram 10: SHAP Feature Importance Bar...")

fig, axes = plt.subplots(2, 2, figsize=(16, 12))
fig.suptitle('SHAP Feature Importance (Mean |SHAP|) — All Models',
             fontsize=15, fontweight='bold')

for ax, (name, sv) in zip(axes.flatten(), shap_vals.items()):
    mean_abs   = np.abs(sv).mean(axis=0)
    top_idx    = np.argsort(mean_abs)[-15:]           # top 15, ascending for barh
    top_names  = [FEATURES[i] for i in top_idx]
    top_vals   = mean_abs[top_idx]

    ax.barh(top_names, top_vals, color=COLOURS[name], alpha=0.85,
            edgecolor='black', linewidth=0.4)
    ax.set_title(name, fontsize=11, fontweight='bold')
    ax.set_xlabel('Mean |SHAP Value|')
    ax.grid(True, axis='x', ls='--', alpha=0.35)

plt.tight_layout()
plt.savefig(os.path.join(OUTPUT_DIR, '10_shap_feature_importance_bar.png'), dpi=150, bbox_inches='tight')
plt.close()
print("  Saved: 10_shap_feature_importance_bar.png")


# =============================================================================
# DIAGRAM 11 — PAIRWISE PREDICTION CORRELATION HEATMAP
# Pearson correlation between the four models' predictions on the test set.
# High correlation (>0.95) = models behave similarly; ensemble adds little.
# Ideal base-model spread: ~0.75–0.90 inter-model correlation.
# =============================================================================

print("Diagram 11: Pairwise Prediction Correlation Heatmap...")

pred_df     = pd.DataFrame(predictions)
corr_matrix = pred_df.corr()
labels      = list(corr_matrix.columns)

fig, ax = plt.subplots(figsize=(8, 6))
im = ax.imshow(corr_matrix.values, cmap='RdYlGn', vmin=0.5, vmax=1.0)
plt.colorbar(im, ax=ax, label='Pearson Correlation')

ax.set_xticks(range(len(labels))); ax.set_yticks(range(len(labels)))
ax.set_xticklabels(labels, rotation=30, ha='right', fontsize=9)
ax.set_yticklabels(labels, fontsize=9)

for i in range(len(labels)):
    for j in range(len(labels)):
        val = corr_matrix.values[i, j]
        ax.text(j, i, f'{val:.3f}', ha='center', va='center',
                fontsize=10, fontweight='bold',
                color='black' if val < 0.92 else 'white')

ax.set_title('Pairwise Prediction Correlation — All Models\n'
             '(How similarly each pair of models behaves on the test set)',
             fontsize=12, fontweight='bold')
plt.tight_layout()
plt.savefig(os.path.join(OUTPUT_DIR, '11_prediction_correlation_heatmap.png'), dpi=150, bbox_inches='tight')
plt.close()
print("  Saved: 11_prediction_correlation_heatmap.png")


# =============================================================================
# DONE — Summary
# =============================================================================

print("\n" + "="*60)
print("ALL 11 DIAGRAMS GENERATED SUCCESSFULLY")
print("="*60)
print(f"Output folder: {OUTPUT_DIR}\n")

files = [
    "01_actual_vs_predicted.png",
    "02_residuals_vs_predicted.png",
    "03_residuals_distribution.png",
    "04_qq_plot.png",
    "05_metrics_comparison.png",
    "06_error_tolerance_curve.png",
    "07_cumulative_error_distribution.png",
    "08_threshold_tolerance_analysis.png",
    "09_shap_summary_beeswarm.png",
    "10_shap_feature_importance_bar.png",
    "11_prediction_correlation_heatmap.png",
]
for f in files:
    print(f"  {f}")

print("\nMetrics Summary:")
print(pd.DataFrame(metrics_summary).T.round(4).to_string())