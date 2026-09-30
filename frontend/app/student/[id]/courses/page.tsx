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
        eyebrow="This semester"
        title={<>My <em className="accent-italic">courses</em></>}
        subtitle={`${detail.semester.units} units this semester · select a course for the full picture`}
      />
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-sand text-ink-2 text-left">
            <tr>
              {["Course", "Units", "Risk", "Projected grade", "Coursework", "Attendance"].map((h) => (
                <th key={h} className="tabular-nums text-xs uppercase tracking-wider px-5 py-3 whitespace-nowrap">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((c) => (
              <tr key={c.code} className="border-t border-line hover:bg-sand/60">
                <td className="px-5 py-3">
                  <Link href={`/student/${id}/courses/${courseSlug(c.code)}`} className="hover:text-green">
                    <span className="font-serif font-semibold">{c.code}</span>
                    <span className="block text-ink-2 text-xs">{c.title}</span>
                  </Link>
                </td>
                <td className="px-5 py-3 tabular-nums">{c.units}</td>
                <td className="px-5 py-3">
                  <span className="flex items-center gap-2">
                    <span className="tabular-nums w-10">{pct(c.risk.probability)}</span>
                    <RiskBadge level={c.risk.level} label={c.risk.level} />
                  </span>
                </td>
                <td className="px-5 py-3 tabular-nums">
                  {c.projection.grade.expected}{" "}
                  <span className="text-ink-3">
                    ({c.projection.grade.low}–{c.projection.grade.high})
                  </span>
                </td>
                <td className="px-5 py-3 tabular-nums">
                  {c.done}/{c.due} submitted
                </td>
                <td className="px-5 py-3 tabular-nums">{c.attendance.rate.toFixed(0)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
