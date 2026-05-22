// src/pages/student/Transcript.jsx
// Route: /student/transcript
// Depends on: mockData.js → academicHistory, studentProfile, gradingScale
//
// PDF/Print: uses window.print() with a <style> tag that hides everything
// except #transcript-print-area when printing.
// No external PDF library needed — the browser's native print-to-PDF works.

import {useRef} from "react";
import {
  academicHistory,
  studentProfile,
  gradingScale,
} from "../../data/mockData";

// ── helpers ──────────────────────────────────────────────────
function calcSemesterStats(courses) {
  const totalUnits = courses.reduce((s, c) => s + c.units, 0);
  const totalPoints = courses.reduce((s, c) => s + c.units * c.points, 0);
  const gpa = totalUnits ? totalPoints / totalUnits : 0;
  return {totalUnits, totalPoints, gpa};
}

function calcCGPA() {
  const all = academicHistory.flatMap((s) => s.courses);
  const totalUnits = all.reduce((s, c) => s + c.units, 0);
  const totalPoints = all.reduce((s, c) => s + c.units * c.points, 0);
  return {
    totalUnits,
    totalPoints,
    cgpa: totalUnits ? totalPoints / totalUnits : 0,
  };
}

function classify(cgpa) {
  if (cgpa >= 4.5) return "First Class Honours";
  if (cgpa >= 3.5) return "Second Class Honours (Upper Division)";
  if (cgpa >= 2.4) return "Second Class Honours (Lower Division)";
  if (cgpa >= 1.5) return "Third Class Honours";
  return "Pass";
}

function gradeRemark(grade) {
  return gradingScale.find((r) => r.grade === grade)?.remark ?? "";
}

// ── print style injection ─────────────────────────────────────
const PRINT_STYLES = `
@media print {
  body > *:not(#transcript-print-portal) { display: none !important; }
  #transcript-print-portal { display: block !important; }
  #transcript-print-area {
    font-family: 'Times New Roman', Times, serif;
    color: #000;
    background: #fff;
    padding: 20mm 15mm;
    width: 210mm;
    min-height: 297mm;
  }
}
`;

function injectPrintStyles() {
  const id = "acadex-print-styles";
  if (!document.getElementById(id)) {
    const style = document.createElement("style");
    style.id = id;
    style.innerHTML = PRINT_STYLES;
    document.head.appendChild(style);
  }
}

// ── PrintArea — the actual transcript document ────────────────
function PrintArea({forwardedRef}) {
  const {totalUnits, totalPoints, cgpa} = calcCGPA();
  const honour = classify(cgpa);
  const today = new Date().toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  return (
    <div
      ref={forwardedRef}
      id="transcript-print-area"
      className="font-serif text-black bg-white">
      {/* Institution header */}
      <div className="text-center border-b-2 border-black pb-4 mb-6">
        <p className="text-xs uppercase tracking-widest font-bold">
          {studentProfile.institution}
        </p>
        <h1 className="text-2xl font-bold mt-1 uppercase tracking-wide">
          Official Academic Transcript
        </h1>
        <p className="text-xs mt-1 italic">{studentProfile.faculty}</p>
      </div>

      {/* Student details */}
      <div className="grid grid-cols-2 gap-x-8 gap-y-1 text-sm mb-6">
        {[
          ["Student Name", studentProfile.name],
          ["Matric Number", studentProfile.matricNumber],
          ["Programme", studentProfile.programme],
          ["Department", studentProfile.department],
          ["Entry Year", studentProfile.entryYear],
          ["Expected Graduation", studentProfile.expectedGraduation],
          ["Current Level", studentProfile.currentLevel],
          ["Status", studentProfile.status],
        ].map(([k, v]) => (
          <div
            key={k}
            className="flex justify-between border-b border-gray-200 py-1">
            <span className="text-gray-500 font-medium">{k}:</span>
            <span className="font-semibold">{v}</span>
          </div>
        ))}
      </div>

      {/* Semester tables */}
      {academicHistory.map((sem, si) => {
        const {
          totalUnits: su,
          totalPoints: sp,
          gpa,
        } = calcSemesterStats(sem.courses);
        return (
          <div key={si} className="mb-6">
            <div className="flex items-center justify-between bg-gray-100 px-3 py-1.5 border border-gray-300 rounded-sm">
              <p className="text-sm font-bold">{sem.label}</p>
              <p className="text-xs text-gray-600">{sem.session}</p>
            </div>
            <table className="w-full text-xs border-collapse mt-1">
              <thead>
                <tr className="bg-gray-50">
                  <th className="border border-gray-300 px-2 py-1 text-left font-semibold">
                    Course Code
                  </th>
                  <th className="border border-gray-300 px-2 py-1 text-left font-semibold">
                    Course Title
                  </th>
                  <th className="border border-gray-300 px-2 py-1 text-center font-semibold">
                    Units
                  </th>
                  <th className="border border-gray-300 px-2 py-1 text-center font-semibold">
                    Score (%)
                  </th>
                  <th className="border border-gray-300 px-2 py-1 text-center font-semibold">
                    Grade
                  </th>
                  <th className="border border-gray-300 px-2 py-1 text-center font-semibold">
                    Grade Points
                  </th>
                  <th className="border border-gray-300 px-2 py-1 text-center font-semibold">
                    Weighted GP
                  </th>
                  <th className="border border-gray-300 px-2 py-1 text-center font-semibold">
                    Remark
                  </th>
                </tr>
              </thead>
              <tbody>
                {sem.courses.map((c, ci) => (
                  <tr
                    key={ci}
                    className={ci % 2 === 0 ? "bg-white" : "bg-gray-50/50"}>
                    <td className="border border-gray-300 px-2 py-1 font-mono">
                      {c.code}
                    </td>
                    <td className="border border-gray-300 px-2 py-1">
                      {c.title}
                    </td>
                    <td className="border border-gray-300 px-2 py-1 text-center">
                      {c.units}
                    </td>
                    <td className="border border-gray-300 px-2 py-1 text-center">
                      {c.score}
                    </td>
                    <td className="border border-gray-300 px-2 py-1 text-center font-bold">
                      {c.grade}
                    </td>
                    <td className="border border-gray-300 px-2 py-1 text-center">
                      {c.points}
                    </td>
                    <td className="border border-gray-300 px-2 py-1 text-center">
                      {(c.units * c.points).toFixed(0)}
                    </td>
                    <td className="border border-gray-300 px-2 py-1">
                      {gradeRemark(c.grade)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-gray-100 font-semibold">
                  <td
                    colSpan={2}
                    className="border border-gray-300 px-2 py-1 text-right">
                    Semester Total
                  </td>
                  <td className="border border-gray-300 px-2 py-1 text-center">
                    {su}
                  </td>
                  <td colSpan={3} className="border border-gray-300" />
                  <td className="border border-gray-300 px-2 py-1 text-center">
                    {sp}
                  </td>
                  <td className="border border-gray-300 px-2 py-1 text-center">
                    GPA: {gpa.toFixed(2)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        );
      })}

      {/* Cumulative summary */}
      <div className="border-2 border-black rounded p-4 mt-4">
        <div className="flex justify-between items-start">
          <div>
            <p className="font-bold text-base">Cumulative Academic Record</p>
            <div className="grid grid-cols-3 gap-6 mt-2 text-sm">
              <div>
                <p className="text-gray-500 text-xs">Total Units</p>
                <p className="font-bold text-lg">{totalUnits}</p>
              </div>
              <div>
                <p className="text-gray-500 text-xs">Total Grade Points</p>
                <p className="font-bold text-lg">{totalPoints}</p>
              </div>
              <div>
                <p className="text-gray-500 text-xs">Cumulative GPA</p>
                <p className="font-bold text-lg">{cgpa.toFixed(2)}</p>
              </div>
            </div>
            <p className="mt-3 text-sm">
              <span className="font-semibold">Classification: </span>
              <span className="underline">{honour}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Grading key */}
      <div className="mt-6 border border-gray-300 rounded p-3">
        <p className="text-xs font-bold mb-2 uppercase tracking-wider">
          Grading System (5-Point Scale)
        </p>
        <div className="grid grid-cols-3 gap-1">
          {gradingScale.map((r) => (
            <p key={r.grade} className="text-xs text-gray-700">
              <span className="font-bold">{r.grade}</span> = {r.min}–{r.max}% (
              {r.points} pts) — {r.remark}
            </p>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="mt-8 grid grid-cols-2 gap-8 text-xs text-gray-500">
        <div>
          <div className="border-t border-gray-400 pt-2 mt-8">
            <p className="font-semibold text-black">
              Registrar's Signature & Stamp
            </p>
          </div>
        </div>
        <div className="text-right">
          <p>
            Date of Issue:{" "}
            <span className="text-black font-medium">{today}</span>
          </p>
          <p className="mt-1 italic">
            This is a computer-generated transcript.
          </p>
          <p className="italic">
            Verify at{" "}
            {studentProfile.institution.toLowerCase().replace(/\s/g, "")}.edu.ng
          </p>
        </div>
      </div>
    </div>
  );
}

// ── main component ───────────────────────────────────────────
export default function Transcript() {
  const printRef = useRef(null);
  const {cgpa} = calcCGPA();

  const handlePrint = () => {
    injectPrintStyles();

    // Move print area to a top-level portal so @media print can isolate it
    let portal = document.getElementById("transcript-print-portal");
    if (!portal) {
      portal = document.createElement("div");
      portal.id = "transcript-print-portal";
      portal.style.display = "none";
      document.body.appendChild(portal);
    }
    portal.innerHTML = "";
    const clone = printRef.current.cloneNode(true);
    portal.appendChild(clone);

    window.print();
  };

  const today = new Date().toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="min-h-screen bg-[#0a0e1a] text-white p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Page header */}
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white">
              Transcript Generation
            </h1>
            <p className="text-[#6b7a99] text-sm mt-1">
              Preview your official academic transcript · {today}
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={handlePrint}
              className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-lg transition-colors">
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
                />
              </svg>
              Print / Save PDF
            </button>
          </div>
        </div>

        {/* Info banner */}
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl px-4 py-3 flex gap-3 text-sm text-blue-300">
          <svg
            className="w-5 h-5 shrink-0 mt-0.5"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <p>
            Click <strong>Print / Save PDF</strong> to open the browser print
            dialog. Choose <strong>"Save as PDF"</strong> as the destination to
            download a PDF file. The transcript will print on A4 in formal
            black-and-white layout.
          </p>
        </div>

        {/* Quick stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            {label: "Student", value: studentProfile.name.split(" ")[0]},
            {label: "Matric No.", value: studentProfile.matricNumber},
            {label: "CGPA", value: cgpa.toFixed(2)},
            {
              label: "Classification",
              value: classify(cgpa).split(" ").slice(0, 2).join(" "),
            },
          ].map(({label, value}) => (
            <div
              key={label}
              className="bg-[#111827] border border-[#1e2740] rounded-xl px-4 py-3">
              <p className="text-[#6b7a99] text-xs">{label}</p>
              <p className="text-white font-semibold text-sm mt-0.5 truncate">
                {value}
              </p>
            </div>
          ))}
        </div>

        {/* Transcript preview */}
        <div className="bg-white rounded-xl shadow-2xl overflow-hidden">
          {/* Preview header bar */}
          <div className="bg-[#1e2740] px-4 py-2 flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500/60" />
            <div className="w-3 h-3 rounded-full bg-yellow-500/60" />
            <div className="w-3 h-3 rounded-full bg-green-500/60" />
            <span className="text-[#6b7a99] text-xs ml-2">
              transcript-preview.pdf
            </span>
          </div>

          {/* Scrollable transcript */}
          <div className="overflow-auto max-h-[70vh] p-8">
            <PrintArea forwardedRef={printRef} />
          </div>
        </div>
      </div>
    </div>
  );
}
