import type { RiskLevel } from "./types";

export const pct = (x: number, digits = 0) => `${(x * 100).toFixed(digits)}%`;

export const cgpa = (x: number | null | undefined) => (x == null ? "—" : x.toFixed(2));

export const riskText: Record<RiskLevel, string> = {
  low: "text-risk-low",
  medium: "text-risk-medium",
  high: "text-risk-high",
};

export const riskHex: Record<RiskLevel, string> = {
  low: "#2B7A78",
  medium: "#B7791F",
  high: "#B42318",
};

// Plain-English names for the model's inputs
export const FEATURE_LABELS: Record<string, string> = {
  progress: "Point in the semester",
  score_avg: "Average coursework score",
  score_min: "Lowest coursework score",
  score_last: "Most recent coursework score",
  submission_rate: "Coursework submitted",
  late_rate: "Late submissions",
  clicks_rel: "Online activity vs. class",
  recent_clicks_rel: "Recent online activity",
  active_day_rate: "Days active online",
  days_since_active: "Days since last online activity",
  forum_active: "Forum participation",
  prev_attempts: "Previous attempts at the course",
  credit_load_rel: "Credit load",
  course_pass_rate: "Course's historical pass rate",
};
