"use client";

import { ArrowRight, LoaderCircle, RotateCcw } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import RiskBadge from "@/components/ui/RiskBadge";
import { api } from "@/lib/api";
import { cgpa, pct } from "@/lib/format";
import type { CourseChange, CourseDetail, WhatIfResponse } from "@/lib/types";
import { useStudentData } from "./StudentDataProvider";

interface CourseEdits {
  scores: Record<string, number>; // assessment id -> hypothetical marks
  attendance?: number;
  clicks?: number;
  forum?: boolean;
}

const RECENT_WEEKS = 2;

function defaults(course: CourseDetail) {
  const recent = course.activity.weekly_clicks.slice(-RECENT_WEEKS);
  return {
    attendance: Math.round(course.attendance.rate),
    clicks: Math.round(recent.reduce((a, b) => a + b, 0) / Math.max(1, recent.length)),
    forum: course.activity.forum_posts > 0,
  };
}

function toChange(course: CourseDetail, e: CourseEdits | undefined): CourseChange | null {
  if (!e) return null;
  const d = defaults(course);
  const change: CourseChange = { code: course.code };
  if (Object.keys(e.scores).length) change.assessment_scores = e.scores;
  if (e.attendance !== undefined && e.attendance !== d.attendance) change.attendance_rate = e.attendance;
  if (e.clicks !== undefined && e.clicks !== d.clicks) change.recent_weekly_clicks = e.clicks;
  if (e.forum !== undefined && e.forum !== d.forum) change.forum_active = e.forum;
  return Object.keys(change).length > 1 ? change : null;
}

export default function WhatIfPanel() {
  const { id, detail, prediction } = useStudentData();
  // Highest-risk courses first
  const courses = useMemo(() => {
    const risk = Object.fromEntries(prediction.courses.map((c) => [c.code, c.risk.probability]));
    return [...detail.courses].sort((a, b) => risk[b.code] - risk[a.code]);
  }, [detail, prediction]);

  const [selected, setSelected] = useState(courses[0]?.code);
  const [edits, setEdits] = useState<Record<string, CourseEdits>>({});
  const [result, setResult] = useState<{ key: string; data: WhatIfResponse | null; error: string | null }>({
    key: "[]",
    data: null,
    error: null,
  });

  const changes = useMemo(
    () => courses.map((c) => toChange(c, edits[c.code])).filter((c): c is CourseChange => c !== null),
    [courses, edits],
  );
  const key = JSON.stringify(changes);

  // Debounced live recalculation
  useEffect(() => {
    if (!changes.length) return;
    const ctrl = new AbortController();
    const timer = setTimeout(() => {
      api
        .whatif(id, changes, ctrl.signal)
        .then((data) => setResult({ key, data, error: null }))
        .catch((e: Error) => e.name !== "AbortError" && setResult({ key, data: null, error: e.message }));
    }, 350);
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, id]);

  const course = courses.find((c) => c.code === selected);
  if (!course) return null;
  const d = defaults(course);
  const e = edits[course.code] ?? { scores: {} };
  const update = (patch: Partial<CourseEdits>) =>
    setEdits((prev) => ({ ...prev, [course.code]: { ...(prev[course.code] ?? { scores: {} }), ...patch } }));

  const current = result.key === key && changes.length > 0;
  const pending = changes.length > 0 && !current;
  const editable = course.assessments.filter((a) => a.status === "missed" || a.status === "upcoming");
  const maxClicks = Math.max(3 * course.activity.class_median_weekly_clicks, d.clicks);

  return (
    <div className="grid lg:grid-cols-[1.2fr_1fr] gap-6">
      {/* Controls */}
      <section className="card p-5">
        <div className="flex flex-wrap gap-2">
          {courses.map((c) => (
            <button
              key={c.code}
              onClick={() => setSelected(c.code)}
              className={`px-3 py-1.5 rounded-lg text-sm border transition-colors ${
                c.code === selected
                  ? "border-accent-blue text-accent-blue bg-accent-blue/10"
                  : "border-bg-border text-text-secondary hover:text-text-primary"
              }`}
            >
              {c.code}
              {changes.some((ch) => ch.code === c.code) && <span className="ml-1.5 text-accent-cyan">•</span>}
            </button>
          ))}
        </div>

        <h3 className="font-display font-semibold mt-6">Coursework</h3>
        {editable.length === 0 && <p className="text-sm text-text-secondary mt-2">All coursework is submitted.</p>}
        <ul className="mt-3 space-y-4">
          {editable.map((a) => {
            const value = e.scores[a.id];
            const on = value !== undefined;
            return (
              <li key={a.id}>
                <label className="flex items-center justify-between gap-3 text-sm">
                  <span className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={on}
                      onChange={(ev) => {
                        const rest = Object.fromEntries(Object.entries(e.scores).filter(([k]) => k !== a.id));
                        // Start a newly included item at 70% of its marks
                        update({ scores: ev.target.checked ? { ...rest, [a.id]: Math.round(a.max * 1.4) / 2 } : rest });
                      }}
                      className="accent-accent-blue"
                    />
                    {a.name}
                    <span className={`text-xs ${a.status === "missed" ? "text-risk-high" : "text-text-muted"}`}>
                      {a.status === "missed" ? `missed (due week ${a.due_week})` : `due week ${a.due_week}`}
                    </span>
                  </span>
                  <span className="font-mono text-xs">{on ? `${value}/${a.max}` : "—"}</span>
                </label>
                {on && (
                  <input
                    type="range"
                    min={0}
                    max={a.max}
                    step={0.5}
                    value={value}
                    onChange={(ev) => update({ scores: { ...e.scores, [a.id]: Number(ev.target.value) } })}
                    className="w-full mt-2 accent-accent-blue"
                  />
                )}
              </li>
            );
          })}
        </ul>
        {editable.some((a) => a.status === "upcoming") && (
          <p className="text-xs text-text-muted mt-3">
            Upcoming work only changes the grade projection; the risk model only sees what has happened so far.
          </p>
        )}

        <h3 className="font-display font-semibold mt-6">Attendance</h3>
        <Slider
          value={e.attendance ?? d.attendance}
          min={0}
          max={100}
          format={(v) => `${v}%`}
          baseline={`now ${d.attendance}%`}
          onChange={(v) => update({ attendance: v })}
        />
        <p className="text-xs text-text-muted mt-1">Attendance drives alerts; it is not a model input.</p>

        <h3 className="font-display font-semibold mt-6">Online activity (last {RECENT_WEEKS} weeks, per week)</h3>
        <Slider
          value={e.clicks ?? d.clicks}
          min={0}
          max={maxClicks}
          format={(v) => `${v} (${pct(v / course.activity.class_median_weekly_clicks)} of class median)`}
          baseline={`now ${d.clicks}`}
          onChange={(v) => update({ clicks: v })}
        />

        <label className="flex items-center gap-2 text-sm mt-6">
          <input
            type="checkbox"
            checked={e.forum ?? d.forum}
            onChange={(ev) => update({ forum: ev.target.checked })}
            className="accent-accent-blue"
          />
          Takes part in the course forum
        </label>

        <button
          onClick={() => setEdits({})}
          disabled={!changes.length}
          className="btn-ghost mt-6 disabled:opacity-40"
        >
          <RotateCcw size={14} /> Reset all changes
        </button>
      </section>

      {/* Results */}
      <section className="card p-5 h-fit lg:sticky lg:top-6">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-semibold">Result</h3>
          {pending && <LoaderCircle size={16} className="animate-spin text-accent-blue" />}
        </div>
        {!changes.length && (
          <p className="text-sm text-text-secondary mt-3">
            Adjust coursework, attendance or online activity on the left to see how the prediction and projected
            grades would change.
          </p>
        )}
        {current && result.error && <p className="text-sm text-risk-high mt-3">{result.error}</p>}
        {result.data && changes.length > 0 && (
          <div className={pending ? "opacity-60 transition-opacity" : ""}>
            <ul className="mt-4 space-y-4">
              {result.data.changes.courses
                .filter((c) => changes.some((ch) => ch.code === c.code))
                .map((c) => (
                  <li key={c.code} className="card-elevated p-4">
                    <p className="font-display font-semibold">{c.code}</p>
                    <div className="flex items-center gap-2 mt-2 text-sm">
                      <span className="text-text-secondary w-24">Risk</span>
                      <span className="font-mono">{pct(c.risk_before)}</span>
                      <ArrowRight size={14} className="text-text-muted" />
                      <span className="font-mono font-semibold">{pct(c.risk_after)}</span>
                      <RiskBadge level={c.level_after} label={c.level_after} />
                    </div>
                    <div className="flex items-center gap-2 mt-2 text-sm">
                      <span className="text-text-secondary w-24">Grade</span>
                      <span className="font-mono">
                        {c.grade_before} ({c.score_before.toFixed(0)})
                      </span>
                      <ArrowRight size={14} className="text-text-muted" />
                      <span className="font-mono font-semibold">
                        {c.grade_after} ({c.score_after.toFixed(0)})
                      </span>
                    </div>
                  </li>
                ))}
            </ul>
            <dl className="grid grid-cols-2 gap-3 mt-4">
              <Delta label="Semester GPA" before={result.data.changes.gpa_before} after={result.data.changes.gpa_after} />
              <Delta label="CGPA" before={result.data.changes.cgpa_before} after={result.data.changes.cgpa_after} />
            </dl>
            <AfterReasons data={result.data} code={selected} />
          </div>
        )}
      </section>
    </div>
  );
}

function Slider(props: {
  value: number;
  min: number;
  max: number;
  baseline: string;
  format: (v: number) => string;
  onChange: (v: number) => void;
}) {
  return (
    <div className="mt-2">
      <div className="flex justify-between text-sm">
        <span className="font-mono">{props.format(props.value)}</span>
        <span className="text-text-muted text-xs">{props.baseline}</span>
      </div>
      <input
        type="range"
        min={props.min}
        max={props.max}
        value={props.value}
        onChange={(ev) => props.onChange(Number(ev.target.value))}
        className="w-full mt-2 accent-accent-blue"
      />
    </div>
  );
}

function Delta({ label, before, after }: { label: string; before: number; after: number }) {
  const diff = after - before;
  return (
    <div className="card-elevated p-3">
      <dt className="text-text-muted text-[11px] font-mono uppercase tracking-wider">{label}</dt>
      <dd className="font-mono mt-1">
        {cgpa(before)} → <span className="font-semibold">{cgpa(after)}</span>{" "}
        <span className={diff > 0 ? "text-risk-low" : diff < 0 ? "text-risk-high" : "text-text-muted"}>
          ({diff >= 0 ? "+" : ""}
          {diff.toFixed(2)})
        </span>
      </dd>
    </div>
  );
}

function AfterReasons({ data, code }: { data: WhatIfResponse; code?: string }) {
  const c = data.after.courses.find((x) => x.code === code);
  if (!c || !c.risk.reasons.length) return null;
  return (
    <div className="mt-4">
      <p className="stat-label mb-2">Still raising risk in {c.code}</p>
      <ul className="space-y-1.5">
        {c.risk.reasons.map((r) => (
          <li key={r.feature} className="text-sm flex gap-2">
            <span className="text-risk-high text-xs mt-0.5">▲</span>
            {r.text}
          </li>
        ))}
      </ul>
    </div>
  );
}
