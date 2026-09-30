"use client";

import { Bell, ShieldAlert, TrendingUp, Users } from "lucide-react";

import { useAdvisor } from "@/components/advisor/AdvisorContext";
import AttentionList from "@/components/advisor/AttentionList";
import PageHeader from "@/components/ui/PageHeader";
import StatCard from "@/components/ui/StatCard";
import { cgpa } from "@/lib/format";

export default function AdvisorDashboard() {
  const { overview: o } = useAdvisor();
  const t = o.totals;
  const maxAtRisk = Math.max(1, ...o.courses.map((c) => c.high + c.medium));

  return (
    <>
      <PageHeader
        eyebrow={`Week ${o.semester.current_week} of ${o.semester.total_weeks} · ${o.semester.semester} Semester`}
        title={
          <>
            Good day, <em className="accent-italic">{o.advisor.name}</em>
          </>
        }
        subtitle={`${o.advisor.title}, ${o.advisor.department} · ${t.students} students`}
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Students" icon={Users} value={t.students} sub={`${t.by_risk.low} low risk`} />
        <StatCard
          label="Need attention"
          icon={ShieldAlert}
          value={<span className="text-risk-high">{t.by_risk.high}</span>}
          sub={`high risk · ${t.by_risk.medium} medium`}
        />
        <StatCard label="Open alerts" icon={Bell} value={t.open_alerts} sub={`${t.high_alerts} high severity`} />
        <StatCard
          label="Avg projected CGPA"
          icon={TrendingUp}
          accent
          value={cgpa(t.average_projected_cgpa)}
          sub="across all students"
        />
      </div>

      {/* Risk distribution */}
      <div className="card mt-4 px-5 py-4 flex flex-col md:flex-row md:items-center gap-3 md:gap-[22px]">
        <span className="stat-label">Risk distribution</span>
        <div className="w-full md:flex-1 flex h-2.5 shrink-0 rounded-full overflow-hidden">
          {(["high", "medium", "low"] as const).map((lvl) => (
            <div
              key={lvl}
              className={`h-full ${lvl === "high" ? "bg-risk-high" : lvl === "medium" ? "bg-risk-medium" : "bg-risk-low"}`}
              style={{ width: `${(t.by_risk[lvl] / t.students) * 100}%` }}
              title={`${t.by_risk[lvl]} ${lvl}`}
            />
          ))}
        </div>
        <div className="flex gap-4 text-[12.5px] text-ink-2">
          {(["high", "medium", "low"] as const).map((lvl) => (
            <span key={lvl} className="inline-flex items-center gap-1.5 capitalize">
              <span className={`w-[9px] h-[9px] rounded-sm ${lvl === "high" ? "bg-risk-high" : lvl === "medium" ? "bg-risk-medium" : "bg-risk-low"}`} />
              {lvl} {t.by_risk[lvl]}
            </span>
          ))}
        </div>
      </div>

      <AttentionList />

      <section className="card mt-6 px-[22px] py-5">
        <h2 className="font-serif font-bold text-xl">Courses with the most students at risk</h2>
        <p className="text-[13px] text-ink-2">Students at high and medium risk per course</p>
        <ul className="grid md:grid-cols-2 gap-x-10 gap-y-3.5 mt-[18px]">
          {o.courses.slice(0, 8).map((c) => (
            <li key={c.code}>
              <div className="flex justify-between gap-3 text-[13px]">
                <span className="truncate">
                  <b className="font-serif">{c.code}</b> <span className="text-ink-3">{c.title}</span>
                </span>
                <span className="text-ink-3 shrink-0">
                  {c.high + c.medium}/{c.students}
                </span>
              </div>
              <div className="flex h-2 mt-1.5 rounded-full bg-sand overflow-hidden">
                <div className="h-full bg-risk-high" style={{ width: `${(c.high / maxAtRisk) * 100}%` }} />
                <div className="h-full bg-risk-medium" style={{ width: `${(c.medium / maxAtRisk) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
