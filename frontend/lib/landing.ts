// Server-side data for the landing page. Pre-rendered and refreshed hourly, so the
// page loads instantly even while the (free-tier) API server is asleep.

import { api } from "./api";
import type { ModelInfo, Reason, RiskLevel } from "./types";

// Allow up to a minute for a sleeping API server to wake during the build/refresh
const cached = () => ({ next: { revalidate: 3600 }, signal: AbortSignal.timeout(60_000) });

export interface HeroExample {
  studentName: string;
  courseCode: string;
  alertWeek: number;
  totalWeeks: number;
  probability: number; // risk at the alert week
  firstProbability: number; // risk in week 1
  level: RiskLevel;
  points: { week: number; probability: number }[]; // weeks 1..alertWeek
  reasons: Reason[]; // the model's reasons at the alert week
  slipCourses: string[]; // course codes shown on the illustrative result slip
}

export interface Persona {
  id: string;
  name: string;
  level: number;
  blurb: string | null;
  risk: RiskLevel;
  priorCgpa: number | null;
}

export interface LandingData {
  model: ModelInfo | null;
  hero: HeroExample | null;
  personas: Persona[];
}

export async function getLandingData(): Promise<LandingData> {
  const [model, personas] = await Promise.all([
    api.model(cached()).catch(() => null),
    getPersonas().catch(() => []),
  ]);
  const hero = await getHeroExample(personas).catch(() => null);
  return { model, hero, personas };
}

async function getPersonas(): Promise<Persona[]> {
  const [{ students: featured }, list] = await Promise.all([
    api.personas(cached()),
    api.students({ sort: "name" }).catch(() => null),
  ]);
  const cgpaById = new Map(list?.students.map((s) => [s.id, s.prior_cgpa]) ?? []);
  return featured.map((s) => ({
    id: s.id,
    name: s.name,
    level: s.level,
    blurb: s.blurb,
    risk: s.overall_risk,
    priorCgpa: cgpaById.get(s.id) ?? null,
  }));
}

// The featured "good marks but disengaging" student shows the core idea best:
// solid grades, yet risk climbs once engagement drops.
async function getHeroExample(personas: Persona[]): Promise<HeroExample | null> {
  const persona = personas.find((s) => s.blurb?.toLowerCase().includes("good marks")) ?? personas.at(-1);
  if (!persona) return null;

  const [now, timeline] = await Promise.all([api.prediction(persona.id, cached()), api.timeline(persona.id, cached())]);

  // The course whose risk rose the most, and the first week it reached High
  const rise = (pts: { probability: number }[]) => (pts.length ? pts[pts.length - 1].probability - pts[0].probability : 0);
  const course = [...timeline.courses].sort((a, b) => rise(b.points) - rise(a.points))[0];
  const alertPoint = course.points.find((p) => p.level === "high") ?? course.points.at(-1)!;

  // What the model said at that moment, reasons included. An older API ignores `week`
  // and returns the current week; then show that week's risk without reasons.
  const atAlert = await api.prediction(persona.id, cached(), alertPoint.week);
  const risk =
    atAlert.semester.week === alertPoint.week
      ? atAlert.courses.find((c) => c.code === course.code)!.risk
      : { probability: alertPoint.probability, level: alertPoint.level, reasons: [], strengths: [] };

  const slipCourses = [...now.courses]
    .sort((a, b) => b.risk.probability - a.risk.probability)
    .slice(0, 4)
    .map((c) => c.code);

  return {
    studentName: persona.name,
    courseCode: course.code,
    alertWeek: alertPoint.week,
    totalWeeks: now.semester.total_weeks,
    probability: risk.probability,
    firstProbability: course.points[0].probability,
    level: risk.level,
    points: course.points.filter((p) => p.week <= alertPoint.week).map(({ week, probability }) => ({ week, probability })),
    reasons: risk.reasons.slice(0, 2),
    slipCourses,
  };
}
