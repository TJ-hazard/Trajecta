// Types mirroring the Trajecta FastAPI responses (backend/app).

export type RiskLevel = "low" | "medium" | "high";
export type Severity = "high" | "medium";
export type Range<T = number> = { low: T; expected: T; high: T };

export interface StudentProfile {
  id: string;
  matric_no: string;
  name: string;
  department: string;
  level: number;
  advisor_id: string;
  featured: boolean;
  blurb: string | null;
}

export interface Semester {
  session: string;
  semester: string;
  current_week: number;
  total_weeks: number;
  week?: number;
  units?: number;
}

export interface Advisor {
  id: string;
  name: string;
  title: string;
  department: string;
  email: string;
}

export interface Reason {
  feature: string;
  text: string;
  effect: "raises" | "lowers";
  impact: number;
}

export interface CourseRisk {
  probability: number;
  level: RiskLevel;
  reasons: Reason[];
  strengths: Reason[];
}

export interface CourseProjection {
  ca_earned: number;
  ca_assessed_max: number;
  ca_max: number;
  current_rate_pct: number;
  score: Range;
  grade: Range<string>;
  grade_points: Range;
}

export interface OverallRisk {
  level: RiskLevel;
  highest_probability: number;
  highest_course: string | null;
  courses_at_risk: number;
}

export interface SemesterProjection {
  gpa: Range;
  cgpa: Range;
  class: Range<string>;
}

export interface Alert {
  id: string;
  student_id: string;
  student_name: string;
  course_code: string | null;
  type: "model_risk" | "attendance" | "low_cgpa" | "inactivity";
  severity: Severity;
  title: string;
  message: string;
  week: number;
  status: "open" | "acknowledged" | "resolved";
}

export interface Assessment {
  id: string;
  name: string;
  type: string;
  max: number;
  due_week: number;
  score: number | null;
  submitted_week: number | null;
  status: "submitted" | "late" | "missed" | "upcoming";
}

export interface CourseDetail {
  code: string;
  title: string;
  units: number;
  attempt: number;
  assessments: Assessment[];
  attendance: { held: number; attended: number; rate: number };
  activity: {
    weekly_clicks: number[];
    class_median_weekly_clicks: number;
    activity_vs_class: number;
    recent_activity_vs_class: number;
    recent_weeks: number;
    days_since_active: number;
    forum_posts: number;
  };
}

export interface HistoryCourse {
  code: string;
  title: string;
  units: number;
  score: number;
  grade: string;
  grade_points: number;
}

export interface HistorySemester {
  session: string;
  semester: string;
  level: number;
  courses: HistoryCourse[];
  units: number;
  gpa: number;
  cgpa: number;
}

export interface AcademicRecord {
  semesters: HistorySemester[];
  prior_cgpa: number | null;
  prior_class: string | null;
}

export interface StudentSummary extends StudentProfile {
  prior_cgpa: number | null;
  projected_cgpa: Range;
  projected_gpa: Range;
  overall_risk: OverallRisk;
  open_alerts: number;
  high_alerts: number;
}

export interface StudentDetailResponse {
  student: StudentProfile;
  semester: Semester;
  academic_record: AcademicRecord;
  courses: CourseDetail[];
  advisor: Advisor | null;
}

export interface PredictionResponse {
  student: StudentProfile;
  semester: Semester;
  overall_risk: OverallRisk;
  projection: SemesterProjection;
  prior_cgpa: number | null;
  courses: {
    code: string;
    title: string;
    units: number;
    risk: CourseRisk;
    projection: CourseProjection;
  }[];
  alerts: Alert[];
}

export interface TimelineResponse {
  student_id: string;
  courses: {
    code: string;
    title: string;
    points: { week: number; probability: number; level: RiskLevel }[];
  }[];
}

export interface Metrics {
  n: number;
  at_risk_rate: number;
  auc: number;
  brier: number;
  recall_medium_or_high: number;
  precision_medium_or_high: number;
  recall_high: number;
  precision_high: number;
}

export interface ModelInfo {
  trained_on: string;
  version: string;
  predicts: string;
  thresholds: { medium: number; high: number };
  features: string[];
  metrics: {
    overall: Metrics;
    baseline: Metrics;
    by_snapshot_day: Record<string, Metrics>;
    calibration: { predicted: number; actual: number; n: number }[];
  };
  feature_importance: Record<string, number>;
}

export interface PersonasResponse {
  students: {
    id: string;
    name: string;
    level: number;
    blurb: string | null;
    overall_risk: RiskLevel;
  }[];
  advisor: Advisor;
}

export interface StudentListResponse {
  count: number;
  students: StudentSummary[];
}

export interface CourseChange {
  code: string;
  assessment_scores?: Record<string, number | null>;
  attendance_rate?: number;
  recent_weekly_clicks?: number;
  forum_active?: boolean;
}

export interface WhatIfResponse {
  before: FullReport;
  after: FullReport;
  changes: {
    courses: {
      code: string;
      risk_before: number;
      risk_after: number;
      level_before: RiskLevel;
      level_after: RiskLevel;
      score_before: number;
      score_after: number;
      grade_before: string;
      grade_after: string;
    }[];
    gpa_before: number;
    gpa_after: number;
    cgpa_before: number;
    cgpa_after: number;
  };
}

// Full per-student report (what-if returns this shape)
export interface FullReport {
  student: StudentProfile;
  semester: Semester;
  academic_record: AcademicRecord;
  courses: (CourseDetail & { risk: CourseRisk; projection: CourseProjection })[];
  projection: SemesterProjection;
  overall_risk: OverallRisk;
  alerts: Alert[];
}

export interface Note {
  id: string;
  student_id: string;
  author: string;
  week: number;
  text: string;
  created_at?: string;
}

export type InterventionType =
  | "meeting"
  | "tutoring_referral"
  | "counselling_referral"
  | "course_load_review"
  | "other";

export interface Intervention {
  id: string;
  student_id: string;
  week: number;
  type: InterventionType;
  title: string;
  details: string | null;
  course_code: string | null;
  scheduled_for: string | null;
  status: string;
  created_at: string;
}

export interface AlertListResponse {
  count: number;
  alerts: Alert[];
}

export interface OverviewResponse {
  advisor: Advisor;
  semester: Semester;
  totals: {
    students: number;
    by_risk: Record<RiskLevel, number>;
    open_alerts: number;
    high_alerts: number;
    average_projected_cgpa: number;
  };
  most_at_risk: StudentSummary[];
  courses: { code: string; title: string; students: number; medium: number; high: number; average_risk: number }[];
  recent_alerts: Alert[];
}
