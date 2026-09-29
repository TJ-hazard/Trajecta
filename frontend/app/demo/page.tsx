"use client";

import { ArrowRight, ChevronRight, GraduationCap, Search, Users } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { useDemo } from "@/components/demo/DemoProvider";
import Loading, { ErrorState } from "@/components/ui/Loading";
import Logo from "@/components/ui/Logo";
import RiskBadge from "@/components/ui/RiskBadge";
import { api } from "@/lib/api";
import { cgpa } from "@/lib/format";
import { useApi } from "@/lib/useApi";

export default function DemoPicker() {
  const router = useRouter();
  const { start } = useDemo();
  const personas = useApi(() => api.personas());
  const [browseAll, setBrowseAll] = useState(false);

  const asStudent = (id: string, name: string) => {
    start({ role: "student", studentId: id, name });
    router.push(`/student/${id}`);
  };
  const asAdvisor = (name: string) => {
    start({ role: "advisor", name });
    router.push("/advisor");
  };

  return (
    <div className="min-h-screen">
      <header className="max-w-6xl mx-auto px-4 h-16 flex items-center">
        <Logo />
        <Link href="/" className="ml-auto text-sm text-text-secondary hover:text-text-primary">
          ← Back to home
        </Link>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-12">
        <p className="section-eyebrow mb-3">Demo</p>
        <h1 className="section-title">Choose how to explore Acadex</h1>
        <p className="text-text-secondary mt-3 max-w-2xl">
          It&apos;s week 8 of the First Semester. Every prediction you see is made live by the model from the sample
          students&apos; records. No sign-in needed. Changes you make can be reset any time.
        </p>

        {personas.loading && <Loading slow={personas.slow} label="Waking up the demo" />}
        {personas.error && <ErrorState message={personas.error} onRetry={personas.reload} />}

        {personas.data && (
          <div className="grid lg:grid-cols-[1.4fr_1fr] gap-6 mt-10">
            <section className="card p-6">
              <h2 className="flex items-center gap-2 font-display font-semibold text-lg">
                <GraduationCap size={20} className="text-accent-blue" /> Student view
              </h2>
              <p className="text-text-secondary text-sm mt-1">
                See one student&apos;s risk in each course, why, and what would change it.
              </p>
              <ul className="mt-5 space-y-3">
                {personas.data.students.map((s) => (
                  <li key={s.id}>
                    <button
                      onClick={() => asStudent(s.id, s.name)}
                      className="w-full text-left card-elevated p-4 flex items-center gap-4 hover:border-accent-blue transition-colors group"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="font-display font-semibold">
                          {s.name} <span className="text-text-muted font-mono text-xs">{s.level} Level</span>
                        </p>
                        <p className="text-text-secondary text-sm mt-0.5">{s.blurb}</p>
                      </div>
                      <RiskBadge level={s.overall_risk} />
                      <ChevronRight size={18} className="text-text-muted group-hover:text-accent-blue" />
                    </button>
                  </li>
                ))}
              </ul>
              <button
                onClick={() => setBrowseAll((v) => !v)}
                className="mt-4 text-sm text-accent-blue hover:underline"
              >
                {browseAll ? "Hide the full list" : "or browse all 30 students"}
              </button>
              {browseAll && <AllStudents onPick={asStudent} />}
            </section>

            <section className="card p-6 h-fit">
              <h2 className="flex items-center gap-2 font-display font-semibold text-lg">
                <Users size={20} className="text-accent-cyan" /> Advisor view
              </h2>
              <p className="text-text-secondary text-sm mt-1">
                Oversee all 30 students, work through alerts and record support.
              </p>
              <div className="card-elevated p-4 mt-5">
                <p className="font-display font-semibold">{personas.data.advisor.name}</p>
                <p className="text-text-secondary text-sm">
                  {personas.data.advisor.title}, {personas.data.advisor.department} · 30 students
                </p>
              </div>
              <button onClick={() => asAdvisor(personas.data!.advisor.name)} className="btn-primary w-full mt-5 py-3">
                Continue as advisor <ArrowRight size={16} />
              </button>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}

function AllStudents({ onPick }: { onPick: (id: string, name: string) => void }) {
  const [query, setQuery] = useState("");
  const list = useApi(() => api.students({ sort: "name" }));
  const rows = (list.data?.students ?? []).filter((s) =>
    `${s.name} ${s.matric_no}`.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <div className="mt-4">
      <label className="flex items-center gap-2 card-elevated px-3 py-2">
        <Search size={15} className="text-text-muted" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name or matric number"
          className="bg-transparent outline-none text-sm w-full placeholder:text-text-muted"
        />
      </label>
      {list.loading && <Loading slow={list.slow} />}
      {list.error && <ErrorState message={list.error} onRetry={list.reload} />}
      <ul className="mt-2 max-h-80 overflow-y-auto divide-y divide-bg-border">
        {rows.map((s) => (
          <li key={s.id}>
            <button
              onClick={() => onPick(s.id, s.name)}
              className="w-full flex items-center gap-3 px-2 py-2.5 text-left hover:bg-bg-elevated rounded-lg"
            >
              <span className="flex-1 text-sm">
                {s.name} <span className="text-text-muted font-mono text-xs">{s.matric_no}</span>
              </span>
              <span className="text-xs text-text-secondary font-mono">CGPA {cgpa(s.prior_cgpa)}</span>
              <RiskBadge level={s.overall_risk.level} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
