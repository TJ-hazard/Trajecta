// Server-side data for the landing page. Pre-rendered and refreshed hourly, so the
// page loads instantly even while the (free-tier) API server is asleep.

import { api } from "./api";
import type { ModelInfo, Reason, RiskLevel } from "./types";

// Allow up to a minute for a sleeping API server to wake during the build/refresh
const cached = () => ({ next: { revalidate: 3600 }, signal: AbortSignal.timeout(60_000) });

export interface HeroExample {
  studentName: string;
  blurb: string | null;
  courseCode: string;
  courseTitle: string;
  probability: number;
  level: RiskLevel;
  points: { week: number; probability: number }[];
  reasons: Reason[];
  grade: { low: string; expected: string; high: string };
  projectedCgpa: number;
}

export async function getLandingData(): Promise<{ model: ModelInfo | null; hero: HeroExample | null }> {
  const [model, hero] = await Promise.all([
    api.model(cached()).catch(() => null),
    getHeroExample().catch(() => null),
  ]);
  return { model, hero };
}

// The featured "good marks but disengaging" student shows the core idea best:
// solid grades, yet risk climbs once engagement drops.
async function getHeroExample(): Promise<HeroExample | null> {
  const { students } = await api.personas(cached());
  const persona = students.find((s) => s.blurb?.toLowerCase().includes("good marks")) ?? students.at(-1);
  if (!persona) return null;

  const [prediction, timeline] = await Promise.all([
    api.prediction(persona.id, cached()),
    api.timeline(persona.id, cached()),
  ]);
  // Pick the course whose risk rose the most over the semester
  const rise = (code: string) => {
    const pts = timeline.courses.find((c) => c.code === code)?.points ?? [];
    return pts.length ? pts[pts.length - 1].probability - pts[0].probability : 0;
  };
  const course = [...prediction.courses].sort((a, b) => rise(b.code) - rise(a.code))[0];
  const points = timeline.courses.find((c) => c.code === course.code)?.points ?? [];

  return {
    studentName: persona.name,
    blurb: persona.blurb,
    courseCode: course.code,
    courseTitle: course.title,
    probability: course.risk.probability,
    level: course.risk.level,
    points: points.map(({ week, probability }) => ({ week, probability })),
    reasons: course.risk.reasons.slice(0, 3),
    grade: course.projection.grade,
    projectedCgpa: prediction.projection.cgpa.expected,
  };
}
