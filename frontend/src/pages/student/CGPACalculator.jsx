// src/pages/student/CGPACalculator.jsx
// Route: /student/cgpa
// Depends on: mockData.js → calculatorSemesters, gradingScale

import { useState, useCallback } from "react";
import { calculatorSemesters, gradingScale } from "../../data/mockData";

// ── helpers ──────────────────────────────────────────────────
const GRADE_OPTIONS = ["A", "B", "C", "D", "E", "F"];
const gradeToPoints = (g) => {
  const found = gradingScale.find((r) => r.grade === g);
  return found ? found.points : 0;
};

function calcSemesterGPA(courses) {
  const totalUnits = courses.reduce((s, c) => s + Number(c.units), 0);
  const totalPoints = courses.reduce(
    (s, c) => s + Number(c.units) * gradeToPoints(c.grade),
    0
  );
  return totalUnits === 0 ? 0 : totalPoints / totalUnits;
}

function calcCGPA(semesters) {
  const totalUnits = semesters.flatMap((s) => s.courses).reduce((a, c) => a + Number(c.units), 0);
  const totalPoints = semesters
    .flatMap((s) => s.courses)
    .reduce((a, c) => a + Number(c.units) * gradeToPoints(c.grade), 0);
  return totalUnits === 0 ? 0 : totalPoints / totalUnits;
}

function classify(cgpa) {
  if (cgpa >= 4.5) return { label: "First Class", color: "text-emerald-400" };
  if (cgpa >= 3.5) return { label: "Second Class Upper", color: "text-blue-400" };
  if (cgpa >= 2.4) return { label: "Second Class Lower", color: "text-yellow-400" };
  if (cgpa >= 1.5) return { label: "Third Class", color: "text-orange-400" };
  return { label: "Pass", color: "text-red-400" };
}

// ── sub-components ───────────────────────────────────────────
function GradeSelect({ value, onChange }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="bg-[#1a1f2e] border border-[#2a3045] text-white text-sm rounded px-2 py-1 focus:outline-none focus:border-blue-500 cursor-pointer"
    >
      {GRADE_OPTIONS.map((g) => (
        <option key={g} value={g}>{g} ({gradeToPoints(g)} pts)</option>
      ))}
    </select>
  );
}

function SemesterCard({ semester, index, onUpdate, onAddCourse, onRemoveCourse }) {
  const gpa = calcSemesterGPA(semester.courses);
  const cls = classify(gpa);

  return (
    <div className="bg-[#111827] border border-[#1e2740] rounded-xl overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-[#1e2740] bg-[#0f1623]">
        <div>
          <h3 className="text-white font-semibold text-sm">{semester.label}</h3>
          <p className="text-[#6b7a99] text-xs mt-0.5">{semester.session}</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-[#6b7a99] mb-0.5">Semester GPA</p>
          <p className={`text-xl font-bold ${cls.color}`}>{gpa.toFixed(2)}</p>
          <p className={`text-[10px] ${cls.color} opacity-80`}>{cls.label}</p>
        </div>
      </div>

      {/* Course rows */}
      <div className="divide-y divide-[#1e2740]">
        {semester.courses.map((course, ci) => (
          <div key={ci} className="flex items-center gap-3 px-5 py-3 hover:bg-[#141929] transition-colors group">
            {/* Course code */}
            <span className="text-[#4a90d9] text-xs font-mono w-20 shrink-0">{course.code}</span>

            {/* Title */}
            <input
              value={course.title}
              onChange={(e) => onUpdate(index, ci, "title", e.target.value)}
              className="flex-1 bg-transparent text-white text-sm focus:outline-none focus:bg-[#1a1f2e] rounded px-1 py-0.5 min-w-0"
              placeholder="Course title"
            />

            {/* Units */}
            <div className="flex items-center gap-1 shrink-0">
              <span className="text-[#6b7a99] text-xs">Units:</span>
              <input
                type="number"
                min={1}
                max={6}
                value={course.units}
                onChange={(e) => onUpdate(index, ci, "units", Number(e.target.value))}
                className="bg-[#1a1f2e] border border-[#2a3045] text-white text-sm rounded px-2 py-1 w-14 focus:outline-none focus:border-blue-500 text-center"
              />
            </div>

            {/* Grade */}
            <GradeSelect
              value={course.grade}
              onChange={(val) => onUpdate(index, ci, "grade", val)}
            />

            {/* GP display */}
            <span className="text-[#6b7a99] text-xs w-16 text-right shrink-0">
              GP: <span className="text-white">{(course.units * gradeToPoints(course.grade)).toFixed(0)}</span>
            </span>

            {/* Remove */}
            <button
              onClick={() => onRemoveCourse(index, ci)}
              className="opacity-0 group-hover:opacity-100 text-red-500 hover:text-red-400 text-lg leading-none transition-opacity ml-1"
              title="Remove course"
            >×</button>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between px-5 py-3 bg-[#0f1623] border-t border-[#1e2740]">
        <button
          onClick={() => onAddCourse(index)}
          className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 transition-colors"
        >
          <span className="text-base leading-none">+</span> Add course
        </button>
        <div className="flex gap-4 text-xs text-[#6b7a99]">
          <span>Total units: <span className="text-white">{semester.courses.reduce((a, c) => a + Number(c.units), 0)}</span></span>
          <span>Total GP: <span className="text-white">{semester.courses.reduce((a, c) => a + Number(c.units) * gradeToPoints(c.grade), 0).toFixed(0)}</span></span>
        </div>
      </div>
    </div>
  );
}

// ── main component ───────────────────────────────────────────
export default function CGPACalculator() {
  const [semesters, setSemesters] = useState(() =>
    calculatorSemesters.map((s) => ({
      ...s,
      courses: s.courses.map((c) => ({ ...c })),
    }))
  );

  const updateCourse = useCallback((si, ci, field, value) => {
    setSemesters((prev) =>
      prev.map((sem, i) =>
        i !== si
          ? sem
          : {
              ...sem,
              courses: sem.courses.map((c, j) =>
                j !== ci ? c : { ...c, [field]: value }
              ),
            }
      )
    );
  }, []);

  const addCourse = useCallback((si) => {
    setSemesters((prev) =>
      prev.map((sem, i) =>
        i !== si
          ? sem
          : {
              ...sem,
              courses: [
                ...sem.courses,
                { code: "NEW 000", title: "New Course", units: 3, grade: "B" },
              ],
            }
      )
    );
  }, []);

  const removeCourse = useCallback((si, ci) => {
    setSemesters((prev) =>
      prev.map((sem, i) =>
        i !== si
          ? sem
          : { ...sem, courses: sem.courses.filter((_, j) => j !== ci) }
      )
    );
  }, []);

  const addSemester = () => {
    setSemesters((prev) => [
      ...prev,
      {
        label: `New Semester ${prev.length + 1}`,
        session: "—",
        courses: [{ code: "NEW 000", title: "New Course", units: 3, grade: "B" }],
      },
    ]);
  };

  const cgpa = calcCGPA(semesters);
  const cls = classify(cgpa);
  const totalUnits = semesters.flatMap((s) => s.courses).reduce((a, c) => a + Number(c.units), 0);

  return (
    <div className="min-h-screen bg-[#0a0e1a] text-white p-6">
      <div className="max-w-5xl mx-auto space-y-6">

        {/* Page header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">CGPA Calculator</h1>
            <p className="text-[#6b7a99] text-sm mt-1">
              Edit grades and units to see live GPA calculations — 5-point scale
            </p>
          </div>

          {/* CGPA summary card */}
          <div className="bg-gradient-to-br from-[#111827] to-[#0f1623] border border-[#1e2740] rounded-xl px-6 py-4 text-right min-w-[180px]">
            <p className="text-[#6b7a99] text-xs mb-1">Cumulative CGPA</p>
            <p className={`text-4xl font-black ${cls.color}`}>{cgpa.toFixed(2)}</p>
            <p className={`text-xs mt-1 ${cls.color} opacity-80 font-medium`}>{cls.label}</p>
            <div className="mt-3 pt-3 border-t border-[#1e2740] flex justify-between text-xs text-[#6b7a99]">
              <span>Semesters: <span className="text-white">{semesters.length}</span></span>
              <span>Units: <span className="text-white">{totalUnits}</span></span>
            </div>
          </div>
        </div>

        {/* Grading reference */}
        <div className="bg-[#111827] border border-[#1e2740] rounded-xl px-5 py-3">
          <p className="text-xs text-[#6b7a99] mb-2 font-medium uppercase tracking-widest">Grading Scale Reference</p>
          <div className="flex flex-wrap gap-x-6 gap-y-1">
            {gradingScale.map((r) => (
              <span key={r.grade} className="text-xs text-[#8a9bb8]">
                <span className="text-white font-semibold">{r.grade}</span>
                {" "}({r.min}–{r.max}%) = {r.points} pts — {r.remark}
              </span>
            ))}
          </div>
        </div>

        {/* Semester cards */}
        {semesters.map((sem, i) => (
          <SemesterCard
            key={i}
            semester={sem}
            index={i}
            onUpdate={updateCourse}
            onAddCourse={addCourse}
            onRemoveCourse={removeCourse}
          />
        ))}

        {/* Add semester */}
        <button
          onClick={addSemester}
          className="w-full py-3 border border-dashed border-[#2a3045] rounded-xl text-[#6b7a99] hover:text-blue-400 hover:border-blue-500 transition-colors text-sm"
        >
          + Add Semester
        </button>
      </div>
    </div>
  );
}