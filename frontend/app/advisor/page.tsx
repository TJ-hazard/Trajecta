"use client";

import { Bell, ShieldAlert, TrendingUp, Users } from "lucide-react";
import Link from "next/link";

import { useAdvisor } from "@/components/advisor/AdvisorContext";
import AlertItem from "@/components/ui/AlertItem";
import PageHeader from "@/components/ui/PageHeader";
import RiskBadge from "@/components/ui/RiskBadge";
import StatCard from "@/components/ui/StatCard";
import { cgpa, pct } from "@/lib/format";

export default function AdvisorDashboard() {
  const { overview: o } = useAdvisor();
  const t = o.totals;
  const maxAtRisk = Math.max(1, ...o.courses.map((c) => c.high + c.medium));

  return (
    <>
      <PageHeader
        title={`Good day, ${o.advisor.name}`}
        subtitle={`${o.advisor.department} · ${t.students} students · Week ${o.semester.current_week} of ${o.semester.total_weeks}`}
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
      <div className="card p-5 mt-6">
        <p className="stat-label mb-3">Risk distribution</p>
        <div className="flex h-3 rounded-full overflow-hidden">
          {(["high", "medium", "low"] as const).map((lvl) => (
            <div
              key={lvl}
              className={`h-full ${lvl === "high" ? "bg-risk-high" : lvl === "medium" ? "bg-risk-medium" : "bg-risk-low"}`}
              style={{ width: `${(t.by_risk[lvl] / t.students) * 100}%` }}
              title={`${t.by_risk[lvl]} ${lvl}`}
            />
          ))}
        </div>
        <div className="flex gap-5 text-xs text-text-secondary mt-2">
          <span>
            <span className="text-risk-high">■</span> High {t.by_risk.high}
          </span>
          <span>
            <span className="text-risk-medium">■</span> Medium {t.by_risk.medium}
          </span>
          <span>
            <span className="text-risk-low">■</span> Low {t.by_risk.low}
          </span>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mt-6">
        <section className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display font-semibold">Most at risk</h2>
            <Link href="/advisor/students" className="text-xs text-accent-blue hover:underline">
              All students →
            </Link>
          </div>
          <ul className="divide-y divide-bg-border">
            {o.most_at_risk.map((s) => (
              <li key={s.id}>
                <Link href={`/advisor/students/${s.id}`} className="flex items-center gap-3 py-3 hover:text-accent-blue">
                  <span className="flex-1 min-w-0">
                    <span className="block truncate">{s.name}</span>
                    <span className="text-xs text-text-secondary">
                      {s.overall_risk.courses_at_risk} courses at risk · highest {s.overall_risk.highest_course} (
                      {pct(s.overall_risk.highest_probability)})
                    </span>
                  </span>
                  <RiskBadge level={s.overall_risk.level} label={s.overall_risk.level} />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="card p-5">
          <h2 className="font-display font-semibold mb-1">Courses with the most students at risk</h2>
          <p className="text-xs text-text-secondary mb-4">Students at high and medium risk per course</p>
          <ul className="space-y-3">
            {o.courses.slice(0, 7).map((c) => (
              <li key={c.code}>
                <div className="flex justify-between text-sm">
                  <span>
                    <span className="font-display font-semibold">{c.code}</span>{" "}
                    <span className="text-text-secondary text-xs">{c.title}</span>
                  </span>
                  <span className="font-mono text-xs text-text-secondary">
                    {c.high + c.medium}/{c.students}
                  </span>
                </div>
                <div className="flex h-2 mt-1.5 rounded-full bg-bg-elevated overflow-hidden">
                  <div className="h-full bg-risk-high" style={{ width: `${(c.high / maxAtRisk) * 100}%` }} />
                  <div className="h-full bg-risk-medium" style={{ width: `${(c.medium / maxAtRisk) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="mt-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display font-semibold text-lg">Recent alerts</h2>
          <Link href="/advisor/alerts" className="text-xs text-accent-blue hover:underline">
            All alerts →
          </Link>
        </div>
        <div className="space-y-3">
          {o.recent_alerts.map((a) => (
            <Link key={a.id} href={`/advisor/students/${a.student_id}`} className="block hover:opacity-90">
              <AlertItem alert={a} showStudent />
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
