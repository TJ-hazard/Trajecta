import type { CourseRisk } from "@/lib/types";

export default function ReasonList({ risk }: { risk: CourseRisk }) {
  return (
    <div className="grid sm:grid-cols-2 gap-4">
      <div>
        <p className="stat-label mb-2">Raising risk</p>
        {risk.reasons.length ? (
          <ul className="space-y-2">
            {risk.reasons.map((r) => (
              <li key={r.feature} className="flex gap-2 text-sm">
                <span className="text-risk-high mt-0.5 text-xs">▲</span>
                {r.text}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-text-secondary">Nothing notable.</p>
        )}
      </div>
      <div>
        <p className="stat-label mb-2">Lowering risk</p>
        {risk.strengths.length ? (
          <ul className="space-y-2">
            {risk.strengths.map((r) => (
              <li key={r.feature} className="flex gap-2 text-sm">
                <span className="text-risk-low mt-0.5 text-xs">▼</span>
                {r.text}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-text-secondary">Nothing notable.</p>
        )}
      </div>
    </div>
  );
}
