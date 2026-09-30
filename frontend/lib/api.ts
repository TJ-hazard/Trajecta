// Typed client for the Trajecta API. Works in both server and client components.

import type {
  Alert,
  AlertListResponse,
  CourseChange,
  Intervention,
  InterventionType,
  ModelInfo,
  Note,
  OverviewResponse,
  PersonasResponse,
  PredictionResponse,
  StudentDetailResponse,
  StudentListResponse,
  TimelineResponse,
  WhatIfResponse,
} from "./types";

export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000").replace(/\/$/, "");

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export async function apiFetch<T>(path: string, init?: RequestInit & { next?: { revalidate?: number } }): Promise<T> {
  const res = await fetch(`${API_URL}/api${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new ApiError(res.status, body?.detail ?? `Request failed (${res.status})`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  health: () => apiFetch<{ status: string }>("/health"),
  model: (init?: Parameters<typeof apiFetch>[1]) => apiFetch<ModelInfo>("/model", init),
  personas: (init?: Parameters<typeof apiFetch>[1]) => apiFetch<PersonasResponse>("/demo/personas", init),
  resetDemo: () => apiFetch<{ status: string }>("/demo/reset", { method: "POST" }),
  students: (params: Record<string, string> = {}) =>
    apiFetch<StudentListResponse>(`/students?${new URLSearchParams(params)}`),
  student: (id: string) => apiFetch<StudentDetailResponse>(`/students/${id}`),
  /** week: see the prediction as it was at the end of an earlier week */
  prediction: (id: string, init?: Parameters<typeof apiFetch>[1], week?: number) =>
    apiFetch<PredictionResponse>(`/students/${id}/prediction${week ? `?week=${week}` : ""}`, init),
  timeline: (id: string, init?: Parameters<typeof apiFetch>[1]) =>
    apiFetch<TimelineResponse>(`/students/${id}/timeline`, init),
  whatif: (id: string, changes: CourseChange[], signal?: AbortSignal) =>
    apiFetch<WhatIfResponse>(`/students/${id}/whatif`, { method: "POST", body: JSON.stringify({ changes }), signal }),

  notes: (id: string) => apiFetch<{ notes: Note[] }>(`/students/${id}/notes`),
  addNote: (id: string, text: string) =>
    apiFetch<Note>(`/students/${id}/notes`, { method: "POST", body: JSON.stringify({ text }) }),
  interventions: (id: string) => apiFetch<{ interventions: Intervention[] }>(`/students/${id}/interventions`),
  addIntervention: (
    id: string,
    body: { type: InterventionType; title: string; details?: string; course_code?: string; scheduled_for?: string },
  ) => apiFetch<Intervention>(`/students/${id}/interventions`, { method: "POST", body: JSON.stringify(body) }),

  alerts: (params: Record<string, string> = {}) => apiFetch<AlertListResponse>(`/alerts?${new URLSearchParams(params)}`),
  updateAlert: (alertId: string, status: Alert["status"]) =>
    apiFetch<Alert>(`/alerts/${encodeURIComponent(alertId)}`, { method: "PATCH", body: JSON.stringify({ status }) }),
  overview: () => apiFetch<OverviewResponse>("/advisor/overview"),
};

/** URL-safe course code: "CSC 301" <-> "CSC301" */
export const courseSlug = (code: string) => code.replace(/\s+/g, "");
