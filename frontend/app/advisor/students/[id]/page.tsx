"use client";

import { ArrowLeft, CalendarPlus, MessageSquarePlus } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";

import SupportPanel from "@/components/advisor/SupportPanel";
import { ActivitySummary, AttendanceMeter } from "@/components/student/AttendanceActivity";
import AssessmentTable from "@/components/student/AssessmentTable";
import ProjectionBreakdown from "@/components/student/ProjectionBreakdown";
import ReasonList from "@/components/student/ReasonList";
import { StudentDataProvider, useStudentData } from "@/components/student/StudentDataProvider";
import StudentOverview from "@/components/student/StudentOverview";
import WhatIfPanel from "@/components/student/WhatIfPanel";
import PageHeader from "@/components/ui/PageHeader";
import RiskBadge from "@/components/ui/RiskBadge";
import { cgpa, pct } from "@/lib/format";

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "coursework", label: "Coursework" },
  { id: "engagement", label: "Attendance & activity" },
  { id: "support", label: "Notes & interventions" },
  { id: "whatif", label: "What-If" },
] as const;
type Tab = (typeof TABS)[number]["id"];

export default function AdvisorStudentPage() {
  const { id } = useParams<{ id: string }>();
  return (
    <>
      <Link
        href="/advisor/students"
        className="inline-flex items-center gap-1.5 text-sm text-text-secondary hover:text-text-primary mb-4"
      >
        <ArrowLeft size={14} /> All students
      </Link>
      <StudentDataProvider id={id}>
        <StudentDetail />
      </StudentDataProvider>
    </>
  );
}

function StudentDetail() {
  const { prediction: p } = useStudentData();
  const [tab, setTab] = useState<Tab>("overview");
  const [focus, setFocus] = useState<"note" | "intervention">();
  const openSupport = (f: "note" | "intervention") => {
    setFocus(f);
    setTab("support");
  };

  return (
    <>
      <PageHeader
        title={p.student.name}
        subtitle={
          <>
            {p.student.matric_no} · {p.student.level} Level · Prior CGPA {cgpa(p.prior_cgpa)} → projected{" "}
            {cgpa(p.projection.cgpa.expected)} <RiskBadge level={p.overall_risk.level} />
          </>
        }
        action={
          <div className="flex gap-2">
            <button onClick={() => openSupport("note")} className="btn-ghost">
              <MessageSquarePlus size={14} /> Add note
            </button>
            <button onClick={() => openSupport("intervention")} className="btn-primary">
              <CalendarPlus size={14} /> Plan intervention
            </button>
          </div>
        }
      />

      <div className="flex gap-1 border-b border-bg-border mb-6 overflow-x-auto">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2.5 text-sm whitespace-nowrap border-b-2 -mb-px transition-colors ${
              tab === t.id
                ? "border-accent-blue text-accent-blue"
                : "border-transparent text-text-secondary hover:text-text-primary"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "overview" && <OverviewTab />}
      {tab === "coursework" && <CourseworkTab />}
      {tab === "engagement" && <EngagementTab />}
      {tab === "support" && <SupportPanel key={focus} focus={focus} />}
      {tab === "whatif" && <WhatIfPanel />}
    </>
  );
}

function OverviewTab() {
  const { prediction } = useStudentData();
  return (
    <div className="space-y-8">
      <StudentOverview />
      <section>
        <h2 className="font-display font-semibold text-lg mb-4">Why each course is flagged</h2>
        <div className="space-y-4">
          {[...prediction.courses]
            .filter((c) => c.risk.level !== "low")
            .sort((a, b) => b.risk.probability - a.risk.probability)
            .map((c) => (
              <div key={c.code} className="card p-5">
                <div className="flex items-center gap-3 mb-4">
                  <p className="font-display font-semibold">
                    {c.code} <span className="text-text-secondary font-normal text-sm">{c.title}</span>
                  </p>
                  <span className="font-mono text-sm ml-auto">{pct(c.risk.probability)}</span>
                  <RiskBadge level={c.risk.level} label={c.risk.level} />
                </div>
                <ReasonList risk={c.risk} />
              </div>
            ))}
          {prediction.overall_risk.courses_at_risk === 0 && (
            <p className="text-sm text-text-secondary">No course is currently flagged.</p>
          )}
        </div>
      </section>
    </div>
  );
}

function CourseworkTab() {
  const { prediction, detail } = useStudentData();
  return (
    <div className="space-y-4">
      {detail.courses.map((c) => {
        const pred = prediction.courses.find((x) => x.code === c.code)!;
        return (
          <details key={c.code} className="card p-5 group" open={pred.risk.level === "high"}>
            <summary className="flex items-center gap-3 cursor-pointer list-none">
              <span className="font-display font-semibold">{c.code}</span>
              <span className="text-text-secondary text-sm truncate">{c.title}</span>
              <span className="ml-auto text-xs font-mono text-text-secondary whitespace-nowrap">
                Projected {pred.projection.grade.expected} ({pred.projection.grade.low}–{pred.projection.grade.high})
              </span>
              <RiskBadge level={pred.risk.level} label={pred.risk.level} />
            </summary>
            <div className="grid lg:grid-cols-2 gap-6 mt-5">
              <AssessmentTable assessments={c.assessments} />
              <ProjectionBreakdown projection={pred.projection} />
            </div>
          </details>
        );
      })}
    </div>
  );
}

function EngagementTab() {
  const { detail } = useStudentData();
  return (
    <div className="grid lg:grid-cols-2 gap-4">
      {detail.courses.map((c) => (
        <section key={c.code} className="card p-5 space-y-5">
          <p className="font-display font-semibold">
            {c.code} <span className="text-text-secondary font-normal text-sm">{c.title}</span>
          </p>
          <AttendanceMeter attendance={c.attendance} />
          <ActivitySummary activity={c.activity} />
        </section>
      ))}
    </div>
  );
}
