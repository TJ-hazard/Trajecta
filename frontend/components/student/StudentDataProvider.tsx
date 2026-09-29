"use client";

import { createContext, useContext } from "react";

import Loading, { ErrorState } from "@/components/ui/Loading";
import { api } from "@/lib/api";
import type { PredictionResponse, StudentDetailResponse, TimelineResponse } from "@/lib/types";
import { useApi } from "@/lib/useApi";

export interface StudentData {
  id: string;
  prediction: PredictionResponse;
  detail: StudentDetailResponse;
  timeline: TimelineResponse;
  thresholds: { medium: number; high: number };
  reload: () => void;
}

const StudentDataContext = createContext<StudentData | null>(null);

/** Loads everything about one student once; used by the student view and the advisor's student page. */
export function StudentDataProvider({ id, children }: { id: string; children: React.ReactNode }) {
  const { data, error, loading, slow, reload } = useApi(
    () => Promise.all([api.prediction(id), api.student(id), api.timeline(id), api.model()]),
    [id],
  );

  if (loading) return <Loading slow={slow} label="Loading student" />;
  if (error || !data) return <ErrorState message={error ?? "Student not found"} onRetry={reload} />;

  const [prediction, detail, timeline, model] = data;
  return (
    <StudentDataContext.Provider value={{ id, prediction, detail, timeline, thresholds: model.thresholds, reload }}>
      {children}
    </StudentDataContext.Provider>
  );
}

export function useStudentData() {
  const ctx = useContext(StudentDataContext);
  if (!ctx) throw new Error("useStudentData must be used inside <StudentDataProvider>");
  return ctx;
}

/** Joins prediction + detail + timeline for one course. */
export function useCourse(code: string) {
  const { prediction, detail, timeline } = useStudentData();
  const pred = prediction.courses.find((c) => c.code === code);
  const info = detail.courses.find((c) => c.code === code);
  const points = timeline.courses.find((c) => c.code === code)?.points ?? [];
  return pred && info ? { ...info, risk: pred.risk, projection: pred.projection, points } : null;
}
