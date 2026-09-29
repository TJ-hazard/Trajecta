"use client";

import RiskTimelineChart from "@/components/charts/RiskTimelineChart";
import RiskBadge from "@/components/ui/RiskBadge";
import { pct } from "@/lib/format";
import { ActivitySummary, AttendanceMeter } from "./AttendanceActivity";
import AssessmentTable from "./AssessmentTable";
import ProjectionBreakdown from "./ProjectionBreakdown";
import ReasonList from "./ReasonList";
import { useCourse, useStudentData } from "./StudentDataProvider";

// Everything about one course: risk and why, grade projection, coursework, attendance, activity.
export default function CourseDetailView({ code }: { code: string }) {
  const { thresholds } = useStudentData();
  const c = useCourse(code);
  if (!c) return <p className="text-text-secondary">Course not found.</p>;
  const first = c.points[0]?.probability;

  return (
    <div className="space-y-6">
      <div className="grid lg:grid-cols-2 gap-6">
        <section className="card p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="stat-label">Risk of failing or withdrawing</p>
              <p className="stat-value text-4xl mt-2">{pct(c.risk.probability)}</p>
              {first !== undefined && (
                <p className="text-xs text-text-secondary mt-1">was {pct(first)} in week 1</p>
              )}
            </div>
            <RiskBadge level={c.risk.level} />
          </div>
          <div className="mt-4">
            <RiskTimelineChart points={c.points} thresholds={thresholds} />
          </div>
        </section>
        <section className="card p-5">
          <p className="stat-label mb-4">Why</p>
          <ReasonList risk={c.risk} />
        </section>
      </div>

      <section className="card p-5">
        <p className="stat-label mb-4">Projected grade</p>
        <ProjectionBreakdown projection={c.projection} />
      </section>

      <div className="grid lg:grid-cols-2 gap-6">
        <section className="card p-5">
          <p className="stat-label mb-3">Coursework</p>
          <AssessmentTable assessments={c.assessments} />
        </section>
        <section className="card p-5 space-y-6">
          <div>
            <p className="stat-label mb-3">Attendance</p>
            <AttendanceMeter attendance={c.attendance} />
          </div>
          <div>
            <p className="stat-label mb-3">Online activity</p>
            <ActivitySummary activity={c.activity} />
          </div>
        </section>
      </div>
    </div>
  );
}
