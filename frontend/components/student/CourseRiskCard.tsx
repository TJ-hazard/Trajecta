import { ChevronRight } from "lucide-react";
import Link from "next/link";

import RiskBadge from "@/components/ui/RiskBadge";
import { pct, riskHex } from "@/lib/format";
import type { CourseProjection, CourseRisk } from "@/lib/types";

interface Props {
  code: string;
  title: string;
  units: number;
  risk: CourseRisk;
  projection: CourseProjection;
  href?: string;
}

export default function CourseRiskCard({ code, title, units, risk, projection, href }: Props) {
  const body = (
    <>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-display font-semibold">{code}</p>
          <p className="text-text-secondary text-sm truncate">{title}</p>
        </div>
        <RiskBadge level={risk.level} label={risk.level} />
      </div>

      <div className="mt-4">
        <div className="flex items-baseline justify-between">
          <span className="stat-value text-2xl">{pct(risk.probability)}</span>
          <span className="text-xs text-text-secondary">
            Projected <span className="font-mono text-text-primary">{projection.grade.expected}</span> (
            {projection.grade.low}–{projection.grade.high}) · {units} units
          </span>
        </div>
        <div className="h-1.5 mt-2 rounded-full bg-bg-elevated overflow-hidden">
          <div
            className="h-full rounded-full"
            style={{ width: pct(risk.probability), background: riskHex[risk.level] }}
          />
        </div>
      </div>

      {risk.reasons[0] && (
        <p className={`text-xs text-text-secondary mt-3 flex gap-1.5 ${href ? "pr-5" : ""}`}>
          <span className="text-risk-high">▲</span>
          {risk.reasons[0].text}
        </p>
      )}
    </>
  );

  if (!href) return <div className="card p-5">{body}</div>;
  return (
    <Link href={href} className="card p-5 block hover:border-accent-blue/50 transition-colors group relative">
      {body}
      <ChevronRight size={16} className="absolute bottom-4 right-4 text-text-muted group-hover:text-accent-blue" />
    </Link>
  );
}
