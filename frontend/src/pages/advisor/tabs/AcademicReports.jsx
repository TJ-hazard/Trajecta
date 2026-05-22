// src/pages/advisor/tabs/AcademicReports.jsx
// Tab 6 — Per-Student Academic Report (print/PDF)
// Props: { student: object, studentId: string }

import {useRef} from "react";
import {
  studentCoursePerformance,
  studentAttendance,
  studentDegreeProgress,
} from "../../../data/advisorMockData";

// ── print isolation style ─────────────────────────────────────
const PRINT_STYLES = `
@media print {
  body > *:not(#report-print-portal) { display: none !important; }
  #report-print-portal { display: block !important; }
  #report-print-area {
    font-family: 'Times New Roman', Times, serif;
    color: #000; background: #fff;
    padding: 15mm 12mm; width: 210mm;
  }
}
`;

function injectPrintStyles() {
  const id = "acadex-report-print-styles";
  if (!document.getElementById(id)) {
    const s = document.createElement("style");
    s.id = id;
    s.innerHTML = PRINT_STYLES;
    document.head.appendChild(s);
  }
}

function gradeLabel(g) {
  const m = {A: "Excellent", B: "Good", C: "Average", D: "Pass", F: "Fail"};
  return m[g] ?? "";
}

function attendanceStatus(pct) {
  if (pct < 75) return "AT RISK";
  if (pct < 85) return "WARNING";
  return "GOOD";
}

function PrintContent({student, studentId}) {
  const perf = studentCoursePerformance[studentId];
  const att = studentAttendance[studentId];
  const deg = studentDegreeProgress[studentId];
  const today = new Date().toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  return (
    <div
      id="report-print-area"
      className="font-serif text-black bg-white text-sm">
      {/* Header */}
      <div className="text-center border-b-2 border-black pb-3 mb-5">
        <p className="text-xs uppercase tracking-widest font-bold">
          AcadEx · Academic Intelligence System
        </p>
        <h1 className="text-xl font-bold mt-1 uppercase">
          Advisor Student Report
        </h1>
        <p className="text-xs mt-1">
          Generated: {today} · Confidential — For Advisor Use Only
        </p>
      </div>

      {/* Student info */}
      <div className="grid grid-cols-2 gap-x-8 gap-y-0.5 mb-5 text-xs">
        {[
          ["Student Name", student.name],
          ["Matric Number", student.matricNumber],
          ["Level", student.level],
          ["Programme", student.programme],
          ["Risk Level", student.riskLevel],
          ["Current CGPA", student.currentCGPA?.toFixed(2)],
          ["Predicted CGPA", student.predictedCGPA?.toFixed(2)],
          ["Last Active", student.lastActive],
        ].map(([k, v]) => (
          <div
            key={k}
            className="flex justify-between border-b border-gray-200 py-0.5">
            <span className="text-gray-500 font-medium">{k}:</span>
            <span className="font-semibold">{v}</span>
          </div>
        ))}
      </div>

      {/* Course Performance */}
      {perf && (
        <section className="mb-5">
          <h2 className="text-sm font-bold uppercase bg-gray-100 px-2 py-1 border border-gray-300 mb-2">
            Course Performance — {perf.currentSemester}
          </h2>
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="bg-gray-50">
                {[
                  "Code",
                  "Course Title",
                  "Units",
                  "Score",
                  "Grade",
                  "Remark",
                  "Fail Risk",
                ].map((h) => (
                  <th
                    key={h}
                    className="border border-gray-300 px-2 py-1 text-left font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {perf.courses.map((c, i) => (
                <tr key={i} className={i % 2 ? "bg-gray-50" : ""}>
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
                    {c.score}%
                  </td>
                  <td className="border border-gray-300 px-2 py-1 text-center font-bold">
                    {c.grade}
                  </td>
                  <td className="border border-gray-300 px-2 py-1">
                    {gradeLabel(c.grade)}
                  </td>
                  <td className="border border-gray-300 px-2 py-1 text-center font-bold">
                    {c.failRisk}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {/* Attendance */}
      {att && (
        <section className="mb-5">
          <h2 className="text-sm font-bold uppercase bg-gray-100 px-2 py-1 border border-gray-300 mb-2">
            Attendance Summary
          </h2>
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="bg-gray-50">
                {[
                  "Code",
                  "Course Title",
                  "Attended",
                  "Total",
                  "Percentage",
                  "Status",
                ].map((h) => (
                  <th
                    key={h}
                    className="border border-gray-300 px-2 py-1 text-left font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {att.map((c, i) => (
                <tr key={i} className={i % 2 ? "bg-gray-50" : ""}>
                  <td className="border border-gray-300 px-2 py-1 font-mono">
                    {c.code}
                  </td>
                  <td className="border border-gray-300 px-2 py-1">
                    {c.title}
                  </td>
                  <td className="border border-gray-300 px-2 py-1 text-center">
                    {c.attended}
                  </td>
                  <td className="border border-gray-300 px-2 py-1 text-center">
                    {c.total}
                  </td>
                  <td className="border border-gray-300 px-2 py-1 text-center font-bold">
                    {c.percentage}%
                  </td>
                  <td className="border border-gray-300 px-2 py-1 font-semibold">
                    {attendanceStatus(c.percentage)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {/* Degree progress summary */}
      {deg && (
        <section className="mb-5">
          <h2 className="text-sm font-bold uppercase bg-gray-100 px-2 py-1 border border-gray-300 mb-2">
            Degree Progress Summary
          </h2>
          <div className="grid grid-cols-4 gap-2 text-xs text-center">
            {[
              {label: "Required Units", value: deg.totalRequired},
              {label: "Earned", value: deg.earned},
              {label: "In Progress", value: deg.inProgress},
              {
                label: "Remaining",
                value: deg.totalRequired - deg.earned - deg.inProgress,
              },
            ].map(({label, value}) => (
              <div key={label} className="border border-gray-300 rounded p-2">
                <p className="text-gray-500">{label}</p>
                <p className="font-bold text-base">{value}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Footer */}
      <div className="mt-6 pt-3 border-t border-gray-400 grid grid-cols-2 gap-8 text-xs text-gray-500">
        <div>
          <p className="font-semibold text-black mt-6">Advisor Signature</p>
          <div className="border-t border-gray-400 mt-6 pt-1">
            Dr. Emeka Nwosu · Computer Science Dept.
          </div>
        </div>
        <div className="text-right">
          <p>Date: {today}</p>
          <p className="italic mt-1">
            This report is generated by AcadEx and is confidential.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function AcademicReports({student, studentId}) {
  const printRef = useRef(null);

  const handlePrint = () => {
    injectPrintStyles();
    let portal = document.getElementById("report-print-portal");
    if (!portal) {
      portal = document.createElement("div");
      portal.id = "report-print-portal";
      portal.style.display = "none";
      document.body.appendChild(portal);
    }
    portal.innerHTML = "";
    portal.appendChild(printRef.current.cloneNode(true));
    window.print();
  };

  return (
    <div className="space-y-5">
      {/* Controls */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h3 className="text-white font-semibold">Student Academic Report</h3>
          <p className="text-[#6b7a99] text-xs mt-0.5">
            Comprehensive report for advisor review or printing
          </p>
        </div>
        <button
          onClick={handlePrint}
          className="flex items-center gap-2 px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-lg transition-colors">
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

      <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl px-4 py-3 text-sm text-blue-300 flex gap-2">
        <span>ℹ</span>
        <span>
          Click <strong>Print / Save PDF</strong> to open the browser dialog.
          Choose "Save as PDF" to download.
        </span>
      </div>

      {/* Preview */}
      <div className="bg-white rounded-xl shadow-2xl overflow-hidden">
        <div className="bg-[#1e2740] px-4 py-2 flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-red-500/60" />
          <div className="w-3 h-3 rounded-full bg-yellow-500/60" />
          <div className="w-3 h-3 rounded-full bg-green-500/60" />
          <span className="text-[#6b7a99] text-xs ml-2">
            student-report-{student?.matricNumber}.pdf
          </span>
        </div>
        <div className="overflow-auto max-h-[60vh] p-6" ref={printRef}>
          <PrintContent student={student} studentId={studentId} />
        </div>
      </div>
    </div>
  );
}
