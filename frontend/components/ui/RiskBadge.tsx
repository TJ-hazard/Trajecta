import type { RiskLevel } from "@/lib/types";

export default function RiskBadge({ level, label }: { level: RiskLevel; label?: string }) {
  return <span className={`risk-badge risk-badge-${level}`}>{label ?? `${level} risk`}</span>;
}
