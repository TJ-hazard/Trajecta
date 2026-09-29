import { ArrowRight, TrendingUp } from "lucide-react";
import Link from "next/link";

import RiskTimelineChart from "@/components/charts/RiskTimelineChart";
import RiskBadge from "@/components/ui/RiskBadge";
import { pct } from "@/lib/format";
import type { HeroExample } from "@/lib/landing";

export default function Hero({ example }: { example: HeroExample | null }) {
  return (
    <section className="relative overflow-hidden">
      <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[700px] h-[320px] bg-accent-blue/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="relative max-w-6xl mx-auto px-4 pt-20 pb-24 grid lg:grid-cols-[1.15fr_1fr] gap-14 items-center">
        <div className="animate-slide-up">
          <p className="section-eyebrow mb-5">Academic early-warning system</p>
          <h1 className="font-display font-bold text-4xl md:text-5xl leading-[1.08] tracking-tight">
            Spot struggling students <span className="text-accent-blue">weeks before</span> results come out.
          </h1>
          <p className="text-text-secondary text-lg mt-6 max-w-xl leading-relaxed">
            Acadex predicts each student&apos;s risk of failing or dropping a course from their coursework,
            attendance and online activity, and gives advisors what they need to step in early.
          </p>
          <div className="flex flex-wrap gap-3 mt-9">
            <Link href="/demo" className="btn-primary px-6 py-3">
              Try the demo <ArrowRight size={16} />
            </Link>
            <a href="#how-it-works" className="btn-ghost px-6 py-3">
              See how it works
            </a>
          </div>
        </div>

        {example ? <ExampleCard example={example} /> : <FallbackCard />}
      </div>
    </section>
  );
}

function ExampleCard({ example: e }: { example: HeroExample }) {
  const first = e.points[0]?.probability ?? 0;
  return (
    <div className="card p-6 shadow-2xl shadow-black/40 animate-fade-in">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="stat-label">Live example · {e.studentName}</p>
          <p className="font-display font-semibold text-lg mt-1">
            {e.courseCode} <span className="text-text-secondary font-normal text-base">{e.courseTitle}</span>
          </p>
        </div>
        <RiskBadge level={e.level} />
      </div>

      <div className="flex items-end gap-3 mt-5">
        <span className="stat-value text-4xl">{pct(e.probability)}</span>
        <span className="inline-flex items-center gap-1 text-risk-high text-sm font-mono mb-1.5">
          <TrendingUp size={14} /> from {pct(first)} in week 1
        </span>
      </div>
      <p className="text-text-secondary text-xs mt-1">Predicted chance of failing or withdrawing</p>

      <div className="mt-4 -mx-2">
        <RiskTimelineChart points={e.points} height={150} compact />
      </div>

      <ul className="mt-4 space-y-2">
        {e.reasons.map((r) => (
          <li key={r.feature} className="flex gap-2 text-sm text-text-secondary">
            <span className="text-risk-high mt-0.5">▲</span>
            {r.text}
          </li>
        ))}
      </ul>

      <div className="mt-5 pt-4 border-t border-bg-border flex justify-between text-xs text-text-secondary">
        <span>
          Projected grade <span className="text-text-primary font-mono">{e.grade.expected}</span> ({e.grade.low}–
          {e.grade.high})
        </span>
        <span>
          Projected CGPA <span className="text-text-primary font-mono">{e.projectedCgpa.toFixed(2)}</span>
        </span>
      </div>
    </div>
  );
}

function FallbackCard() {
  return (
    <div className="card p-8 text-center">
      <p className="font-display font-semibold">See it on real predictions</p>
      <p className="text-text-secondary text-sm mt-2">
        Explore 30 sample students, their risk in each course, and why the model flagged them.
      </p>
      <Link href="/demo" className="btn-primary mt-6">
        Open the demo <ArrowRight size={16} />
      </Link>
    </div>
  );
}
