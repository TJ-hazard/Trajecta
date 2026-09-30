// Shared helpers for presenting alerts compactly: type metadata, short chip text,
// per-course detail chips and grouping by student (most urgent first).

import { CalendarX, Clock, GraduationCap, TrendingUp, type LucideIcon } from "lucide-react";

import type { Alert, StudentSummary } from "./types";

export type AlertType = Alert["type"];

export const ALERT_TYPES: { type: AlertType; label: string; dot: string; icon: LucideIcon }[] = [
  { type: "model_risk", label: "Course risk", dot: "bg-risk-high", icon: TrendingUp },
  { type: "attendance", label: "Attendance", dot: "bg-risk-medium", icon: CalendarX },
  { type: "low_cgpa", label: "Low CGPA", dot: "bg-plum", icon: GraduationCap },
  { type: "inactivity", label: "Inactivity", dot: "bg-teal", icon: Clock },
];

export const ALERT_ICON = Object.fromEntries(ALERT_TYPES.map((t) => [t.type, t.icon])) as Record<AlertType, LucideIcon>;
const TYPE_ORDER = Object.fromEntries(ALERT_TYPES.map((t, i) => [t.type, i])) as Record<AlertType, number>;

/** Alerts in the same order as the filter pills. */
export const byTypeOrder = (a: Alert, b: Alert) => TYPE_ORDER[a.type] - TYPE_ORDER[b.type];

const numbers = (text: string, re: RegExp) => [...text.matchAll(re)].map((m) => Number(m[1]));

/**
 * One short phrase per alert, e.g. "7 courses at risk", "Attendance 57%", "Inactive 30 days".
 * Numbers are read from the alert message; if its wording changes, the alert title is used instead.
 */
export function chipText(a: Alert, s: StudentSummary): string {
  switch (a.type) {
    case "model_risk":
      return a.course_code ? `At risk in ${a.course_code}` : `${s.overall_risk.courses_at_risk} courses at risk`;
    case "attendance": {
      const rates = numbers(a.message, /\((\d+)%\)/g); // lowest attendance across courses
      return rates.length ? `Attendance ${Math.min(...rates)}%` : a.title;
    }
    case "inactivity": {
      const days = numbers(a.message, /(\d+) days/g); // longest gap
      return days.length ? `Inactive ${Math.max(...days)} days` : a.title;
    }
    case "low_cgpa":
      return s.prior_cgpa != null ? `CGPA ${s.prior_cgpa.toFixed(2)}` : a.title;
  }
}

/** Per-course details from an alert message, worst first, e.g. ["CSC 309 99%", "CSC 301 99%"]. */
export function courseDetails(a: Alert): string[] {
  const pairs = (re: RegExp, worstFirst: (x: number, y: number) => number, fmt: (v: number) => string) =>
    [...a.message.matchAll(re)]
      .map((m) => ({ code: m[1], v: Number(m[2]) }))
      .sort((x, y) => worstFirst(x.v, y.v))
      .map((p) => `${p.code} ${fmt(p.v)}`);
  const code = "([A-Z]{3} \\d{3})";
  switch (a.type) {
    case "model_risk":
      return pairs(new RegExp(`${code} \\((\\d+)%\\)`, "g"), (x, y) => y - x, (v) => `${v}%`);
    case "attendance":
      return pairs(new RegExp(`${code}: \\d+/\\d+ classes \\((\\d+)%\\)`, "g"), (x, y) => x - y, (v) => `${v}%`);
    case "inactivity":
      return pairs(new RegExp(`${code}: (\\d+) days`, "g"), (x, y) => y - x, (v) => `${v} days`);
    default:
      return [];
  }
}

export interface StudentAlerts {
  student: StudentSummary;
  alerts: Alert[];
}

/** Group alerts by student; most urgent first (highest course risk, then most high-severity alerts). */
export function groupByStudent(alerts: Alert[], students: StudentSummary[]): StudentAlerts[] {
  const byId = new Map(students.map((s) => [s.id, s]));
  const grouped = new Map<string, Alert[]>();
  for (const a of alerts) grouped.set(a.student_id, [...(grouped.get(a.student_id) ?? []), a]);
  const highs = (g: StudentAlerts) => g.alerts.filter((x) => x.severity === "high").length;
  return [...grouped.entries()]
    .filter(([id]) => byId.has(id))
    .map(([id, list]) => ({ student: byId.get(id)!, alerts: list.toSorted(byTypeOrder) }))
    .sort(
      (a, b) =>
        b.student.overall_risk.highest_probability - a.student.overall_risk.highest_probability || highs(b) - highs(a),
    );
}

export const initials = (name: string) =>
  name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("");
