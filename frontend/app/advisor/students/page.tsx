"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import Loading, { ErrorState } from "@/components/ui/Loading";
import PageHeader from "@/components/ui/PageHeader";
import RiskBadge from "@/components/ui/RiskBadge";
import { api } from "@/lib/api";
import { cgpa, pct } from "@/lib/format";
import { useApi } from "@/lib/useApi";

const SELECT = "card-elevated px-3 py-2 text-sm outline-none focus:border-accent-blue";

export default function AdvisorStudents() {
  const [search, setSearch] = useState("");
  const [risk, setRisk] = useState("");
  const [level, setLevel] = useState("");
  const [sort, setSort] = useState("risk");

  const params = Object.fromEntries(
    Object.entries({ risk, level, sort, search: search.trim() }).filter(([, v]) => v),
  );
  const { data, error, loading, slow, reload } = useApi(() => api.students(params), [JSON.stringify(params)], {
    keepPrevious: true,
  });

  return (
    <>
      <PageHeader title="Students" subtitle={data ? `${data.count} students` : undefined} />

      <div className="flex flex-wrap gap-3 mb-4">
        <label className="flex items-center gap-2 card-elevated px-3 py-2 flex-1 min-w-56">
          <Search size={15} className="text-text-muted" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or matric number"
            className="bg-transparent outline-none text-sm w-full placeholder:text-text-muted"
          />
        </label>
        <select value={risk} onChange={(e) => setRisk(e.target.value)} className={SELECT} aria-label="Risk">
          <option value="">All risk levels</option>
          <option value="high">High risk</option>
          <option value="medium">Medium risk</option>
          <option value="low">Low risk</option>
        </select>
        <select value={level} onChange={(e) => setLevel(e.target.value)} className={SELECT} aria-label="Level">
          <option value="">All levels</option>
          <option value="200">200 Level</option>
          <option value="300">300 Level</option>
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} className={SELECT} aria-label="Sort">
          <option value="risk">Sort: highest risk</option>
          <option value="cgpa">Sort: lowest projected CGPA</option>
          <option value="name">Sort: name</option>
        </select>
      </div>

      {!data && loading && <Loading slow={slow} />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data && (
        <div className={`card overflow-x-auto ${loading ? "opacity-60" : ""}`}>
          <table className="w-full text-sm">
            <thead className="bg-bg-elevated text-text-secondary text-left">
              <tr>
                {["Student", "Level", "Prior CGPA", "Projected CGPA", "Courses at risk", "Open alerts", "Risk"].map(
                  (h) => (
                    <th key={h} className="font-mono text-xs uppercase tracking-wider px-4 py-3 whitespace-nowrap">
                      {h}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {data.students.map((s) => (
                <tr key={s.id} className="border-t border-bg-border hover:bg-bg-elevated/60">
                  <td className="px-4 py-3">
                    <Link href={`/advisor/students/${s.id}`} className="hover:text-accent-blue">
                      {s.name}
                      <span className="block text-text-muted font-mono text-xs">{s.matric_no}</span>
                    </Link>
                  </td>
                  <td className="px-4 py-3 font-mono">{s.level}</td>
                  <td className="px-4 py-3 font-mono">{cgpa(s.prior_cgpa)}</td>
                  <td className="px-4 py-3 font-mono whitespace-nowrap">
                    {cgpa(s.projected_cgpa.expected)}{" "}
                    <span className="text-text-muted text-xs">
                      ({cgpa(s.projected_cgpa.low)}–{cgpa(s.projected_cgpa.high)})
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono">
                    {s.overall_risk.courses_at_risk}
                    {s.overall_risk.highest_course && (
                      <span className="text-text-muted text-xs">
                        {" "}
                        · {s.overall_risk.highest_course} {pct(s.overall_risk.highest_probability)}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 font-mono">
                    {s.open_alerts}
                    {s.high_alerts > 0 && <span className="text-risk-high text-xs"> ({s.high_alerts} high)</span>}
                  </td>
                  <td className="px-4 py-3">
                    <RiskBadge level={s.overall_risk.level} label={s.overall_risk.level} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {data.count === 0 && <p className="text-center text-text-secondary text-sm py-10">No students match.</p>}
        </div>
      )}
    </>
  );
}
