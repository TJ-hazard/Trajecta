// src/pages/student/AcademicHistory.jsx
// Route: /student/history
// Depends on: mockData.js → academicHistory, studentProfile

import {useState} from "react";
import {academicHistory, studentProfile} from "../../data/mockData";

// ── helpers ──────────────────────────────────────────────────
function calcSemesterStats(courses) {
  const totalUnits = courses.reduce((s, c) => s + c.units, 0);
  const totalPoints = courses.reduce((s, c) => s + c.units * c.points, 0);
  const gpa = totalUnits ? totalPoints / totalUnits : 0;
  return {totalUnits, totalPoints, gpa};
}

function calcCGPA(history) {
  const all = history.flatMap((s) => s.courses);
  const totalUnits = all.reduce((s, c) => s + c.units, 0);
  const totalPoints = all.reduce((s, c) => s + c.units * c.points, 0);
  return totalUnits ? totalPoints / totalUnits : 0;
}

function gradeColor(grade) {
  const map = {
    A: "text-emerald-400",
    B: "text-blue-400",
    C: "text-yellow-400",
    D: "text-orange-400",
    E: "text-red-400",
    F: "text-red-600",
  };
  return map[grade] ?? "text-white";
}

function gradeBarColor(grade) {
  const map = {
    A: "bg-emerald-500",
    B: "bg-blue-500",
    C: "bg-yellow-500",
    D: "bg-orange-500",
    E: "bg-red-500",
    F: "bg-red-700",
  };
  return map[grade] ?? "bg-gray-500";
}

function classify(cgpa) {
  if (cgpa >= 4.5)
    return {
      label: "First Class",
      color: "text-emerald-400",
      bg: "bg-emerald-500/10 border-emerald-500/30",
    };
  if (cgpa >= 3.5)
    return {
      label: "Second Class Upper",
      color: "text-blue-400",
      bg: "bg-blue-500/10 border-blue-500/30",
    };
  if (cgpa >= 2.4)
    return {
      label: "Second Class Lower",
      color: "text-yellow-400",
      bg: "bg-yellow-500/10 border-yellow-500/30",
    };
  if (cgpa >= 1.5)
    return {
      label: "Third Class",
      color: "text-orange-400",
      bg: "bg-orange-500/10 border-orange-500/30",
    };
  return {
    label: "Pass",
    color: "text-red-400",
    bg: "bg-red-500/10 border-red-500/30",
  };
}

// ── sub-components ───────────────────────────────────────────
function StatBadge({label, value, sub}) {
  return (
    <div className="bg-[#0f1623] border border-[#1e2740] rounded-lg px-4 py-3 text-center">
      <p className="text-[#6b7a99] text-xs mb-1">{label}</p>
      <p className="text-white text-xl font-bold">{value}</p>
      {sub && <p className="text-[#6b7a99] text-[10px] mt-0.5">{sub}</p>}
    </div>
  );
}

function SemesterTable({semester, isOpen, onToggle}) {
  const {totalUnits, totalPoints, gpa} = calcSemesterStats(semester.courses);
  const cls = classify(gpa);

  return (
    <div className="bg-[#111827] border border-[#1e2740] rounded-xl overflow-hidden">
      {/* Accordion header */}
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between px-5 py-4 hover:bg-[#141929] transition-colors text-left">
        <div className="flex items-center gap-3">
          <div
            className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold border ${cls.bg} ${cls.color}`}>
            {semester.level}
          </div>
          <div>
            <p className="text-white font-semibold text-sm">{semester.label}</p>
            <p className="text-[#6b7a99] text-xs">{semester.session}</p>
          </div>
        </div>
        <div className="flex items-center gap-6">
          <div className="text-right hidden sm:block">
            <p className="text-[#6b7a99] text-xs">Units</p>
            <p className="text-white text-sm font-semibold">{totalUnits}</p>
          </div>
          <div className="text-right hidden sm:block">
            <p className="text-[#6b7a99] text-xs">Total GP</p>
            <p className="text-white text-sm font-semibold">{totalPoints}</p>
          </div>
          <div className="text-right">
            <p className="text-[#6b7a99] text-xs">Semester GPA</p>
            <p className={`text-lg font-bold ${cls.color}`}>{gpa.toFixed(2)}</p>
          </div>
          <span
            className={`text-[#6b7a99] transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}>
            ▼
          </span>
        </div>
      </button>

      {/* Expanded table */}
      {isOpen && (
        <div className="border-t border-[#1e2740]">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#0f1623] text-[#6b7a99] text-xs uppercase tracking-wider">
                <th className="px-5 py-3 text-left font-medium">Code</th>
                <th className="px-5 py-3 text-left font-medium">
                  Course Title
                </th>
                <th className="px-5 py-3 text-center font-medium">Units</th>
                <th className="px-5 py-3 text-center font-medium">Score</th>
                <th className="px-5 py-3 text-center font-medium">Grade</th>
                <th className="px-5 py-3 text-center font-medium">Points</th>
                <th className="px-5 py-3 text-right font-medium">GP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1a2035]">
              {semester.courses.map((c, i) => (
                <tr key={i} className="hover:bg-[#141929] transition-colors">
                  <td className="px-5 py-3 font-mono text-xs text-[#4a90d9]">
                    {c.code}
                  </td>
                  <td className="px-5 py-3 text-white">{c.title}</td>
                  <td className="px-5 py-3 text-center text-[#8a9bb8]">
                    {c.units}
                  </td>
                  <td className="px-5 py-3 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-16 bg-[#1e2740] rounded-full h-1.5">
                        <div
                          className={`h-1.5 rounded-full ${gradeBarColor(c.grade)}`}
                          style={{width: `${Math.min(c.score, 100)}%`}}
                        />
                      </div>
                      <span className="text-[#8a9bb8] text-xs w-8 text-right">
                        {c.score}%
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-center">
                    <span
                      className={`font-bold text-base ${gradeColor(c.grade)}`}>
                      {c.grade}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-center text-[#8a9bb8]">
                    {c.points}
                  </td>
                  <td className="px-5 py-3 text-right text-white font-medium">
                    {(c.units * c.points).toFixed(0)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-[#0f1623] text-xs font-semibold border-t border-[#1e2740]">
                <td colSpan={2} className="px-5 py-3 text-[#6b7a99]">
                  Semester Total
                </td>
                <td className="px-5 py-3 text-center text-white">
                  {totalUnits}
                </td>
                <td colSpan={3} />
                <td className="px-5 py-3 text-right text-white">
                  {totalPoints}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </div>
  );
}

// ── main component ───────────────────────────────────────────
export default function AcademicHistory() {
  const [openSemesters, setOpenSemesters] = useState(
    () => new Set([academicHistory.length - 1]), // last semester open by default
  );
  const [filter, setFilter] = useState("all");

  const toggle = (i) => {
    setOpenSemesters((prev) => {
      const next = new Set(prev);
      next.has(i) ? next.delete(i) : next.add(i);
      return next;
    });
  };

  const cgpa = calcCGPA(academicHistory);
  const cls = classify(cgpa);
  const allCourses = academicHistory.flatMap((s) => s.courses);
  const totalUnits = allCourses.reduce((a, c) => a + c.units, 0);
  const totalPoints = allCourses.reduce((a, c) => a + c.units * c.points, 0);
  const bestSem = [...academicHistory].sort(
    (a, b) =>
      calcSemesterStats(b.courses).gpa - calcSemesterStats(a.courses).gpa,
  )[0];

  const levels = ["all", ...new Set(academicHistory.map((s) => s.level + "L"))];
  const filtered =
    filter === "all"
      ? academicHistory
      : academicHistory.filter((s) => s.level + "L" === filter);

  return (
    <div className="min-h-screen bg-[#0a0e1a] text-white p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Page header */}
        <div>
          <h1 className="text-2xl font-bold text-white">Academic History</h1>
          <p className="text-[#6b7a99] text-sm mt-1">
            {studentProfile.name} · {studentProfile.matricNumber} ·{" "}
            {studentProfile.programme}
          </p>
        </div>

        {/* Summary stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div
            className={`bg-[#0f1623] border rounded-lg px-4 py-3 text-center ${cls.bg}`}>
            <p className="text-[#6b7a99] text-xs mb-1">Cumulative CGPA</p>
            <p className={`text-2xl font-black ${cls.color}`}>
              {cgpa.toFixed(2)}
            </p>
            <p className={`text-[10px] mt-0.5 ${cls.color} opacity-70`}>
              {cls.label}
            </p>
          </div>
          <StatBadge label="Total Units Earned" value={totalUnits} />
          <StatBadge label="Total Grade Points" value={totalPoints} />
          <StatBadge
            label="Best Semester"
            value={calcSemesterStats(bestSem.courses).gpa.toFixed(2)}
            sub={bestSem.label}
          />
        </div>

        {/* Grade distribution */}
        <div className="bg-[#111827] border border-[#1e2740] rounded-xl px-5 py-4">
          <p className="text-xs text-[#6b7a99] uppercase tracking-widest font-medium mb-3">
            Grade Distribution
          </p>
          <div className="flex items-end gap-2 h-16">
            {["A", "B", "C", "D", "E", "F"].map((g) => {
              const count = allCourses.filter((c) => c.grade === g).length;
              const pct = allCourses.length
                ? (count / allCourses.length) * 100
                : 0;
              return (
                <div
                  key={g}
                  className="flex-1 flex flex-col items-center gap-1">
                  <span className="text-[#6b7a99] text-xs">{count}</span>
                  <div
                    className="w-full bg-[#1e2740] rounded-t"
                    style={{
                      height: `${Math.max(pct * 0.5, count > 0 ? 4 : 0)}px`,
                    }}>
                    <div
                      className={`w-full h-full rounded-t ${gradeBarColor(g)}`}
                    />
                  </div>
                  <span className={`text-xs font-bold ${gradeColor(g)}`}>
                    {g}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Filter tabs */}
        <div className="flex gap-2 flex-wrap">
          {levels.map((l) => (
            <button
              key={l}
              onClick={() => setFilter(l)}
              className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors ${
                filter === l
                  ? "bg-blue-600 text-white"
                  : "bg-[#111827] border border-[#1e2740] text-[#6b7a99] hover:text-white hover:border-[#2a3045]"
              }`}>
              {l === "all" ? "All Semesters" : l}
            </button>
          ))}
        </div>

        {/* Semester accordions */}
        <div className="space-y-3">
          {filtered.map((sem, i) => {
            const realIndex = academicHistory.indexOf(sem);
            return (
              <SemesterTable
                key={realIndex}
                semester={sem}
                isOpen={openSemesters.has(realIndex)}
                onToggle={() => toggle(realIndex)}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
