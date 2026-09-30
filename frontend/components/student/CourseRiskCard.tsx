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
  const color = riskHex[risk.level];
  const body = (
    <>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-serif font-bold text-[17px]">{code}</p>
          <p className="text-ink-2 text-[13px] truncate">{title}</p>
        </div>
        <RiskBadge level={risk.level} label={risk.level} />
      </div>

      <div className="flex items-baseline justify-between mt-3.5">
        <span className="font-serif font-bold text-[28px]">{pct(risk.probability)}</span>
        <span className="text-[12.5px] text-ink-2">
          Projected <b className="text-ink">{projection.grade.expected}</b> ({projection.grade.low}–
          {projection.grade.high}) · {units} units
        </span>
      </div>
      <div className="h-1.5 mt-2 rounded-full bg-sand overflow-hidden">
        <div className="h-full rounded-full" style={{ width: pct(risk.probability), background: color }} />
      </div>

      {risk.reasons[0] && (
        <p className={`text-[12.5px] text-ink-2 mt-2.5 flex gap-1.5 ${href ? "pr-5" : ""}`}>
          <span className="text-risk-high text-[9px] mt-1">▲</span>
          {risk.reasons[0].text}
        </p>
      )}
    </>
  );

  const frame = "card px-5 py-[18px] border-t-4";
  if (!href)
    return (
      <div className={frame} style={{ borderTopColor: color }}>
        {body}
      </div>
    );
  return (
    <Link
      href={href}
      className={`${frame} block hover:shadow-md transition-shadow group relative`}
      style={{ borderTopColor: color }}
    >
      {body}
      <ChevronRight size={16} className="absolute bottom-4 right-4 text-ink-3 group-hover:text-green" />
    </Link>
  );
}
