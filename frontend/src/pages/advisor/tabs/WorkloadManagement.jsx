// src/pages/advisor/tabs/WorkloadManagement.jsx
// Tab 5 — Advisor Workload Management (student course load)
// Props: { studentId: string }

import {useState} from "react";
import {studentWorkload} from "../../../data/advisorMockData";

export default function WorkloadManagement({studentId}) {
  const seed = studentWorkload[studentId];
  const [electives, setElectives] = useState(seed?.electives ?? []);
  const [saved, setSaved] = useState(false);

  if (!seed)
    return <p className="text-[#6b7a99] p-6">No workload data available.</p>;

  const compulsoryUnits = seed.compulsory.reduce((a, c) => a + c.units, 0);
  const enrolledElectives = electives.filter((e) => e.enrolled);
  const electiveUnits = enrolledElectives.reduce((a, c) => a + c.units, 0);
  const totalUnits = compulsoryUnits + electiveUnits;
  const remaining = seed.maxUnitsPerSemester - totalUnits;
  const isOverloaded = totalUnits > seed.maxUnitsPerSemester;

  const toggleElective = (code) => {
    setElectives((prev) =>
      prev.map((e) => (e.code === code ? {...e, enrolled: !e.enrolled} : e)),
    );
    setSaved(false);
  };

  const handleSave = () => setSaved(true);

  return (
    <div className="space-y-5">
      {/* Load summary */}
      <div
        className={`rounded-xl border p-5 ${isOverloaded ? "bg-red-500/10 border-red-500/40" : "bg-[#111827] border-[#1e2740]"}`}>
        <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
          <div>
            <h3 className="text-white font-semibold">Semester Course Load</h3>
            <p className="text-[#6b7a99] text-xs mt-0.5">
              {seed.currentSemester}
            </p>
          </div>
          <div
            className={`text-right ${isOverloaded ? "text-red-400" : totalUnits >= seed.maxUnitsPerSemester * 0.85 ? "text-yellow-400" : "text-emerald-400"}`}>
            <p className="text-3xl font-black">
              {totalUnits}
              <span className="text-base text-[#6b7a99] font-normal">
                /{seed.maxUnitsPerSemester}
              </span>
            </p>
            <p className="text-xs">
              {isOverloaded ? "Overloaded!" : `${remaining} units remaining`}
            </p>
          </div>
        </div>

        {/* Load bar */}
        <div className="w-full bg-[#0f1623] rounded-full h-3 overflow-hidden flex">
          <div
            className={`h-3 transition-all ${isOverloaded ? "bg-red-500" : "bg-emerald-500"}`}
            style={{
              width: `${Math.min((compulsoryUnits / seed.maxUnitsPerSemester) * 100, 100)}%`,
            }}
            title={`Compulsory: ${compulsoryUnits} units`}
          />
          <div
            className={`h-3 transition-all ${isOverloaded ? "bg-red-400" : "bg-blue-500"}`}
            style={{
              width: `${Math.min((electiveUnits / seed.maxUnitsPerSemester) * 100, 100 - (compulsoryUnits / seed.maxUnitsPerSemester) * 100)}%`,
            }}
            title={`Electives: ${electiveUnits} units`}
          />
        </div>

        <div className="flex flex-wrap gap-5 mt-3">
          {[
            {
              label: "Compulsory",
              value: `${compulsoryUnits} units`,
              dot: "bg-emerald-500",
            },
            {
              label: "Electives",
              value: `${electiveUnits} units`,
              dot: "bg-blue-500",
            },
            {
              label: "Max Allowed",
              value: `${seed.maxUnitsPerSemester} units`,
              dot: null,
            },
          ].map(({label, value, dot}) => (
            <div key={label} className="flex items-center gap-2">
              {dot && <div className={`w-2 h-2 rounded-full ${dot}`} />}
              <span className="text-[#6b7a99] text-xs">{label}:</span>
              <span className="text-white font-semibold text-sm">{value}</span>
            </div>
          ))}
        </div>

        {isOverloaded && (
          <div className="mt-3 flex items-center gap-2 text-red-400 text-xs">
            <span>⚠</span>
            <span>
              Student is registered for more units than allowed. Consider
              dropping an elective.
            </span>
          </div>
        )}
      </div>

      {/* Compulsory courses */}
      <div className="bg-[#111827] border border-[#1e2740] rounded-xl overflow-hidden">
        <div className="px-5 py-3 border-b border-[#1e2740] flex items-center justify-between">
          <div>
            <h3 className="text-white font-semibold text-sm">
              Compulsory Courses
            </h3>
            <p className="text-[#6b7a99] text-xs mt-0.5">
              These cannot be dropped
            </p>
          </div>
          <span className="text-xs text-[#6b7a99]">
            {seed.compulsory.length} courses · {compulsoryUnits} units
          </span>
        </div>
        <div className="divide-y divide-[#1a2035]">
          {seed.compulsory.map((c) => (
            <div
              key={c.code}
              className="flex items-center justify-between px-5 py-3">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                <div>
                  <span className="font-mono text-xs text-[#4a90d9] mr-2">
                    {c.code}
                  </span>
                  <span className="text-white text-sm">{c.title}</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-[#6b7a99] text-xs">{c.units} units</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
                  Enrolled
                </span>
                <div className="w-5 h-5 rounded flex items-center justify-center bg-[#0f1623] border border-[#2a3a55]">
                  <svg
                    className="w-3 h-3 text-emerald-400"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2.5}
                    viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Elective courses */}
      <div className="bg-[#111827] border border-[#1e2740] rounded-xl overflow-hidden">
        <div className="px-5 py-3 border-b border-[#1e2740] flex items-center justify-between">
          <div>
            <h3 className="text-white font-semibold text-sm">
              Elective Courses
            </h3>
            <p className="text-[#6b7a99] text-xs mt-0.5">
              Toggle to enroll or drop
            </p>
          </div>
          <span className="text-xs text-[#6b7a99]">
            {enrolledElectives.length} enrolled · {electiveUnits} units
          </span>
        </div>
        <div className="divide-y divide-[#1a2035]">
          {electives.map((c) => {
            const wouldExceed =
              !c.enrolled && totalUnits + c.units > seed.maxUnitsPerSemester;
            return (
              <div
                key={c.code}
                className={`flex items-center justify-between px-5 py-3 transition-colors ${c.enrolled ? "bg-blue-500/5 hover:bg-blue-500/10" : "hover:bg-[#141929]"}`}>
                <div className="flex items-center gap-3">
                  <div
                    className={`w-2 h-2 rounded-full ${c.enrolled ? "bg-blue-500" : "bg-[#2a3a55]"} shrink-0`}
                  />
                  <div>
                    <span className="font-mono text-xs text-[#4a90d9] mr-2">
                      {c.code}
                    </span>
                    <span
                      className={`text-sm ${c.enrolled ? "text-white" : "text-[#8a9bb8]"}`}>
                      {c.title}
                    </span>
                    <span className="ml-2 text-[#3d4f6b] text-xs">
                      ({c.semester})
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[#6b7a99] text-xs">
                    {c.units} units
                  </span>
                  {wouldExceed && !c.enrolled && (
                    <span className="text-xs text-red-400">
                      Would exceed limit
                    </span>
                  )}
                  <button
                    onClick={() => toggleElective(c.code)}
                    disabled={wouldExceed}
                    title={
                      wouldExceed
                        ? "Would exceed max unit limit"
                        : c.enrolled
                          ? "Drop this elective"
                          : "Enroll in this elective"
                    }
                    className={`relative w-10 h-5 rounded-full transition-colors ${
                      c.enrolled
                        ? "bg-blue-600"
                        : wouldExceed
                          ? "bg-[#1e2740] opacity-50 cursor-not-allowed"
                          : "bg-[#1e2740] hover:bg-[#2a3a55]"
                    }`}>
                    <span
                      className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform ${c.enrolled ? "translate-x-5" : ""}`}
                    />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Save button */}
      <div className="flex justify-end gap-3">
        {saved && (
          <p className="text-emerald-400 text-sm flex items-center gap-1.5">
            ✓ Workload saved successfully
          </p>
        )}
        <button
          onClick={handleSave}
          className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-lg transition-colors">
          Save Workload Changes
        </button>
      </div>
    </div>
  );
}
