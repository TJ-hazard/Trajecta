// src/pages/advisor/tabs/DegreeProgress.jsx
// Tab 4 — Degree Progress Tracking
// Props: { studentId: string }

import {useState} from "react";
import {studentDegreeProgress} from "../../../data/advisorMockData";

const STATUS_META = {
  completed: {
    label: "Completed",
    dot: "bg-emerald-500",
    text: "text-emerald-400",
    row: "",
  },
  "in-progress": {
    label: "In Progress",
    dot: "bg-blue-500",
    text: "text-blue-400",
    row: "bg-blue-500/5",
  },
  enrolled: {
    label: "Enrolled",
    dot: "bg-purple-500",
    text: "text-purple-400",
    row: "bg-purple-500/5",
  },
  "not-started": {
    label: "Pending",
    dot: "bg-[#2a3a55]",
    text: "text-[#6b7a99]",
    row: "",
  },
};

export default function DegreeProgress({studentId}) {
  const data = studentDegreeProgress[studentId];
  const [openCats, setOpenCats] = useState(() => new Set([0]));

  if (!data)
    return (
      <p className="text-[#6b7a99] p-6">No degree progress data available.</p>
    );

  const toggle = (i) =>
    setOpenCats((prev) => {
      const n = new Set(prev);
      n.has(i) ? n.delete(i) : n.add(i);
      return n;
    });

  const remaining = data.totalRequired - data.earned - data.inProgress;
  const pctEarned = Math.round((data.earned / data.totalRequired) * 100);
  const pctTotal = Math.round(
    ((data.earned + data.inProgress) / data.totalRequired) * 100,
  );

  return (
    <div className="space-y-5">
      {/* Overview */}
      <div className="bg-[#111827] border border-[#1e2740] rounded-xl p-5">
        <div className="flex items-start justify-between mb-4 flex-wrap gap-3">
          <div>
            <h3 className="text-white font-semibold">{data.programme}</h3>
            <p className="text-[#6b7a99] text-xs mt-0.5">
              Expected graduation: {data.expectedGraduation}
            </p>
          </div>
          <div className="text-right">
            <p className="text-3xl font-black text-white">
              {pctEarned}
              <span className="text-lg text-[#6b7a99]">%</span>
            </p>
            <p className="text-[#6b7a99] text-xs">complete</p>
          </div>
        </div>

        {/* Stacked progress bar */}
        <div className="w-full bg-[#0f1623] rounded-full h-3 overflow-hidden flex">
          <div
            className="h-3 bg-emerald-500 transition-all"
            style={{width: `${pctEarned}%`}}
            title={`Earned: ${data.earned} units`}
          />
          <div
            className="h-3 bg-blue-500/70 transition-all"
            style={{
              width: `${Math.round((data.inProgress / data.totalRequired) * 100)}%`,
            }}
            title={`In progress: ${data.inProgress} units`}
          />
        </div>

        <div className="flex flex-wrap gap-5 mt-3">
          {[
            {
              label: "Earned",
              value: data.earned,
              color: "text-emerald-400",
              dot: "bg-emerald-500",
            },
            {
              label: "In Progress",
              value: data.inProgress,
              color: "text-blue-400",
              dot: "bg-blue-500",
            },
            {
              label: "Remaining",
              value: remaining,
              color: "text-[#6b7a99]",
              dot: "bg-[#2a3a55]",
            },
            {
              label: "Total Required",
              value: data.totalRequired,
              color: "text-white",
              dot: null,
            },
          ].map(({label, value, color, dot}) => (
            <div key={label} className="flex items-center gap-2">
              {dot && <div className={`w-2 h-2 rounded-full ${dot}`} />}
              <span className="text-[#6b7a99] text-xs">{label}:</span>
              <span className={`font-bold text-sm ${color}`}>
                {value} units
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Category accordions */}
      <div className="space-y-3">
        {data.categories.map((cat, ci) => {
          const catPct = Math.round((cat.completed / cat.required) * 100);
          const isOpen = openCats.has(ci);
          const completedCount = cat.courses.filter(
            (c) => c.status === "completed",
          ).length;
          const inProgressCount = cat.courses.filter(
            (c) => c.status === "in-progress" || c.status === "enrolled",
          ).length;

          return (
            <div
              key={ci}
              className="bg-[#111827] border border-[#1e2740] rounded-xl overflow-hidden">
              <button
                onClick={() => toggle(ci)}
                className="w-full flex items-center justify-between px-5 py-4 hover:bg-[#141929] transition-colors">
                <div className="text-left">
                  <p className="text-white font-semibold text-sm">{cat.name}</p>
                  <p className="text-[#6b7a99] text-xs mt-0.5">
                    {completedCount} completed · {inProgressCount} in progress ·{" "}
                    {cat.courses.length} total
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-xs text-[#6b7a99]">
                      {cat.completed}/{cat.required} units
                    </p>
                    <div className="w-24 bg-[#1e2740] rounded-full h-1.5 mt-1">
                      <div
                        className="h-1.5 rounded-full bg-emerald-500"
                        style={{width: `${Math.min(catPct, 100)}%`}}
                      />
                    </div>
                  </div>
                  <span
                    className={`text-sm font-bold ${catPct >= 100 ? "text-emerald-400" : "text-white"}`}>
                    {catPct}%
                  </span>
                  <span
                    className={`text-[#6b7a99] transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}>
                    ▼
                  </span>
                </div>
              </button>

              {isOpen && (
                <div className="border-t border-[#1e2740]">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-[#0f1623] text-[#6b7a99] text-xs uppercase tracking-wider">
                        <th className="px-5 py-2 text-left font-medium">
                          Code
                        </th>
                        <th className="px-5 py-2 text-left font-medium">
                          Course Title
                        </th>
                        <th className="px-5 py-2 text-center font-medium">
                          Units
                        </th>
                        <th className="px-5 py-2 text-center font-medium">
                          Grade
                        </th>
                        <th className="px-5 py-2 text-center font-medium">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1a2035]">
                      {cat.courses.map((c, i) => {
                        const sm =
                          STATUS_META[c.status] ?? STATUS_META["not-started"];
                        return (
                          <tr
                            key={i}
                            className={`hover:bg-[#141929] transition-colors ${sm.row}`}>
                            <td className="px-5 py-2.5 font-mono text-xs text-[#4a90d9]">
                              {c.code}
                            </td>
                            <td className="px-5 py-2.5 text-[#c5cfe8]">
                              {c.title}
                            </td>
                            <td className="px-5 py-2.5 text-center text-[#6b7a99]">
                              {c.units}
                            </td>
                            <td className="px-5 py-2.5 text-center">
                              {c.grade ? (
                                <span
                                  className={`font-bold ${c.grade === "A" ? "text-emerald-400" : c.grade === "B" ? "text-blue-400" : c.grade === "C" ? "text-yellow-400" : c.grade === "D" ? "text-orange-400" : "text-red-400"}`}>
                                  {c.grade}
                                </span>
                              ) : (
                                <span className="text-[#3d4f6b]">—</span>
                              )}
                            </td>
                            <td className="px-5 py-2.5 text-center">
                              <div className="flex items-center justify-center gap-1.5">
                                <div
                                  className={`w-1.5 h-1.5 rounded-full ${sm.dot}`}
                                />
                                <span className={`text-xs ${sm.text}`}>
                                  {sm.label}
                                </span>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
