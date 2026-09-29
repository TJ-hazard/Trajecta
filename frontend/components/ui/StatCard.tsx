import type { LucideIcon } from "lucide-react";

interface Props {
  label: string;
  value: React.ReactNode;
  sub?: React.ReactNode;
  icon?: LucideIcon;
  accent?: boolean;
  trend?: "up" | "down";
}

export default function StatCard({ label, value, sub, icon: Icon, accent = false, trend }: Props) {
  return (
    <div className={`card p-5 flex flex-col gap-3 ${accent ? "border-accent-blue/30 bg-accent-blue/5" : ""}`}>
      <div className="flex items-center justify-between">
        <span className="stat-label">{label}</span>
        {Icon && (
          <div className={`p-2 rounded-lg ${accent ? "bg-accent-blue/20" : "bg-bg-elevated"}`}>
            <Icon size={14} className={accent ? "text-accent-blue" : "text-text-secondary"} />
          </div>
        )}
      </div>
      <div>
        <div className="stat-value text-3xl">{value}</div>
        {sub && (
          <div
            className={`text-xs font-mono mt-1 ${
              trend === "up" ? "text-risk-low" : trend === "down" ? "text-risk-high" : "text-text-secondary"
            }`}
          >
            {sub}
          </div>
        )}
      </div>
    </div>
  );
}
