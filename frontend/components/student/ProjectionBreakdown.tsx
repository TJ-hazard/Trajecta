import type { CourseProjection } from "@/lib/types";

// Visual of the projected final score (0-100) with the low–high range and grade bands.
const BANDS = [
  { from: 0, to: 40, grade: "F" },
  { from: 40, to: 45, grade: "E" },
  { from: 45, to: 50, grade: "D" },
  { from: 50, to: 60, grade: "C" },
  { from: 60, to: 70, grade: "B" },
  { from: 70, to: 100, grade: "A" },
];

export default function ProjectionBreakdown({ projection: p }: { projection: CourseProjection }) {
  const toCome = 100 - p.ca_assessed_max;
  return (
    <div>
      <div className="flex flex-wrap items-baseline gap-x-6 gap-y-1">
        <p>
          <span className="stat-value text-3xl">{p.grade.expected}</span>
          <span className="text-text-secondary text-sm ml-2">
            projected {p.score.expected.toFixed(0)}/100 (range {p.score.low.toFixed(0)}–{p.score.high.toFixed(0)},{" "}
            {p.grade.low}–{p.grade.high})
          </span>
        </p>
      </div>

      <div className="relative mt-5 mb-7">
        <div className="flex h-3 rounded-full overflow-hidden">
          {BANDS.map((b) => (
            <div
              key={b.grade}
              className="h-full border-r border-bg-primary last:border-0 bg-bg-elevated"
              style={{ width: `${b.to - b.from}%` }}
            />
          ))}
        </div>
        <div
          className="absolute top-0 h-3 rounded-full bg-accent-blue/40"
          style={{ left: `${p.score.low}%`, width: `${Math.max(1, p.score.high - p.score.low)}%` }}
        />
        <div
          className="absolute -top-1 h-5 w-1 rounded-full bg-accent-blue"
          style={{ left: `calc(${p.score.expected}% - 2px)` }}
        />
        <div className="flex text-[10px] text-text-muted font-mono mt-1.5">
          {BANDS.map((b) => (
            <span key={b.grade} className="text-center" style={{ width: `${b.to - b.from}%` }}>
              {b.grade}
            </span>
          ))}
        </div>
      </div>

      <p className="text-sm text-text-secondary leading-relaxed">
        Earned <span className="text-text-primary font-mono">{p.ca_earned}</span> of the{" "}
        <span className="font-mono">{p.ca_assessed_max}</span> CA marks assessed so far ({p.current_rate_pct}%). The
        remaining <span className="font-mono">{toCome}</span> marks (CA still to come plus the 70-mark exam) are
        projected at that same rate, with a range of ±10 points.
      </p>
    </div>
  );
}
