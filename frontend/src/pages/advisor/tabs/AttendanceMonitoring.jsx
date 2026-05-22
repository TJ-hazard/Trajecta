// src/pages/advisor/tabs/AttendanceMonitoring.jsx
// Tab 2 — Attendance Monitoring
// Props: { studentId: string }

import {studentAttendance} from "../../../data/advisorMockData";

const DANGER = 75;
const WARN = 85;

function statusFor(pct) {
  if (pct < DANGER)
    return {
      label: "At Risk",
      text: "text-red-400",
      bar: "bg-red-500",
      badge: "bg-red-500/15 border-red-500/40 text-red-400",
      ring: "border-red-500/30",
    };
  if (pct < WARN)
    return {
      label: "Warning",
      text: "text-yellow-400",
      bar: "bg-yellow-500",
      badge: "bg-yellow-500/15 border-yellow-500/40 text-yellow-400",
      ring: "border-yellow-500/30",
    };
  return {
    label: "Good",
    text: "text-emerald-400",
    bar: "bg-emerald-500",
    badge: "bg-emerald-500/15 border-emerald-500/40 text-emerald-400",
    ring: "border-emerald-500/20",
  };
}

export default function AttendanceMonitoring({studentId}) {
  const courses = studentAttendance[studentId];
  if (!courses)
    return <p className="text-[#6b7a99] p-6">No attendance data available.</p>;

  const overall = Math.round(
    (courses.reduce((a, c) => a + c.attended, 0) /
      courses.reduce((a, c) => a + c.total, 0)) *
      100,
  );
  const atRisk = courses.filter((c) => c.percentage < DANGER).length;
  const warning = courses.filter(
    (c) => c.percentage >= DANGER && c.percentage < WARN,
  ).length;
  const os = statusFor(overall);

  return (
    <div className="space-y-5">
      {/* Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          {label: "Overall Attendance", value: `${overall}%`, color: os.text},
          {label: "Total Courses", value: courses.length, color: "text-white"},
          {
            label: "At Risk",
            value: atRisk,
            color: atRisk > 0 ? "text-red-400" : "text-emerald-400",
          },
          {
            label: "Warning",
            value: warning,
            color: warning > 0 ? "text-yellow-400" : "text-emerald-400",
          },
        ].map(({label, value, color}) => (
          <div
            key={label}
            className="bg-[#0f1623] border border-[#1e2740] rounded-xl px-4 py-3 text-center">
            <p className="text-[#6b7a99] text-xs mb-1">{label}</p>
            <p className={`text-2xl font-bold ${color}`}>{value}</p>
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 text-xs text-[#6b7a99]">
        <div className="flex items-center gap-1.5">
          <div className="w-6 border-t border-dashed border-red-500/70" />
          <span>Minimum ({DANGER}%)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-6 border-t border-dashed border-yellow-500/60" />
          <span>Warning ({WARN}%)</span>
        </div>
      </div>

      {/* Course cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {courses
          .slice()
          .sort((a, b) => a.percentage - b.percentage)
          .map((c) => {
            const s = statusFor(c.percentage);
            const missing = c.total - c.attended;
            const canMiss = Math.max(
              0,
              Math.floor(c.total * (1 - DANGER / 100)) - missing,
            );
            const needMore = Math.max(
              0,
              Math.ceil((c.total * DANGER) / 100) - c.attended,
            );

            return (
              <div
                key={c.code}
                className={`bg-[#111827] border rounded-xl p-4 ${s.ring}`}>
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-[#4a90d9]">
                        {c.code}
                      </span>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${s.badge}`}>
                        {s.label}
                      </span>
                    </div>
                    <p className="text-white text-sm font-medium mt-0.5">
                      {c.title}
                    </p>
                  </div>
                  <p className={`text-2xl font-black ${s.text}`}>
                    {c.percentage}%
                  </p>
                </div>

                {/* Bar with markers */}
                <div className="relative w-full mb-2">
                  <div className="w-full bg-[#1e2740] rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${s.bar}`}
                      style={{width: `${c.percentage}%`}}
                    />
                  </div>
                  <div
                    className="absolute top-0 h-2 border-l border-dashed border-red-500/60"
                    style={{left: `${DANGER}%`}}
                  />
                  <div
                    className="absolute top-0 h-2 border-l border-dashed border-yellow-500/50"
                    style={{left: `${WARN}%`}}
                  />
                </div>

                <div className="flex justify-between text-xs text-[#6b7a99]">
                  <span>
                    Attended:{" "}
                    <span className="text-white">
                      {c.attended}/{c.total}
                    </span>
                  </span>
                  {c.percentage >= DANGER ? (
                    <span>
                      Can still miss:{" "}
                      <span className="text-emerald-400 font-medium">
                        {canMiss}
                      </span>
                    </span>
                  ) : (
                    <span className="text-red-400">
                      Needs {needMore} more to recover
                    </span>
                  )}
                </div>
              </div>
            );
          })}
      </div>

      {/* Advisor advisory */}
      {atRisk > 0 && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 flex gap-3 text-sm text-red-300">
          <span className="text-lg">⚠</span>
          <p>
            <strong>
              {atRisk} course{atRisk > 1 ? "s" : ""}
            </strong>{" "}
            below the {DANGER}% minimum threshold. Consider issuing a formal
            attendance warning or scheduling an intervention meeting.
          </p>
        </div>
      )}
    </div>
  );
}
