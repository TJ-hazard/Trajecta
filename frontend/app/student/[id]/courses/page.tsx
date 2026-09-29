"use client";

import Link from "next/link";

import { useStudentData } from "@/components/student/StudentDataProvider";
import PageHeader from "@/components/ui/PageHeader";
import RiskBadge from "@/components/ui/RiskBadge";
import { courseSlug } from "@/lib/api";
import { pct } from "@/lib/format";

export default function StudentCourses() {
  const { id, prediction, detail } = useStudentData();
  const rows = detail.courses.map((c) => {
    const p = prediction.courses.find((x) => x.code === c.code)!;
    const due = c.assessments.filter((a) => a.status !== "upcoming");
    const done = due.filter((a) => a.status === "submitted" || a.status === "late");
    return { ...c, risk: p.risk, projection: p.projection, due: due.length, done: done.length };
  });

  return (
    <>
      <PageHeader
        title="My courses"
        subtitle={`${detail.semester.units} units this semester · select a course for the full picture`}
      />
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-bg-elevated text-text-secondary text-left">
            <tr>
              {["Course", "Units", "Risk", "Projected grade", "Coursework", "Attendance"].map((h) => (
                <th key={h} className="font-mono text-xs uppercase tracking-wider px-5 py-3 whitespace-nowrap">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((c) => (
              <tr key={c.code} className="border-t border-bg-border hover:bg-bg-elevated/60">
                <td className="px-5 py-3">
                  <Link href={`/student/${id}/courses/${courseSlug(c.code)}`} className="hover:text-accent-blue">
                    <span className="font-display font-semibold">{c.code}</span>
                    <span className="block text-text-secondary text-xs">{c.title}</span>
                  </Link>
                </td>
                <td className="px-5 py-3 font-mono">{c.units}</td>
                <td className="px-5 py-3">
                  <span className="flex items-center gap-2">
                    <span className="font-mono w-10">{pct(c.risk.probability)}</span>
                    <RiskBadge level={c.risk.level} label={c.risk.level} />
                  </span>
                </td>
                <td className="px-5 py-3 font-mono">
                  {c.projection.grade.expected}{" "}
                  <span className="text-text-muted">
                    ({c.projection.grade.low}–{c.projection.grade.high})
                  </span>
                </td>
                <td className="px-5 py-3 font-mono">
                  {c.done}/{c.due} submitted
                </td>
                <td className="px-5 py-3 font-mono">{c.attendance.rate.toFixed(0)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
