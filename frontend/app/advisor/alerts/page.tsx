"use client";

import { Check, CheckCheck, ChevronDown, RotateCcw, Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { useAdvisor } from "@/components/advisor/AdvisorContext";
import Loading, { ErrorState } from "@/components/ui/Loading";
import PageHeader from "@/components/ui/PageHeader";
import {
  ALERT_ICON,
  ALERT_TYPES,
  chipText,
  courseDetails,
  groupByStudent,
  initials,
  type AlertType,
  type StudentAlerts,
} from "@/lib/alerts";
import { api } from "@/lib/api";
import { pct } from "@/lib/format";
import type { Alert } from "@/lib/types";
import { useApi } from "@/lib/useApi";

type Status = Alert["status"];
const STATUSES: { value: Status; label: string }[] = [
  { value: "open", label: "Open" },
  { value: "acknowledged", label: "Acknowledged" },
  { value: "resolved", label: "Resolved" },
];
const AVATAR = ["bg-risk-high", "bg-plum", "bg-navy", "bg-green", "bg-risk-medium", "bg-teal"];
const MAX_DETAILS = 3;

export default function AdviserAlerts() {
  const { refresh } = useAdvisor();
  const [status, setStatus] = useState<Status>("open");
  const [type, setType] = useState<AlertType | "all">("all");
  const [severity, setSeverity] = useState<"all" | "high" | "medium">("all");
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState<Set<string> | null>(null); // null = default (first group open)
  const [busy, setBusy] = useState<string | null>(null);

  // All alerts (every status) are loaded once and filtered here, so tab counts are always accurate
  const { data, error, loading, slow, reload } = useApi(() => Promise.all([api.alerts(), api.students()]), [], {
    keepPrevious: true,
  });

  const all = data?.[0].alerts ?? [];
  const inStatus = all.filter((a) => a.status === status);
  const filtered = inStatus.filter(
    (a) =>
      (type === "all" || a.type === type) &&
      (severity === "all" || a.severity === severity) &&
      a.student_name.toLowerCase().includes(search.trim().toLowerCase()),
  );
  const groups = data ? groupByStudent(filtered, data[1].students) : [];

  const isOpen = (id: string, i: number) => (expanded ? expanded.has(id) : i === 0);
  const toggle = (id: string) =>
    setExpanded((prev) => {
      const next = new Set(prev ?? (groups[0] ? [groups[0].student.id] : []));
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const update = async (key: string, alerts: Alert[], next: Status) => {
    setBusy(key);
    try {
      await Promise.all(alerts.map((a) => api.updateAlert(a.id, next)));
      reload();
      refresh(); // sidebar badge + dashboard counts
    } finally {
      setBusy(null);
    }
  };

  if (!data && loading) return <Loading slow={slow} label="Loading alerts" />;
  if (error && !data) return <ErrorState message={error} onRetry={reload} />;

  const count = (s: Status) => all.filter((a) => a.status === s).length;
  const typeCount = (t: AlertType) => inStatus.filter((a) => a.type === t).length;

  return (
    <>
      <PageHeader
        eyebrow="Needs attention"
        title={
          <>
            Alerts, <em className="accent-italic">by priority</em>
          </>
        }
        subtitle={`${filtered.length} ${status} alert${filtered.length === 1 ? "" : "s"} across ${groups.length} student${groups.length === 1 ? "" : "s"} · most urgent first`}
      />

      {/* Status tabs + search */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line mb-4">
        <div className="flex gap-1" role="tablist" aria-label="Alert status">
          {STATUSES.map((s) => (
            <button
              key={s.value}
              role="tab"
              aria-selected={status === s.value}
              onClick={() => setStatus(s.value)}
              className={`px-3 md:px-4 py-2.5 text-sm whitespace-nowrap border-b-2 -mb-px transition-colors ${
                status === s.value
                  ? "border-green text-green-dark font-semibold"
                  : "border-transparent text-ink-2 hover:text-ink"
              }`}
            >
              {s.label} <span className="ml-1 text-xs text-ink-3">{count(s.value)}</span>
            </button>
          ))}
        </div>
        <label className="field !w-64 !py-0 flex items-center gap-2 mb-2">
          <Search size={15} className="text-ink-3" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search student"
            className="bg-transparent outline-none text-sm w-full py-2 placeholder:text-ink-3"
          />
        </label>
      </div>

      {/* Type pills + severity */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by alert type">
          <Pill active={type === "all"} onClick={() => setType("all")} label="All" count={inStatus.length} />
          {ALERT_TYPES.map((t) => (
            <Pill
              key={t.type}
              active={type === t.type}
              onClick={() => setType(t.type)}
              label={t.label}
              count={typeCount(t.type)}
              dot={t.dot}
            />
          ))}
        </div>
        <div className="inline-flex rounded-lg border border-line-strong bg-surface p-0.5 text-[12.5px]" role="group" aria-label="Severity">
          {(["all", "high", "medium"] as const).map((sv) => (
            <button
              key={sv}
              onClick={() => setSeverity(sv)}
              aria-pressed={severity === sv}
              className={`px-3 py-1.5 rounded-md capitalize ${severity === sv ? "bg-ink text-white" : "text-ink-2 hover:text-ink"}`}
            >
              {sv}
            </button>
          ))}
        </div>
      </div>

      {groups.length === 0 ? (
        <div className="card p-10 text-center">
          <p className="font-serif font-bold text-lg">No {status} alerts match</p>
          <p className="text-ink-2 text-sm mt-1">Try a different filter or status.</p>
        </div>
      ) : (
        <div className={`card overflow-hidden ${loading ? "opacity-70" : ""}`}>
          {groups.map((g, i) => (
            <StudentGroup
              key={g.student.id}
              group={g}
              index={i}
              open={isOpen(g.student.id, i)}
              onToggle={() => toggle(g.student.id)}
              status={status}
              busy={busy}
              onUpdate={update}
            />
          ))}
        </div>
      )}
    </>
  );
}

function StudentGroup(props: {
  group: StudentAlerts;
  index: number;
  open: boolean;
  onToggle: () => void;
  status: Status;
  busy: string | null;
  onUpdate: (key: string, alerts: Alert[], next: Status) => void;
}) {
  const { group, index, open, onToggle, status, busy, onUpdate } = props;
  const s = group.student;
  const groupKey = `group-${s.id}`;

  return (
    <div className="border-b border-line last:border-b-0">
      {/* Student row */}
      <div className="grid grid-cols-[auto_1fr_auto] md:grid-cols-[auto_minmax(170px,220px)_1fr_90px_auto] items-center gap-x-4 gap-y-2 px-4 md:px-5 py-3.5 hover:bg-[#FBF8F2]">
        <button
          onClick={onToggle}
          aria-expanded={open}
          aria-label={`${open ? "Hide" : "Show"} alerts for ${s.name}`}
          className="p-1 rounded-md text-ink-3 hover:text-ink hover:bg-sand"
        >
          <ChevronDown size={18} className={`transition-transform ${open ? "" : "-rotate-90"}`} />
        </button>
        <button onClick={onToggle} className="flex items-center gap-3 min-w-0 text-left">
          <span className={`w-9 h-9 rounded-full text-white flex items-center justify-center text-[12.5px] font-bold shrink-0 ${AVATAR[index % AVATAR.length]}`}>
            {initials(s.name)}
          </span>
          <span className="min-w-0">
            <span className="block text-[14.5px] font-semibold truncate">{s.name}</span>
            <span className="text-ink-3 text-xs">
              {s.level} Level · {group.alerts.length} alert{group.alerts.length === 1 ? "" : "s"}
            </span>
          </span>
        </button>
        <div className="hidden md:flex flex-wrap gap-1.5">
          {group.alerts.map((a) => {
            const Icon = ALERT_ICON[a.type];
            return (
              <span
                key={a.id}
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
        <div className="hidden md:block text-right">
          <b className="block font-serif text-xl font-bold leading-tight text-risk-high">{pct(s.overall_risk.highest_probability)}</b>
          <span className="text-ink-3 text-[11px]">{s.overall_risk.highest_course}</span>
        </div>
        <div className="flex items-center gap-2 justify-self-end">
          {status === "open" && (
            <button
              onClick={() => onUpdate(groupKey, group.alerts, "acknowledged")}
              disabled={busy === groupKey}
              className="hidden sm:inline-flex items-center gap-1.5 text-[12.5px] font-semibold border border-line-strong rounded-lg px-3 py-1.5 text-ink-2 hover:border-green hover:text-green-dark disabled:opacity-50 whitespace-nowrap"
            >
              <Check size={14} /> {busy === groupKey ? "Saving…" : "Acknowledge all"}
            </button>
          )}
          <Link
            href={`/advisor/students/${s.id}`}
            className="text-[12.5px] font-semibold text-green border border-line-strong rounded-lg px-3 py-1.5 hover:border-green whitespace-nowrap"
          >
            Review →
          </Link>
        </div>
      </div>

      {/* Individual alerts */}
      {open && (
        <ul className="bg-cream/60 border-t border-line">
          {group.alerts.map((a) => (
            <AlertLine key={a.id} alert={a} busy={busy === a.id} onUpdate={(next) => onUpdate(a.id, [a], next)} />
          ))}
        </ul>
      )}
    </div>
  );
}

function AlertLine({ alert: a, busy, onUpdate }: { alert: Alert; busy: boolean; onUpdate: (next: Status) => void }) {
  const details = courseDetails(a);
  const extra = details.length - MAX_DETAILS;
  const Icon = ALERT_ICON[a.type];

  return (
    <li className="flex flex-wrap md:flex-nowrap items-center gap-x-3 gap-y-1.5 pl-6 md:pl-[76px] pr-4 md:pr-5 py-2.5 border-b border-line/70 last:border-b-0">
      <span
        className={`w-2 h-2 rounded-full shrink-0 ${a.severity === "high" ? "bg-risk-high" : "bg-risk-medium"}`}
        title={`${a.severity} severity`}
      />
      <Icon size={15} className="text-ink-3 shrink-0" />
      <span className="text-[13.5px] font-medium flex-1 md:flex-none md:w-[230px] min-w-0">{a.title}</span>
      <span className="order-last md:order-none basis-full md:basis-auto md:flex-1 min-w-0 flex flex-wrap gap-1.5 text-[12px] pl-[39px] md:pl-0" title={a.message}>
        {details.length ? (
          <>
            {details.slice(0, MAX_DETAILS).map((d) => (
              <span key={d} className="px-2 py-0.5 rounded-md bg-surface border border-line text-ink-2 whitespace-nowrap">
                {d}
              </span>
            ))}
            {extra > 0 && <span className="px-1 py-0.5 text-ink-3 whitespace-nowrap">+{extra} more</span>}
          </>
        ) : (
          <span className="text-ink-2 truncate">{a.message}</span>
        )}
      </span>
      <span className="text-[11.5px] text-ink-3 whitespace-nowrap">Week {a.week}</span>
      <span className="flex gap-1 md:ml-0">
        {a.status === "open" && (
          <IconButton label="Acknowledge" onClick={() => onUpdate("acknowledged")} disabled={busy}>
            <Check size={15} />
          </IconButton>
        )}
        {a.status !== "resolved" && (
          <IconButton label="Resolve" onClick={() => onUpdate("resolved")} disabled={busy}>
            <CheckCheck size={15} />
          </IconButton>
        )}
        {a.status !== "open" && (
          <IconButton label="Reopen" onClick={() => onUpdate("open")} disabled={busy}>
            <RotateCcw size={14} />
          </IconButton>
        )}
      </span>
    </li>
  );
}

function IconButton(props: { label: string; onClick: () => void; disabled?: boolean; children: React.ReactNode }) {
  return (
    <button
      onClick={props.onClick}
      disabled={props.disabled}
      title={props.label}
      aria-label={props.label}
      className="w-8 h-8 rounded-lg border border-line-strong bg-surface text-ink-2 flex items-center justify-center hover:border-green hover:text-green-dark disabled:opacity-40"
    >
      {props.children}
    </button>
  );
}

function Pill(props: { active: boolean; onClick: () => void; label: string; count: number; dot?: string }) {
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
