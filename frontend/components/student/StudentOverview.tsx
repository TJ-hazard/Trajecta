"use client";

import { BookOpen, GraduationCap, ShieldAlert, TrendingUp } from "lucide-react";

import CgpaTrendChart from "@/components/charts/CgpaTrendChart";
import MultiCourseTimeline from "@/components/charts/MultiCourseTimeline";
import AlertItem from "@/components/ui/AlertItem";
import StatCard from "@/components/ui/StatCard";
import { courseSlug } from "@/lib/api";
import { cgpa, pct, riskText } from "@/lib/format";
import CourseRiskCard from "./CourseRiskCard";
import { useStudentData } from "./StudentDataProvider";

interface Props {
  /** Build a link for a course card, or omit for non-clickable cards */
  courseHref?: (slug: string) => string;
  showAlerts?: boolean;
}

export default function StudentOverview({ courseHref, showAlerts = true }: Props) {
  const { prediction: p, detail, timeline, thresholds } = useStudentData();
  const o = p.overall_risk;
  const openAlerts = p.alerts.filter((a) => a.status === "open");
  const cg = p.projection.cgpa;

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Overall risk"
          icon={ShieldAlert}
          value={<span className={`capitalize ${riskText[o.level]}`}>{o.level}</span>}
          sub={o.highest_course ? `Highest: ${o.highest_course} at ${pct(o.highest_probability)}` : undefined}
        />
        <StatCard
          label="Courses at risk"
          icon={BookOpen}
          value={
            <>
              {o.courses_at_risk}
              <span className="text-text-muted text-lg"> / {p.courses.length}</span>
            </>
          }
          sub="Medium or high risk"
        />
        <StatCard
          label="Prior CGPA"
          icon={GraduationCap}
          value={cgpa(p.prior_cgpa)}
          sub={detail.academic_record.prior_class ?? undefined}
        />
        <StatCard
          label="Projected CGPA"
          icon={TrendingUp}
          accent
          value={cgpa(cg.expected)}
          sub={`${cgpa(cg.low)}–${cgpa(cg.high)} · ${p.projection.class.expected}`}
          trend={p.prior_cgpa != null ? (cg.expected >= p.prior_cgpa ? "up" : "down") : undefined}
        />
      </div>

      <section>
        <h2 className="font-display font-semibold text-lg mb-4">This semester&apos;s courses</h2>
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {[...p.courses]
            .sort((a, b) => b.risk.probability - a.risk.probability)
            .map((c) => (
              <CourseRiskCard key={c.code} {...c} href={courseHref?.(courseSlug(c.code))} />
            ))}
        </div>
      </section>

      <div className="grid lg:grid-cols-2 gap-6">
        <section className="card p-5">
          <h2 className="font-display font-semibold">Risk over the semester</h2>
          <p className="text-text-secondary text-xs mt-1">Predicted chance of failing or withdrawing, week by week</p>
          <div className="mt-4">
            <MultiCourseTimeline timeline={timeline} thresholds={thresholds} />
          </div>
        </section>
        <section className="card p-5">
          <h2 className="font-display font-semibold">CGPA trend</h2>
          <p className="text-text-secondary text-xs mt-1">
            Past semesters, then this semester&apos;s projection (shaded range). Dashed line: 2.40 (Second Class
            Lower).
          </p>
          <div className="mt-4">
            <CgpaTrendChart history={detail.academic_record.semesters} projected={cg} />
          </div>
          <p className="text-xs text-text-secondary mt-2">
            Projected semester GPA {cgpa(p.projection.gpa.expected)} ({cgpa(p.projection.gpa.low)}–
            {cgpa(p.projection.gpa.high)})
          </p>
        </section>
      </div>

      {showAlerts && (
        <section>
          <h2 className="font-display font-semibold text-lg mb-4">Open alerts</h2>
          {openAlerts.length ? (
            <div className="space-y-3">
              {openAlerts.map((a) => (
                <AlertItem key={a.id} alert={a} />
              ))}
            </div>
          ) : (
            <p className="text-text-secondary text-sm">No open alerts.</p>
          )}
        </section>
      )}
    </div>
  );
}
