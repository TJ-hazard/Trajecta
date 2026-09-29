"use client";

import { createContext, useContext } from "react";

import Loading, { ErrorState } from "@/components/ui/Loading";
import { api } from "@/lib/api";
import type { OverviewResponse } from "@/lib/types";
import { useApi } from "@/lib/useApi";

interface AdvisorData {
  overview: OverviewResponse;
  /** Refetch the overview, e.g. after an alert's status changes */
  refresh: () => void;
}

const AdvisorContext = createContext<AdvisorData | null>(null);

export function AdvisorProvider({ children }: { children: React.ReactNode }) {
  const { data, error, loading, slow, reload } = useApi(() => api.overview(), [], { keepPrevious: true });

  // Keep showing the previous overview while refreshing, so pages don't flash
  if (!data && loading) return <Loading slow={slow} label="Loading your students" />;
  if (!data) return <ErrorState message={error ?? "Could not load"} onRetry={reload} />;

  return <AdvisorContext.Provider value={{ overview: data, refresh: reload }}>{children}</AdvisorContext.Provider>;
}

export function useAdvisor() {
  const ctx = useContext(AdvisorContext);
  if (!ctx) throw new Error("useAdvisor must be used inside <AdvisorProvider>");
  return ctx;
}
