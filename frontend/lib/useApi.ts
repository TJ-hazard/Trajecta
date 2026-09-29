"use client";

import { useEffect, useRef, useState } from "react";

// The free Render tier sleeps when idle; the first request can take ~30s.
const SLOW_AFTER_MS = 4000;

type Result<T> = { key: string; data: T | null; error: string | null };

/**
 * Loads data from the API. `deps` identify the request (e.g. a student id):
 * when they change, or reload() is called, the request runs again.
 * With keepPrevious, the last data stays available while a new request loads.
 */
export function useApi<T>(load: () => Promise<T>, deps: unknown[] = [], { keepPrevious = false } = {}) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result<T>>({ key: "", data: null, error: null });
  const [slowKey, setSlowKey] = useState<string | null>(null);

  const key = JSON.stringify([deps, attempt]);
  const loadRef = useRef(load);
  useEffect(() => {
    loadRef.current = load;
  });

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(() => !cancelled && setSlowKey(key), SLOW_AFTER_MS);
    loadRef.current()
      .then((data) => !cancelled && setResult({ key, data, error: null }))
      .catch((e: Error) => !cancelled && setResult({ key, data: null, error: e.message }))
      .finally(() => clearTimeout(timer));
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [key]);

  const current = result.key === key;
  return {
    data: current || keepPrevious ? result.data : null,
    error: current ? result.error : null,
    loading: !current,
    slow: !current && slowKey === key,
    reload: () => setAttempt((n) => n + 1),
  };
}
