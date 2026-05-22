// src/pages/advisor/tabs/CoursePerformance.jsx
// Tab 1 — Course Performance Monitoring
// Props: { studentId: string }

import {studentCoursePerformance} from "../../../data/advisorMockData";

function riskColor(risk) {
  if (risk >= 60)
    return {
      text: "text-red-400",
      bar: "bg-red-500",
      badge: "bg-red-500/15 border-red-500/40 text-red-400",
    };
  if (risk >= 35)
    return {
      text: "text-yellow-400",
      bar: "bg-yellow-500",
      badge: "bg-yellow-500/15 border-yellow-500/40 text-yellow-400",
    };
  return {
    text: "text-emerald-400",
    bar: "bg-emerald-500",
    badge: "bg-emerald-500/15 border-emerald-500/40 text-emerald-400",
  };
}

function gradeColor(g) {
  const m = {
    A: "text-emerald-400",
    B: "text-blue-400",
    C: "text-yellow-400",
    D: "text-orange-400",
    F: "text-red-400",
  };
  return m[g] ?? "text-white";
}

export default function CoursePerformance({studentId}) {
  const data = studentCoursePerformance[studentId];
  if (!data)
    return <p className="text-[#6b7a99] p-6">No performance data available.</p>;

  const avgRisk = Math.round(
    data.courses.reduce((a, c) => a + c.failRisk, 0) / data.courses.length,
  );
  const highRisk = data.courses.filter((c) => c.failRisk >= 60).length;

  return (
    <div className="space-y-6">
      {/* Summary row */}
      <div className="grid grid-cols-3 gap-3">
        {[
          {
            label: "Avg Failure Risk",
            value: `${avgRisk}%`,
            color: riskColor(avgRisk).text,
          },
          {
            label: "High-Risk Courses",
            value: highRisk,
            color: highRisk > 0 ? "text-red-400" : "text-emerald-400",
          },
          {
            label: "Courses This Semester",
            value: data.courses.length,
            color: "text-white",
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Course failure risk table */}
        <div className="lg:col-span-2 bg-[#111827] border border-[#1e2740] rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#1e2740]">
            <h3 className="text-white font-semibold text-sm">
              Course Failure Risk
            </h3>
            <p className="text-[#6b7a99] text-xs mt-0.5">
              ML-predicted probability · {data.currentSemester}
            </p>
          </div>
          <div className="divide-y divide-[#1a2035]">
            {data.courses
              .slice()
              .sort((a, b) => b.failRisk - a.failRisk)
              .map((c) => {
                const rc = riskColor(c.failRisk);
                return (
                  <div
                    key={c.code}
                    className="px-5 py-3 hover:bg-[#141929] transition-colors">
                    <div className="flex items-center justify-between mb-1.5">
                      <div>
                        <span className="text-white text-sm font-medium">
                          {c.title}
                        </span>
                        <span className="ml-2 text-[#4a90d9] text-xs font-mono">
                          {c.code}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span
                          className={`text-xs font-bold px-2 py-0.5 rounded-full border ${rc.badge}`}>
                          {c.failRisk >= 60
                            ? "HIGH"
                            : c.failRisk >= 35
                              ? "MED"
                              : "LOW"}
                        </span>
                        <span className={`text-sm font-bold ${rc.text}`}>
                          {c.failRisk}%
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex-1 bg-[#1e2740] rounded-full h-1.5">
                        <div
                          className={`h-1.5 rounded-full ${rc.bar}`}
                          style={{width: `${c.failRisk}%`}}
                        />
                      </div>
                      <div className="flex items-center gap-3 text-xs text-[#6b7a99] shrink-0">
                        <span>
                          Score: <span className="text-white">{c.score}%</span>
                        </span>
                        <span>
                          Grade:{" "}
                          <span className={`font-bold ${gradeColor(c.grade)}`}>
                            {c.grade}
                          </span>
                        </span>
                        <span>{c.units} units</span>
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>

        {/* SHAP Prediction Explanation */}
        <div className="bg-[#111827] border border-[#1e2740] rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#1e2740]">
            <h3 className="text-white font-semibold text-sm">
              Prediction Explanation
            </h3>
            <p className="text-[#6b7a99] text-xs mt-0.5">
              SHAP feature impact on predicted CGPA
            </p>
          </div>
          <div className="p-5 space-y-3">
            {data.shapFactors.map((f, i) => (
              <div key={i}>
                <div className="flex justify-between items-center mb-1">
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-2 h-2 rounded-full ${f.positive ? "bg-emerald-500" : "bg-red-500"}`}
                    />
                    <span className="text-[#c5cfe8] text-xs">{f.label}</span>
                  </div>
                  <span
                    className={`text-xs font-bold font-mono ${f.positive ? "text-emerald-400" : "text-red-400"}`}>
                    {f.impact > 0 ? "+" : ""}
                    {f.impact.toFixed(2)}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {f.positive ? (
                    <>
                      <div className="w-1/2" />
                      <div className="w-1/2 bg-[#1e2740] rounded-full h-1">
                        <div
                          className="h-1 rounded-full bg-emerald-500"
                          style={{width: `${Math.abs(f.impact) * 200}%`}}
                        />
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="w-1/2 flex justify-end">
                        <div className="bg-[#1e2740] rounded-full h-1 w-full">
                          <div
                            className="h-1 rounded-full bg-red-500 ml-auto"
                            style={{width: `${Math.abs(f.impact) * 200}%`}}
                          />
                        </div>
                      </div>
                      <div className="w-1/2" />
                    </>
                  )}
                </div>
              </div>
            ))}
            <p className="text-[#3d4f6b] text-[10px] font-mono mt-4 pt-3 border-t border-[#1e2740]">
              Impact values represent SHAP contributions to predicted CGPA delta
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
