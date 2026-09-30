import type { Assessment } from "@/lib/types";

const STATUS = {
  submitted: "text-risk-low",
  late: "text-risk-medium",
  missed: "text-risk-high",
  upcoming: "text-ink-3",
} as const;

export default function AssessmentTable({ assessments }: { assessments: Assessment[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-ink-2 text-left">
            <th className="tabular-nums text-xs uppercase tracking-wider py-2 pr-4">Assessment</th>
            <th className="tabular-nums text-xs uppercase tracking-wider py-2 pr-4">Due</th>
            <th className="tabular-nums text-xs uppercase tracking-wider py-2 pr-4">Score</th>
            <th className="tabular-nums text-xs uppercase tracking-wider py-2">Status</th>
          </tr>
        </thead>
        <tbody>
          {assessments.map((a) => (
            <tr key={a.id} className="border-t border-line">
              <td className="py-2.5 pr-4">{a.name}</td>
              <td className="py-2.5 pr-4 text-ink-2 tabular-nums">Week {a.due_week}</td>
              <td className="py-2.5 pr-4 tabular-nums">
                {a.score != null ? `${a.score}/${a.max}` : <span className="text-ink-3">—/{a.max}</span>}
              </td>
              <td className={`py-2.5 capitalize ${STATUS[a.status]}`}>
                {a.status}
                {a.status === "late" && a.submitted_week && (
                  <span className="text-ink-3"> (week {a.submitted_week})</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
