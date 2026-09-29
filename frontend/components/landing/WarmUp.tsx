"use client";

import { useEffect } from "react";

import { api } from "@/lib/api";

// Wakes the (free-tier) API server while the visitor reads the landing page,
// so the demo is ready by the time they open it.
export default function WarmUp() {
  useEffect(() => {
    api.health().catch(() => {});
  }, []);
  return null;
}
