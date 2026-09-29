"use client";

import { Check, CheckCheck, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { useAdvisor } from "@/components/advisor/AdvisorContext";
import AlertItem from "@/components/ui/AlertItem";
import Loading, { ErrorState } from "@/components/ui/Loading";
import PageHeader from "@/components/ui/PageHeader";
import { api } from "@/lib/api";
import type { Alert } from "@/lib/types";
import { useApi } from "@/lib/useApi";

const SELECT = "card-elevated px-3 py-2 text-sm outline-none focus:border-accent-blue";

export default function AdvisorAlerts() {
  const { refresh } = useAdvisor();
  const [severity, setSeverity] = useState("");
  const [status, setStatus] = useState("open");
  const params = Object.fromEntries(Object.entries({ severity, status }).filter(([, v]) => v));
  const { data, error, loading, slow, reload } = useApi(() => api.alerts(params), [JSON.stringify(params)], {
    keepPrevious: true,
  });

  const setAlertStatus = async (a: Alert, next: Alert["status"]) => {
    await api.updateAlert(a.id, next);
    reload();
    refresh(); // sidebar badge + dashboard counts
  };

  return (
    <>
      <PageHeader title="Alerts" subtitle={data ? `${data.count} ${status || "total"} alerts` : undefined} />

      <div className="flex flex-wrap gap-3 mb-5">
        <select value={status} onChange={(e) => setStatus(e.target.value)} className={SELECT} aria-label="Status">
          <option value="open">Open</option>
          <option value="acknowledged">Acknowledged</option>
          <option value="resolved">Resolved</option>
          <option value="">All statuses</option>
        </select>
        <select value={severity} onChange={(e) => setSeverity(e.target.value)} className={SELECT} aria-label="Severity">
          <option value="">All severities</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
        </select>
      </div>

      {!data && loading && <Loading slow={slow} />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data && (
        <div className={`space-y-3 max-w-4xl ${loading ? "opacity-60" : ""}`}>
          {data.alerts.map((a) => (
            <div key={a.id} className="flex gap-3 items-start">
              <div className="flex-1 min-w-0">
                <AlertItem alert={a} showStudent />
              </div>
              <div className="flex flex-col gap-1.5 shrink-0 pt-1">
                <Link href={`/advisor/students/${a.student_id}`} className="btn-ghost px-3 py-1.5 text-xs">
                  View student
                </Link>
                {a.status === "open" && (
                  <button onClick={() => setAlertStatus(a, "acknowledged")} className="btn-ghost px-3 py-1.5 text-xs">
                    <Check size={13} /> Acknowledge
                  </button>
                )}
                {a.status !== "resolved" && (
                  <button onClick={() => setAlertStatus(a, "resolved")} className="btn-ghost px-3 py-1.5 text-xs">
                    <CheckCheck size={13} /> Resolve
                  </button>
                )}
                {a.status !== "open" && (
                  <button onClick={() => setAlertStatus(a, "open")} className="btn-ghost px-3 py-1.5 text-xs">
                    <RotateCcw size={13} /> Reopen
                  </button>
                )}
              </div>
            </div>
          ))}
          {data.count === 0 && <p className="text-text-secondary text-sm">No alerts match.</p>}
        </div>
      )}
    </>
  );
}
