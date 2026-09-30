import { pct } from "@/lib/format";
import type { ModelInfo } from "@/lib/types";

const GRADES = [
  ["A · 70–100", "5 points"],
  ["B · 60–69", "4 points"],
  ["C · 50–59", "3 points"],
  ["D · 45–49 · E · 40–44", "2 · 1 points"],
  ["F · 0–39", "0 points"],
];

// Two side-by-side "tier" cards: machine-learning risk vs. transparent grade projection.
export default function ModelSection({ model }: { model: ModelInfo | null }) {
  const o = model?.metrics.overall;
  const base = model?.metrics.baseline;
  const bySnap = model ? Object.values(model.metrics.by_snapshot_day) : [];

  return (
    <section id="model" className="scroll-mt-16 py-16 md:py-24">
      <div className="max-w-[1160px] mx-auto px-6">
        <p className="eyebrow">The model</p>
        <h2 className="section-title mt-3">
          Honest about <em className="accent-italic">what it knows.</em>
        </h2>
        <p className="text-ink-2 mt-3.5 max-w-[560px]">
          Two parts, each doing only what it can back up: machine learning for risk, simple arithmetic for grades.
        </p>

        <div className="grid md:grid-cols-2 gap-[22px] mt-11 items-stretch">
          {/* Risk prediction */}
          <div className="card p-[34px]">
            <p className="font-serif font-extrabold text-[30px]">Risk prediction</p>
            <p className="text-ink-2 text-sm mt-1">Machine learning · XGBoost trained on OULAD</p>
            {o && base ? (
              <>
                <div className="flex items-baseline gap-2.5 mt-[22px]">
                  <b className="font-serif font-extrabold text-[54px] leading-none">{o.auc.toFixed(2)}</b>
                  <span className="text-sm text-ink-2">
                    AUC on students it never saw
                    <br />
                    (simple baseline: {base.auc.toFixed(2)})
                  </span>
                </div>
                <p className="mt-4 px-3.5 py-3 rounded-[10px] bg-green-soft text-green-dark text-[13px]">
                  When it says 30% risk, about 30% of those students really did fail or withdraw.
                </p>
                <div className="grid grid-cols-2 gap-3 mt-[22px]">
                  <div className="border border-line rounded-[10px] p-3 text-center">
                    <b className="block font-serif text-[26px]">{pct(o.recall_medium_or_high)}</b>
                    <span className="text-[11.5px] text-ink-2">of at-risk students caught</span>
                  </div>
                  <div className="border border-line rounded-[10px] p-3 text-center">
                    <b className="block font-serif text-[26px]">{pct(o.precision_high)}</b>
                    <span className="text-[11.5px] text-ink-2">of “High” flags are right</span>
                  </div>
                </div>
              </>
            ) : (
              <p className="text-ink-2 text-sm mt-6">Live model statistics will appear here once the demo server is back.</p>
            )}
            <ul className="mt-[22px] grid gap-2.5 text-sm">
              <li className="flex gap-2.5"><span className="text-green font-extrabold">✓</span>Top signals: coursework submitted, coursework scores, days since last online activity</li>
              {bySnap.length > 1 && (
                <li className="flex gap-2.5">
                  <span className="text-green font-extrabold">✓</span>Sharper as the semester goes on (AUC {bySnap[0].auc.toFixed(2)} →{" "}
                  {bySnap[bySnap.length - 1].auc.toFixed(2)})
                </li>
              )}
              <li className="flex gap-2.5"><span className="text-green font-extrabold">✓</span>Every prediction explained with SHAP values</li>
            </ul>
          </div>

          {/* Grade projection */}
          <div className="card !bg-navy !border-navy p-[34px] text-[#E8EDF4]">
            <p className="font-serif font-extrabold text-[30px] text-white">Grade projection</p>
            <p className="text-navy-text text-sm mt-1">Transparent arithmetic · Nigerian 5.0 scale</p>
            <div className="flex items-baseline gap-2.5 mt-[22px]">
              <b className="font-serif font-extrabold text-[54px] leading-none text-white">CA + exam</b>
            </div>
            <p className="text-sm text-navy-text mt-2">projected from the student&apos;s own marks so far</p>
            <p className="mt-4 px-3.5 py-3 rounded-[10px] bg-navy-2 text-[#CFE8D8] text-[13px]">
              Current CA rate applied to the marks still to come, shown as a range of ±10 points.
            </p>
            <table className="w-full text-[13px] mt-[18px]">
              <tbody>
                {GRADES.map(([g, p]) => (
                  <tr key={g} className="border-t border-navy-line">
                    <td className="py-1.5">{g}</td>
                    <td className="py-1.5 text-right text-navy-text">{p}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <p className="mt-[18px] text-[13px] text-ink-3 text-center">
          Trained on a UK distance-learning university; attendance drives alerts, not the model; demo students are synthetic.
        </p>
      </div>
    </section>
  );
}
