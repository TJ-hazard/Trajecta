import { Calculator, Brain } from "lucide-react";

import CalibrationChart from "@/components/charts/CalibrationChart";
import { FEATURE_LABELS, pct } from "@/lib/format";
import type { ModelInfo } from "@/lib/types";

// OULAD courses run ~260 days; snapshot days are shown as % of the course elapsed
const OULAD_COURSE_DAYS = 260;

export default function ModelSection({ model }: { model: ModelInfo | null }) {
  return (
    <section id="model" className="scroll-mt-20 border-y border-bg-border bg-bg-secondary/60">
      <div className="max-w-6xl mx-auto px-4 py-24">
        <p className="section-eyebrow mb-4">The model</p>
        <h2 className="section-title">Transparent about what it knows, and what it doesn&apos;t.</h2>

        <div className="grid md:grid-cols-2 gap-4 mt-10">
          <div className="card p-6 flex gap-4">
            <Brain className="text-accent-blue shrink-0" size={22} />
            <div>
              <p className="font-display font-semibold">Risk is machine learning</p>
              <p className="text-text-secondary text-sm mt-1.5 leading-relaxed">
                An XGBoost model trained on 32,593 real course enrolments from the Open University Learning Analytics
                Dataset predicts the chance a student fails or withdraws, and explains each prediction.
              </p>
            </div>
          </div>
          <div className="card p-6 flex gap-4">
            <Calculator className="text-accent-cyan shrink-0" size={22} />
            <div>
              <p className="font-display font-semibold">Grades are a transparent projection</p>
              <p className="text-text-secondary text-sm mt-1.5 leading-relaxed">
                Projected grades, GPA and CGPA are simple arithmetic from a student&apos;s own marks, so anyone can
                check them. The demo students are synthetic.
              </p>
            </div>
          </div>
        </div>

        {model ? <Stats model={model} /> : (
          <p className="text-text-secondary text-sm mt-10">
            Live model statistics are temporarily unavailable. They&apos;ll appear here once the demo server is back.
          </p>
        )}
      </div>
    </section>
  );
}

function Stats({ model }: { model: ModelInfo }) {
  const o = model.metrics.overall;
  const base = model.metrics.baseline;
  const importance = Object.entries(model.feature_importance)
    .filter(([f]) => f !== "progress")
    .slice(0, 6);
  const maxImp = importance[0]?.[1] ?? 1;
  const bySnapshot = Object.entries(model.metrics.by_snapshot_day).map(([day, m]) => ({
    progress: Math.round((Number(day) / OULAD_COURSE_DAYS) * 100),
    auc: m.auc,
  }));

  const headline = [
    { value: o.auc.toFixed(2), label: "AUC", note: `vs. ${base.auc.toFixed(2)} for a simple baseline (1.0 = perfect)` },
    { value: pct(o.recall_medium_or_high), label: "At-risk students caught", note: "flagged Medium or High" },
    { value: pct(o.precision_high), label: "High flags that are right", note: "of students flagged High were at risk" },
  ];

  return (
    <>
      <div className="grid sm:grid-cols-3 gap-4 mt-6">
        {headline.map((h) => (
          <div key={h.label} className="card p-6">
            <p className="stat-value text-4xl">{h.value}</p>
            <p className="font-display font-semibold mt-2">{h.label}</p>
            <p className="text-text-secondary text-xs mt-1">{h.note}</p>
          </div>
        ))}
      </div>
      <p className="text-text-muted text-xs mt-3">
        Measured on {o.n.toLocaleString()} held-out predictions for students the model never saw during training.
      </p>

      <div className="grid lg:grid-cols-2 gap-6 mt-10">
        <div className="card p-6">
          <p className="font-display font-semibold">Its percentages mean what they say</p>
          <p className="text-text-secondary text-sm mt-1">
            Of students given about 30% risk, about 30% really failed or withdrew. Dots on the dashed line = well
            calibrated.
          </p>
          <div className="mt-4">
            <CalibrationChart bins={model.metrics.calibration} />
          </div>
        </div>

        <div className="card p-6 flex flex-col">
          <p className="font-display font-semibold">What drives its predictions</p>
          <p className="text-text-secondary text-sm mt-1">Average influence on predictions (SHAP values).</p>
          <ul className="mt-5 space-y-3">
            {importance.map(([f, v]) => (
              <li key={f}>
                <div className="flex justify-between text-sm">
                  <span>{FEATURE_LABELS[f] ?? f}</span>
                </div>
                <div className="h-2 mt-1.5 rounded-full bg-bg-elevated overflow-hidden">
                  <div className="h-full rounded-full bg-accent-blue" style={{ width: `${(v / maxImp) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-auto pt-6">
            <p className="text-sm font-display font-semibold">Sharper as the semester goes on</p>
            <div className="flex gap-2 mt-3">
              {bySnapshot.map((s) => (
                <div key={s.progress} className="flex-1 text-center">
                  <p className="font-mono text-sm">{s.auc.toFixed(2)}</p>
                  <p className="text-text-muted text-[11px] mt-0.5">{s.progress}% in</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
