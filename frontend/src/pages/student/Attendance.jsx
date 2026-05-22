// src/pages/student/Attendance.jsx
// Route: /student/attendance
// Depends on: mockData.js → attendanceRecords

import {useState} from "react";
import {attendanceRecords} from "../../data/mockData";

// ── helpers ──────────────────────────────────────────────────
const DANGER_THRESHOLD = 75;
const WARN_THRESHOLD = 85;

function statusFor(pct) {
  if (pct < DANGER_THRESHOLD)
    return {
      label: "At Risk",
      color: "text-red-400",
      bar: "bg-red-500",
      border: "border-red-500/30",
      bg: "bg-red-500/10",
    };
  if (pct < WARN_THRESHOLD)
    return {
      label: "Warning",
      color: "text-yellow-400",
      bar: "bg-yellow-500",
      border: "border-yellow-500/30",
      bg: "bg-yellow-500/10",
    };
  return {
    label: "Good",
    color: "text-emerald-400",
    bar: "bg-emerald-500",
    border: "border-emerald-500/20",
    bg: "bg-emerald-500/10",
  };
}

function overallPct(courses) {
  const attended = courses.reduce((a, c) => a + c.attended, 0);
  const total = courses.reduce((a, c) => a + c.total, 0);
  return total ? Math.round((attended / total) * 100) : 0;
}

// ── sub-components ───────────────────────────────────────────
function AttendanceBar({percentage}) {
  const s = statusFor(percentage);
  return (
    <div className="relative w-full">
      {/* Track */}
      <div className="w-full bg-[#1e2740] rounded-full h-2">
        <div
          className={`h-2 rounded-full transition-all duration-500 ${s.bar}`}
          style={{width: `${percentage}%`}}
        />
      </div>
      {/* Danger line marker */}
      <div
        className="absolute top-0 h-2 border-l border-red-500/50 border-dashed"
        style={{left: `${DANGER_THRESHOLD}%`}}
        title={`Minimum: ${DANGER_THRESHOLD}%`}
      />
      {/* Warn line marker */}
      <div
        className="absolute top-0 h-2 border-l border-yellow-500/40 border-dashed"
        style={{left: `${WARN_THRESHOLD}%`}}
        title={`Warning: ${WARN_THRESHOLD}%`}
      />
    </div>
  );
}

function CourseRow({course}) {
  const s = statusFor(course.percentage);
  const missing = course.total - course.attended;
  const canMiss = Math.max(
    0,
    Math.floor(course.total * (1 - DANGER_THRESHOLD / 100)) - missing,
  );

  return (
    <div
      className={`rounded-xl border p-4 transition-all hover:border-opacity-60 ${s.border} bg-[#111827]`}>
      <div className="flex items-start justify-between gap-4 mb-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono text-xs text-[#4a90d9]">
              {course.code}
            </span>
            <span
              className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${s.bg} ${s.border} ${s.color}`}>
              {s.label}
            </span>
          </div>
          <p className="text-white text-sm font-medium mt-0.5 truncate">
            {course.title}
          </p>
        </div>
        <div className="text-right shrink-0">
          <p className={`text-2xl font-black ${s.color}`}>
            {course.percentage}%
          </p>
          <p className="text-[#6b7a99] text-xs">
            {course.attended}/{course.total} classes
          </p>
        </div>
      </div>

      <AttendanceBar percentage={course.percentage} />

      <div className="flex justify-between mt-2 text-xs text-[#6b7a99]">
        <span>
          Missed: <span className="text-white">{missing}</span>
        </span>
        {course.percentage >= DANGER_THRESHOLD ? (
          <span>
            Can still miss:{" "}
            <span className="text-emerald-400 font-medium">{canMiss} more</span>
          </span>
        ) : (
          <span className="text-red-400 font-medium">
            Need{" "}
            {Math.ceil((course.total * DANGER_THRESHOLD) / 100) -
              course.attended}{" "}
            more to recover
          </span>
        )}
      </div>
    </div>
  );
}

function SemesterSection({record, isOpen, onToggle}) {
  const allCourses = record.courses;
  const overall = overallPct(allCourses);
  const s = statusFor(overall);
  const atRisk = allCourses.filter(
    (c) => c.percentage < DANGER_THRESHOLD,
  ).length;

  return (
    <div className="bg-[#0f1623] border border-[#1e2740] rounded-xl overflow-hidden">
      {/* Header */}
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between px-5 py-4 hover:bg-[#111827] transition-colors text-left">
        <div>
          <p className="text-white font-semibold text-sm">{record.semester}</p>
          <p className="text-[#6b7a99] text-xs mt-0.5">
            {allCourses.length} courses
            {atRisk > 0 && (
              <span className="ml-2 text-red-400">· {atRisk} at risk</span>
            )}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-[#6b7a99] text-xs">Overall</p>
            <p className={`text-lg font-bold ${s.color}`}>{overall}%</p>
          </div>
          <span
            className={`text-[#6b7a99] transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}>
            ▼
          </span>
        </div>
      </button>

      {/* Course grid */}
      {isOpen && (
        <div className="px-5 pb-5 border-t border-[#1e2740] pt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {allCourses.map((c, i) => (
              <CourseRow key={i} course={c} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ── main component ───────────────────────────────────────────
export default function Attendance() {
  const [openSections, setOpenSections] = useState(() => new Set([0]));

  const toggle = (i) => {
    setOpenSections((prev) => {
      const next = new Set(prev);
      next.has(i) ? next.delete(i) : next.add(i);
      return next;
    });
  };

  // Aggregate stats
  const allCourses = attendanceRecords.flatMap((r) => r.courses);
  const totalOverall = overallPct(allCourses);
  const atRiskCount = allCourses.filter(
    (c) => c.percentage < DANGER_THRESHOLD,
  ).length;
  const warnCount = allCourses.filter(
    (c) => c.percentage >= DANGER_THRESHOLD && c.percentage < WARN_THRESHOLD,
  ).length;
  const goodCount = allCourses.filter(
    (c) => c.percentage >= WARN_THRESHOLD,
  ).length;
  const overallS = statusFor(totalOverall);

  return (
    <div className="min-h-screen bg-[#0a0e1a] text-white p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Page header */}
        <div>
          <h1 className="text-2xl font-bold text-white">Attendance Records</h1>
          <p className="text-[#6b7a99] text-sm mt-1">
            Minimum required:{" "}
            <span className="text-red-400 font-medium">
              {DANGER_THRESHOLD}%
            </span>{" "}
            per course
          </p>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div
            className={`border rounded-xl px-4 py-3 text-center ${overallS.bg} ${overallS.border}`}>
            <p className="text-[#6b7a99] text-xs mb-1">Overall</p>
            <p className={`text-2xl font-black ${overallS.color}`}>
              {totalOverall}%
            </p>
            <p className={`text-[10px] mt-0.5 ${overallS.color} opacity-70`}>
              {overallS.label}
            </p>
          </div>
          <div className="bg-[#111827] border border-[#1e2740] rounded-xl px-4 py-3 text-center">
            <p className="text-[#6b7a99] text-xs mb-1">Total Courses</p>
            <p className="text-2xl font-black text-white">
              {allCourses.length}
            </p>
          </div>
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 text-center">
            <p className="text-[#6b7a99] text-xs mb-1">At Risk</p>
            <p className="text-2xl font-black text-red-400">{atRiskCount}</p>
            <p className="text-[10px] text-red-400/70 mt-0.5">
              Below {DANGER_THRESHOLD}%
            </p>
          </div>
          <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl px-4 py-3 text-center">
            <p className="text-[#6b7a99] text-xs mb-1">Warning</p>
            <p className="text-2xl font-black text-yellow-400">{warnCount}</p>
            <p className="text-[10px] text-yellow-400/70 mt-0.5">
              Below {WARN_THRESHOLD}%
            </p>
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-4 text-xs text-[#6b7a99]">
          <div className="flex items-center gap-1.5">
            <div className="w-8 h-0.5 border-t border-dashed border-red-500/70" />
            <span>Minimum ({DANGER_THRESHOLD}%)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-8 h-0.5 border-t border-dashed border-yellow-500/60" />
            <span>Warning ({WARN_THRESHOLD}%)</span>
          </div>
        </div>

        {/* Semester sections */}
        <div className="space-y-4">
          {attendanceRecords.map((record, i) => (
            <SemesterSection
              key={i}
              record={record}
              isOpen={openSections.has(i)}
              onToggle={() => toggle(i)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
