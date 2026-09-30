"use client";

import { createContext, useCallback, useContext, useSyncExternalStore } from "react";

export type DemoSession = { role: "student"; studentId: string; name: string } | { role: "advisor"; name: string };

const KEY = "trajecta-demo";
const listeners = new Set<() => void>();

// Remembered for this browser tab only (sessionStorage), so each visit starts fresh.
function read(): string | null {
  try {
    return sessionStorage.getItem(KEY);
  } catch {
    return null;
  }
}

function write(session: DemoSession | null) {
  try {
    if (session) sessionStorage.setItem(KEY, JSON.stringify(session));
    else sessionStorage.removeItem(KEY);
  } catch {
    /* storage unavailable: session lasts until reload */
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

interface DemoContextValue {
  session: DemoSession | null;
  start: (session: DemoSession) => void;
  exit: () => void;
}

const DemoContext = createContext<DemoContextValue | null>(null);

export function DemoProvider({ children }: { children: React.ReactNode }) {
  const raw = useSyncExternalStore(subscribe, read, () => null);
  const session = raw ? (JSON.parse(raw) as DemoSession) : null;
  const start = useCallback((s: DemoSession) => write(s), []);
  const exit = useCallback(() => write(null), []);

  return <DemoContext.Provider value={{ session, start, exit }}>{children}</DemoContext.Provider>;
}

export function useDemo() {
  const ctx = useContext(DemoContext);
  if (!ctx) throw new Error("useDemo must be used inside <DemoProvider>");
  return ctx;
}
