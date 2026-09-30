"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import Loading, { ErrorState } from "@/components/ui/Loading";
import { ALERT_ICON, ALERT_TYPES, chipText, groupByStudent, initials, type AlertType } from "@/lib/alerts";
import { api } from "@/lib/api";
import { pct } from "@/lib/format";
import { useApi } from "@/lib/useApi";

const AVATAR = ["bg-risk-high", "bg-plum", "bg-navy", "bg-green", "bg-risk-medium"];
const SHOW = 5;

export default function AttentionList() {
  const [filter, setFilter] = useState<AlertType | "all">("all");
  const { data, error, loading, slow, reload } = useApi(() =>
    Promise.all([api.alerts({ status: "open" }), api.students()]),
  );

  const groups = useMemo(() => (data ? groupByStudent(data[0].alerts, data[1].students) : []), [data]);

  if (loading && !data) return <div className="card"><Loading slow={slow} label="Loading alerts" /></div>;
  if (error || !data) return <ErrorState message={error ?? "Could not load alerts"} onRetry={reload} />;

  const allAlerts = data[0].alerts;
  const counts = Object.fromEntries(ALERT_TYPES.map((t) => [t.type, allAlerts.filter((a) => a.type === t.type).length]));
  const matching = filter === "all" ? groups : groups.filter((g) => g.alerts.some((a) => a.type === filter));
  const shown = matching.slice(0, SHOW);

  return (
    <section className="card mt-6 overflow-hidden">
      <div className="flex flex-wrap items-end justify-between gap-4 px-[22px] pt-5">
        <div>
          <h2 className="font-serif font-bold text-[22px]">Needs your attention</h2>
          <p className="text-ink-2 text-[13px] mt-0.5">
            {groups.length} students have open alerts · most urgent first
          </p>
        </div>
        <Link href="/advisor/alerts" className="text-[13.5px] font-semibold text-green hover:text-green-dark">
          View all {allAlerts.length} alerts →
        </Link>
      </div>

      <div className="flex flex-wrap gap-2 px-[22px] py-4 border-b border-line" role="group" aria-label="Filter by alert type">
        <FilterPill active={filter === "all"} onClick={() => setFilter("all")} label="All" count={allAlerts.length} />
        {ALERT_TYPES.map((t) => (
          <FilterPill
            key={t.type}
            active={filter === t.type}
            onClick={() => setFilter(t.type)}
            label={t.label}
            count={counts[t.type]}
            dot={t.dot}
          />
        ))}
      </div>

      {shown.length === 0 && <p className="px-[22px] py-8 text-center text-sm text-ink-2">No open alerts of this type.</p>}

      <ul>
        {shown.map(({ student: s, alerts }, i) => {
          const visible = filter === "all" ? alerts : alerts.filter((a) => a.type === filter);
          return (
            <li
              key={s.id}
              className="grid grid-cols-[1fr_auto] md:grid-cols-[28px_minmax(180px,230px)_1fr_110px_96px] gap-x-4 gap-y-2 items-center px-[22px] py-3.5 border-b border-line last:border-b-0 hover:bg-[#FBF8F2]"
            >
              <span className="hidden md:block font-serif font-bold text-ink-3 text-[15px]">{i + 1}</span>
              <div className="flex items-center gap-3 min-w-0">
                <span className={`w-9 h-9 rounded-full text-white flex items-center justify-center text-[12.5px] font-bold shrink-0 ${AVATAR[i % AVATAR.length]}`}>
                  {initials(s.name)}
                </span>
                <div className="min-w-0">
                  <Link href={`/advisor/students/${s.id}`} className="block text-[14.5px] font-semibold truncate hover:text-green">
                    {s.name}
                  </Link>
                  <p className="text-ink-3 text-xs">{s.level} Level</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5 col-span-2 md:col-span-1 order-3 md:order-none">
                {visible.map((a) => {
                  const Icon = ALERT_ICON[a.type];
                  return (
                    <span
                      key={a.id}
                      title={a.message}
                      className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-[7px] whitespace-nowrap ${
                        a.severity === "high" ? "bg-risk-high-soft text-risk-high" : "bg-risk-medium-soft text-risk-medium"
                      }`}
                    >
                      <Icon size={13} />
                      {chipText(a, s)}
                    </span>
                  );
                })}
              </div>
              <div className="text-right">
                <b className="block font-serif text-[22px] font-bold leading-tight text-risk-high">
                  {pct(s.overall_risk.highest_probability)}
                </b>
                <span className="text-ink-3 text-[11.5px]">highest · {s.overall_risk.highest_course}</span>
              </div>
              <Link
                href={`/advisor/students/${s.id}`}
                className="hidden md:inline-flex justify-self-end text-[13px] font-semibold text-green border border-line-strong rounded-lg px-3 py-[7px] hover:border-green whitespace-nowrap"
              >
                Review →
              </Link>
            </li>
          );
        })}
      </ul>

      <div className="flex justify-between px-[22px] py-3 bg-sand border-t border-line text-[12.5px] text-ink-2">
        <span>
          Showing {shown.length} of {matching.length} students
        </span>
        <Link href="/advisor/students" className="font-semibold text-green hover:text-green-dark">
          See all students →
        </Link>
      </div>
    </section>
  );
}

function FilterPill(props: { active: boolean; onClick: () => void; label: string; count: number; dot?: string }) {
  return (
    <button
      onClick={props.onClick}
      aria-pressed={props.active}
      className={`inline-flex items-center gap-[7px] text-[12.5px] px-3 py-1.5 rounded-full border transition-colors ${
        props.active ? "bg-ink border-ink text-white" : "bg-surface border-line-strong text-ink-2 hover:border-ink-3"
      }`}
    >
      {props.dot && <span className={`w-2 h-2 rounded-full ${props.dot}`} />}
      {props.label}
      <b className={props.active ? "text-white" : "text-ink"}>{props.count}</b>
    </button>
  );
}
