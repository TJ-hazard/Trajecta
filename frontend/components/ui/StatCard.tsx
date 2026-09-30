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
    <div className={`card px-5 py-[18px] flex flex-col ${accent ? "!bg-green-soft !border-[#CFE0D5]" : ""}`}>
      <div className="flex items-center justify-between">
        <span className="stat-label">{label}</span>
        {Icon && <Icon size={15} className={accent ? "text-green" : "text-ink-3"} />}
      </div>
      <div className="stat-value text-[32px] leading-tight mt-2">{value}</div>
      {sub && (
        <div
          className={`text-[12.5px] mt-1 ${
            trend === "up" ? "text-risk-low" : trend === "down" ? "text-risk-high" : "text-ink-2"
          }`}
        >
          {sub}
        </div>
      )}
    </div>
  );
}
